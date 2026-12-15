import { createClient } from 'npm:@supabase/supabase-js@2.106.2'
import { availablePaymentMethods, chargeMethod, configuredEnvironment, createSnapCheckout, gatewayRequest, hostedCheckoutMethod, isSnapOrder, midtransOrderTime, MidtransApiError, paymentInstructions, qrUrl, sandboxCheckoutEnabled, statusReference, usesHostedCheckout, usesSnap, validOrderId, validPaymentMethod, validSignature, validateGatewayStatus,
  type Environment, type GatewayStatus } from '../_shared/midtrans.ts'
import { ensureClassForPayment } from '../_shared/kelas.ts'
import { clientIp, guestAccountView, newGuestToken, parseGuestInput, provisionGuestAccount, sameHash, settledForAccount, sha256Hex, validGuestToken } from '../_shared/guest.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Cache-Control': 'no-store',
}

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
})

function serverKey(environment: Environment) {
  return Deno.env.get(environment === 'production' ? 'MIDTRANS_PRODUCTION_SERVER_KEY' : 'MIDTRANS_SANDBOX_SERVER_KEY') ?? ''
}

function publicOrder(order: Record<string, unknown>) {
  // No customer information or provider payload is returned to the browser.
  const keys = ['order_id', 'paket_id', 'environment', 'nama_paket', 'akses', 'durasi_hari', 'nominal', 'status',
    'payment_method', 'checkout_url', 'va_number', 'biller_code', 'qr_url', 'expires_at', 'paid_at', 'fulfilled_at', 'membership_ends_at', 'review_reason', 'created_at', 'kelas_id']
  return Object.fromEntries(keys.map(key => [key, order[key]]))
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return json({ error: 'Metode tidak didukung.' }, 405)
  try {
    if (Number(req.headers.get('content-length') ?? 0) > 65536) return json({ error: 'Permintaan terlalu besar.' }, 413)
    const text = await req.text()
    if (text.length > 65536) return json({ error: 'Permintaan terlalu besar.' }, 413)
    let body: Record<string, unknown>
    try {
      body = JSON.parse(text)
      if (!body || typeof body !== 'object' || Array.isArray(body)) throw new Error('Invalid body')
    } catch { return json({ error: 'Format permintaan tidak valid.' }, 400) }

    const projectUrl = Deno.env.get('SUPABASE_URL')!
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
      ?? JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') ?? '{}').default
    const db = createClient(projectUrl, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } })

    async function findOrder(orderId: unknown, userId?: string) {
      if (!validOrderId(orderId)) return null
      let query = db.from('pembayaran_midtrans').select('*').eq('order_id', orderId)
      if (userId) query = query.eq('user_id', userId)
      const { data, error } = await query.maybeSingle()
      if (error) throw error
      return data
    }

    async function gatewayStatus(order: NonNullable<Awaited<ReturnType<typeof findOrder>>>, candidate?: unknown) {
      const reference = statusReference(order, candidate)
      // Snap has no status before the customer confirms a method. DANA/SeaBank require the webhook transaction ID.
      if (!reference) return null
      return await gatewayRequest(order.environment, serverKey(order.environment), `/v2/${encodeURIComponent(reference)}/status`, undefined, usesSnap(order.payment_method))
    }

    async function reconcile(order: NonNullable<Awaited<ReturnType<typeof findOrder>>>, data: GatewayStatus) {
      const verified = validateGatewayStatus(data, order)
      // Guest order: create (or find) the account only once a full, accepted settlement is verified.
      if (!order.user_id && settledForAccount(verified, order)) {
        order.user_id = await provisionGuestAccount(db, order)
      }
      const instructions = isSnapOrder(order) ? null : paymentInstructions(verified, order.payment_method)
      // Store only validated provider-issued references, before fulfillment.
      if (instructions && !order.va_number) {
        const { error } = await db.from('pembayaran_midtrans').update(instructions).eq('id', order.id).is('va_number', null)
        if (error) throw error
      }
      const { data: payment, error } = await db.rpc('midtrans_reconcile_order', {
        p_order_id: order.order_id, p_environment: order.environment,
        p_nominal: Number(verified.gross_amount), p_transaction_id: verified.transaction_id,
        p_payment_type: verified.payment_type, p_status: verified.transaction_status,
        p_status_code: verified.status_code, p_fraud_status: verified.fraud_status ?? null,
        p_currency: verified.currency,
      })
      if (error) throw error
      if (payment.payment_method === 'qris' && !isSnapOrder(payment) && payment.status === 'pending' && !payment.qr_url) {
        const image = qrUrl(verified, order.environment)
        if (image) {
          const { error: imageError } = await db.from('pembayaran_midtrans').update({ qr_url: image })
            .eq('id', order.id).in('status', ['created', 'pending'])
          if (imageError) throw imageError
          payment.qr_url = image
        }
      }
      // Paket Kelas: once paid, create the class and its student accounts. A failure here must not
      // hide the payment result; the next webhook or status check retries (idempotent per order).
      try {
        const kelasId = await ensureClassForPayment(db, payment)
        if (kelasId) payment.kelas_id = kelasId
      } catch (classError) {
        console.error('Class fulfilment failed:', classError instanceof Error ? classError.name : 'UnknownError')
      }
      return payment
    }

    // deno-lint-ignore no-explicit-any
    async function snapCheckout(order: Record<string, any>, method: string, customerDetails: Record<string, unknown>, finishUrl: string) {
      const checkoutUrl = await createSnapCheckout(order.environment, serverKey(order.environment), {
        transaction_details: { order_id: order.order_id, gross_amount: order.nominal },
        item_details: [{ id: String(order.paket_id), price: order.nominal, quantity: 1, name: order.nama_paket }],
        customer_details: customerDetails, enabled_payments: [hostedCheckoutMethod(method as never)],
        expiry: { start_time: midtransOrderTime(order.created_at), duration: 15, unit: 'minutes' },
        page_expiry: { duration: 15, unit: 'minutes' },
        callbacks: { finish: finishUrl },
        ...(method === 'dana' ? { dana: { callback_url: finishUrl } } : {}),
      })
      const { data: saved, error: saveError } = await db.from('pembayaran_midtrans')
        .update({ checkout_url: checkoutUrl }).eq('id', order.id).select('*').single()
      if (saveError) throw saveError
      return saved
    }

    // Midtrans notifications do not contain an action or Supabase user token.
    if (body.action === undefined) {
      const order = await findOrder(body.order_id)
      // Acknowledge other orders on the same merchant account without touching them.
      if (!order) return json({ received: true })
      const key = serverKey(order.environment)
      if (!key) return json({ error: 'Konfigurasi pembayaran belum lengkap.' }, 503)
      // Since 28 Oct 2026, notification signatures use a separate Signature Secret Key.
      // It is optional here: authenticated GET Status is always the source of truth,
      // matching the verification method used by the official Midtrans libraries.
      const signatureSecret = Deno.env.get(order.environment === 'production'
        ? 'MIDTRANS_PRODUCTION_SIGNATURE_SECRET_KEY' : 'MIDTRANS_SANDBOX_SIGNATURE_SECRET_KEY')
      if (signatureSecret && !await validSignature(body, signatureSecret)) {
        return json({ error: 'Notifikasi tidak valid.' }, 401)
      }
      // Never use a status or amount supplied by the caller to grant access.
      const status = await gatewayStatus(order, body.transaction_id)
      if (!status) return json({ error: 'Status transaksi belum tersedia.' }, 503)
      await reconcile(order, status)
      return json({ received: true })
    }

    const environment = configuredEnvironment(Deno.env.get('MIDTRANS_ENVIRONMENT'))
    const methods = availablePaymentMethods(environment, Deno.env.get('MIDTRANS_VA_BANKS'), Deno.env.get('MIDTRANS_QRIS_ENABLED') === 'true', Deno.env.get('MIDTRANS_SNAP_METHODS'))
    const live = environment === 'production' && Deno.env.get('MIDTRANS_PAYMENTS_ENABLED') === 'true'
      && !!serverKey('production') && methods.length > 0
    const authorization = req.headers.get('Authorization') ?? ''
    const token = authorization.startsWith('Bearer ') ? authorization.slice(7) : ''
    const { data: { user } } = token ? await db.auth.getUser(token) : { data: { user: null } }
    let isAdmin = false
    if (user) {
      const { data: profile, error } = await db.from('profiles').select('role').eq('id', user.id).single()
      if (error) throw error
      isAdmin = profile?.role === 'admin'
    }
    const sandboxTest = sandboxCheckoutEnabled(environment, isAdmin, !!serverKey('sandbox'))
    if (body.action === 'config') return json({ available: live,
      test_available: sandboxTest,
      environment, methods: live || sandboxTest ? methods : [], booking_mode: 'midtrans' })

    // Beli tanpa akun. The token proves the buyer started this order; only its hash is stored.
    if (body.action === 'guest_create') {
      if (!Number.isSafeInteger(body.paket_id) || Number(body.paket_id) <= 0) return json({ error: 'Paket tidak valid.' }, 400)
      if (!live) return json({ error: 'Pembayaran online sedang disiapkan. Silakan coba kembali nanti.' }, 503)
      const input = parseGuestInput(body)
      if (typeof input === 'string') return json({ error: input }, 400)
      const method = body.payment_method ?? 'qris'
      if (!validPaymentMethod(method) || !methods.includes(method)) return json({ error: 'Metode pembayaran belum tersedia. Pilih metode lain.' }, 400)
      const token = newGuestToken()
      const ip = clientIp(req.headers)
      const { data: created, error } = await db.rpc('midtrans_create_guest_order', {
        p_paket_id: body.paket_id, p_environment: environment, p_payment_method: method,
        p_nama: input.nama, p_email: input.email, p_nomor_hp: input.nomor_hp, p_sekolah: input.sekolah,
        p_token_hash: await sha256Hex(token), p_ip_hash: ip ? await sha256Hex('osngeo-ip:' + ip) : null, p_provinsi: input.provinsi,
      })
      if (error) return json({ error: error.message, code: error.code === 'P0002' ? 'email_terdaftar' : undefined }, 400)
      const order = created.order
      if (order.checkout_url || (!created.is_new && Date.now() - Date.parse(order.created_at) < 30000)) {
        return json({ order: publicOrder(order), token })
      }
      const finishUrl = 'https://www.osngeo.id/beli/selesai?pesanan=' + encodeURIComponent(order.order_id) + '&t=' + token
      const saved = await snapCheckout(order, method, { first_name: input.nama.slice(0, 100), email: input.email, phone: input.nomor_hp }, finishUrl)
      return json({ order: publicOrder(saved), token })
    }
    if (body.action === 'guest_status') {
      if (!validGuestToken(body.token)) return json({ error: 'Pesanan tidak ditemukan.' }, 404)
      const order = await findOrder(body.order_id)
      const { data: guest, error } = order ? await db.from('pembayaran_tamu').select('*').eq('pembayaran_id', order.id).maybeSingle()
        : { data: null, error: null }
      if (error) throw error
      if (!order || !guest || !sameHash(guest.token_hash, await sha256Hex(body.token))) return json({ error: 'Pesanan tidak ditemukan.' }, 404)
      const status = order.environment === 'production' ? await gatewayStatus(order) : null
      let current = status ? await reconcile(order, status) : order
      if (!status && current.status === 'created' && Date.parse(current.expires_at) <= Date.now()) {
        const { data: expired, error: expireError } = await db.from('pembayaran_midtrans').update({ status: 'expired' })
          .eq('id', order.id).eq('status', 'created').select('*').maybeSingle()
        if (expireError) throw expireError
        current = expired ?? current
      }
      const { data: account, error: accountError } = await db.from('pembayaran_tamu').select('*').eq('pembayaran_id', order.id).single()
      if (accountError) throw accountError
      return json({ order: publicOrder(current), akun: guestAccountView(account, current) })
    }
    if (!user) return json({ error: 'Silakan masuk ke akun OSNGEO.id.' }, 401)

    if (body.action === 'create') {
      if (!Number.isSafeInteger(body.paket_id) || Number(body.paket_id) <= 0) return json({ error: 'Paket tidak valid.' }, 400)
      if (!live && !sandboxTest) {
        return json({ error: 'Pembayaran online sedang disiapkan. Silakan coba kembali nanti.' }, 503)
      }
      // Keep old QRIS clients working only if QRIS is actually enabled.
      const method = body.payment_method ?? 'qris'
      if (!validPaymentMethod(method) || !methods.includes(method)) return json({ error: 'Metode pembayaran belum tersedia. Pilih metode lain.' }, 400)
      const { data: created, error } = await db.rpc('midtrans_create_order_for_method', {
        p_user_id: user.id, p_paket_id: body.paket_id, p_environment: environment,
        p_payment_method: method,
      })
      if (error) return json({ error: error.message }, 400)
      const order = created.order
      if (order.qr_url || order.va_number || order.checkout_url) return json({ order: publicOrder(order) })
      const key = serverKey(environment)
      if (!created.is_new) {
        // A rejected/uncreated direct charge has no transaction to recover. Allow it to move to Snap.
        const current = order.midtrans_transaction_id || method === 'qris' || !usesHostedCheckout(method) ? await gatewayStatus(order) : null
        if (current) return json({ order: publicOrder(await reconcile(order, current)) })
        // A concurrent checkout owns a newly-created order. Avoid duplicate charge requests.
        if (Date.now() - Date.parse(order.created_at) < 30000) return json({ order: publicOrder(order) })
      }
      const { data: customer, error: customerError } = await db.from('profiles').select('nama, nomor_hp')
        .eq('id', user.id).single()
      if (customerError) throw customerError
      const customerDetails = { first_name: customer?.nama?.slice(0, 100) || 'Peserta OSNGEO',
        email: user.email, ...(customer?.nomor_hp ? { phone: customer.nomor_hp } : {}) }
      if (usesHostedCheckout(method)) {
        const finishUrl = 'https://www.osngeo.id/pembayaran?pesanan=' + encodeURIComponent(order.order_id)
        return json({ order: publicOrder(await snapCheckout(order, method, customerDetails, finishUrl)) })
      }
      const status = await gatewayRequest(environment, key, '/v2/charge', {
        ...chargeMethod(method),
        transaction_details: { order_id: order.order_id, gross_amount: order.nominal },
        item_details: [{ id: String(order.paket_id), price: order.nominal, quantity: 1, name: order.nama_paket }],
        customer_details: customerDetails,
        custom_expiry: { order_time: midtransOrderTime(order.created_at),
          expiry_duration: 15, unit: 'minute' },
      })
      if (!status) throw new Error('Charge unavailable')
      return json({ order: publicOrder(await reconcile(order, status)) })
    }
    if (body.action === 'status') {
      const order = await findOrder(body.order_id, user.id)
      if (!order) return json({ error: 'Pesanan tidak ditemukan.' }, 404)
      if (order.environment === 'sandbox' && !isAdmin) return json({ error: 'Pesanan tidak ditemukan.' }, 404)
      const key = serverKey(order.environment)
      if (!key) return json({ error: 'Konfigurasi pembayaran belum lengkap. Hubungi admin.' }, 503)
      // Also fetch status for already paid orders when requested: refunds remain visible.
      const status = await gatewayStatus(order)
      if (!status && order.status === 'created' && Date.parse(order.expires_at) <= Date.now()) {
        const { data: expired, error } = await db.from('pembayaran_midtrans').update({ status: 'expired' })
          .eq('id', order.id).eq('status', 'created').select('*').maybeSingle()
        if (error) throw error
        return json({ order: publicOrder(expired ?? order) })
      }
      return json({ order: publicOrder(status ? await reconcile(order, status) : order) })
    }
    return json({ error: 'Permintaan tidak dikenal.' }, 400)
  } catch (error) {
    // Never log provider bodies, auth headers, server keys, or customer details.
    if (error instanceof MidtransApiError) {
      console.error('Midtrans API rejected request:', { httpStatus: error.httpStatus, code: error.gatewayCode })
      return json({ error: error.message, code: error.gatewayCode }, 503)
    }
    console.error('Midtrans operation failed:', error instanceof Error ? error.name : 'UnknownError')
    return json({ error: 'Pembayaran belum dapat diproses. Coba cek status kembali atau hubungi admin.' }, 503)
  }
})

