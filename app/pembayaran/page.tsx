'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Check, CheckCircle2, CreditCard, MessageCircle, RefreshCw, ShieldCheck } from 'lucide-react'
import { Notice, PageLoading, WorkspaceHeader } from '../components/atlas'
import { accessLabels, activeAccess, adminWhatsApp, membershipExpiry, rupiah, type MembershipPlan, accessRank } from '../lib/membership'
import { paymentConfig, paymentDate, paymentMethodLabels, paymentRequest, paymentStatusLabels, safeCheckoutUrl, type PaymentConfig, type PaymentMethod, type PaymentOrder } from '../lib/payments'
import { supabase } from '../lib/supabase'
import { guestCheckoutHref } from '../lib/checkout'
import styles from './payment-methods.module.css'

const paymentBrands: Record<PaymentMethod, { name: string; logo?: string }> = {
  qris: { name: 'QRIS', logo: 'qris.png' },
  bca_va: { name: 'BCA', logo: 'bca.png' },
  bni_va: { name: 'BNI', logo: 'bni.png' },
  bri_va: { name: 'BRI', logo: 'bri.png' },
  mandiri_va: { name: 'Mandiri', logo: 'mandiri.png' },
  permata_va: { name: 'PermataBank', logo: 'permata_bank.png' },
  cimb_va: { name: 'CIMB Niaga', logo: 'cimbniaga.png' },
  shopeepay: { name: 'ShopeePay' },
  dana: { name: 'DANA' },
  seabank_va: { name: 'SeaBank' },
}

const methodHints: Partial<Record<PaymentMethod, string>> = {
  qris: 'Paling cepat. Scan dari GoPay, OVO, DANA, ShopeePay, atau m-banking',
  shopeepay: 'Langsung dari aplikasi ShopeePay',
  dana: 'Langsung dari aplikasi DANA',
}
const vaHint = 'Transfer dari m-banking, internet banking, atau ATM'

const dateOnly = (ms: number) => new Intl.DateTimeFormat('id-ID', { dateStyle: 'long', timeZone: 'Asia/Jakarta' }).format(new Date(ms))
const featureList = (fitur: unknown) => typeof fitur === 'string' ? fitur.split('\n').map(f => f.trim()).filter(Boolean)
  : Array.isArray(fitur) ? fitur.filter((f): f is string => typeof f === 'string') : []

export default function PaymentPage() {
  const [loading, setLoading] = useState(true)
  const [plan, setPlan] = useState<MembershipPlan | null>(null)
  const [plans, setPlans] = useState<MembershipPlan[]>([])
  const [openedAt] = useState(() => Date.now())
  const [config, setConfig] = useState<PaymentConfig | null>(null)
  const [order, setOrder] = useState<PaymentOrder | null>(null)
  const [method, setMethod] = useState<PaymentMethod>('qris')
  const [copied, setCopied] = useState('')
  const [profile, setProfile] = useState<{ status: string | null; status_expired: string | null } | null>(null)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const polling = useRef(false)
  const [remaining, setRemaining] = useState<number | null>(null)

  useEffect(() => {
    let active = true
    async function init() {
      try {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) {
          window.location.replace(guestCheckoutHref(window.location.search))
          return
        }
        const params = new URLSearchParams(window.location.search)
        const orderId = params.get('pesanan')
        const planId = Number(params.get('paket'))
        const settings = await paymentConfig()
        if (!active) return
        setConfig(settings)
        setMethod(settings.methods?.[0] ?? 'qris')
        if (orderId) {
          const result = await paymentRequest<{ order: PaymentOrder }>({ action: 'status', order_id: orderId })
          if (active) setOrder(result.order)
        } else if (Number.isSafeInteger(planId) && planId > 0) {
          const [selection, account, all] = await Promise.all([
            supabase.from('paket_membership').select('*').eq('id', planId).eq('aktif', true).single(),
            supabase.from('profiles').select('status, status_expired').eq('id', user.id).single(),
            supabase.from('paket_membership').select('*').eq('aktif', true).gt('harga', 0).order('harga'),
          ])
          if (!selection.data || selection.data.harga <= 0 || selection.data.akses === 'gratis') {
            throw new Error('Paket tidak tersedia. Pilih kembali paket di dashboard.')
          }
          if (account.error) throw new Error('Profil akun gagal dimuat. Muat ulang halaman untuk mencoba lagi.')
          if (active) { setPlan(selection.data); setProfile(account.data); setPlans((all.data ?? []).filter(p => p.jenis !== 'kelas' && p.akses !== 'gratis')) }
        } else throw new Error('Pilih paket melalui halaman Paket dan akses.')
      } catch (error) {
        if (active) setNotice(error instanceof Error ? error.message : 'Pembayaran gagal dimuat.')
      } finally { if (active) setLoading(false) }
    }
    void init()
    return () => { active = false }
  }, [])

  const checkStatus = useCallback(async (orderId: string, manual = false) => {
    if (polling.current) return
    polling.current = true
    if (manual) { setBusy(true); setNotice('') }
    try {
      const result = await paymentRequest<{ order: PaymentOrder }>({ action: 'status', order_id: orderId })
      setOrder(result.order)
      if (manual && ['created', 'pending'].includes(result.order.status)) {
        setNotice('Pembayaran belum terkonfirmasi. Jika sudah membayar, tunggu sebentar lalu cek kembali.')
      }
    } catch (error) {
      if (manual) setNotice(error instanceof Error ? error.message : 'Status belum dapat diperiksa.')
    } finally { polling.current = false; if (manual) setBusy(false) }
  }, [])

  const pending = order && ['created', 'pending'].includes(order.status)
  useEffect(() => {
    if (!order || !pending) return
    const orderId = order.order_id
    const interval = window.setInterval(() => {
      if (document.visibilityState === 'visible') void checkStatus(orderId)
    }, 10000)
    const focus = () => { void checkStatus(orderId) }
    window.addEventListener('focus', focus)
    return () => { window.clearInterval(interval); window.removeEventListener('focus', focus) }
  }, [order?.order_id, pending, checkStatus]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!order || !pending) return
    const expiresAt = Date.parse(order.expires_at)
    const update = () => setRemaining(Math.max(0, Math.ceil((expiresAt - Date.now()) / 1000)))
    update()
    const timer = window.setInterval(update, 1000)
    return () => window.clearInterval(timer)
  }, [order?.expires_at, pending]) // eslint-disable-line react-hooks/exhaustive-deps

  async function createPayment() {
    if (!plan || busy) return
    setBusy(true); setNotice('')
    try {
      const result = await paymentRequest<{ order: PaymentOrder }>({ action: 'create', paket_id: plan.id, payment_method: method })
      setOrder(result.order)
      window.history.replaceState({}, '', '/pembayaran?pesanan=' + encodeURIComponent(result.order.order_id))
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Pembayaran belum dapat dibuat.')
    } finally { setBusy(false) }
  }

  function pickPlan(next: MembershipPlan) {
    if (busy || next.id === plan?.id) return
    setPlan(next); setNotice('')
    window.history.replaceState({}, '', '/pembayaran?paket=' + next.id)
  }

  async function copyPayment(value: string, label: string) {
    try { await navigator.clipboard.writeText(value); setCopied(label + ' disalin.') }
    catch { setCopied('Salin nomor yang ditampilkan secara manual.') }
  }

  if (loading) return <PageLoading>Memuat pembayaran…</PageLoading>
  const classPlan = plan?.jenis === 'kelas'
  const canPay = config?.available || config?.test_available
  const classOrder = classPlan || !!order?.kelas_id || !!order?.nama_paket?.startsWith('Paket Kelas')
  const currentAccess = activeAccess(profile)
  const renewing = !!plan && currentAccess === plan.akses && !!profile?.status_expired
  const upgraded = !!plan && currentAccess !== 'gratis' && accessRank[plan.akses] > accessRank[currentAccess]
  const paid = order?.status === 'paid'
  const choices = plan && !classPlan ? plans.filter(p => accessRank[p.akses] >= accessRank[currentAccess]) : []
  const features = plan ? featureList(plan.fitur).filter(f => !/^berlaku/i.test(f)) : []
  const startMs = renewing ? Math.max(openedAt, membershipExpiry(profile!.status_expired!)) : openedAt
  const endsLabel = plan?.durasi_hari ? dateOnly(startMs + plan.durasi_hari * 86400000) : null
  const yearly = (order?.durasi_hari ?? plan?.durasi_hari) === 365
  const helpHref = `${adminWhatsApp}?text=${encodeURIComponent(order ? 'Halo, saya butuh bantuan pembayaran OSNGEO.id pesanan ' + order.order_id : 'Halo, saya mau tanya soal pembayaran paket ' + (plan?.nama ?? '') + ' OSNGEO.id')}`
  const sandbox = order?.environment === 'sandbox' || (!order && config?.test_available)
  const checkoutUrl = order ? safeCheckoutUrl(order.checkout_url, order.environment) : null
  const imageAllowed = order?.qr_url && (() => {
    try {
      const url = new URL(order.qr_url)
      return url.origin === (order.environment === 'production' ? 'https://api.midtrans.com' : 'https://api.sandbox.midtrans.com')
        && /^\/v(?:2|4)\/qris\//.test(url.pathname) && !url.username && !url.password
    } catch { return false }
  })()

  return (
    <>
      <WorkspaceHeader title="Pembayaran">
        <Link className="atlas-link text-sm" href="/dashboard?tab=paket">Paket dan akses</Link>
      </WorkspaceHeader>
      <main className="atlas-container py-10 sm:py-16">
        <section className="atlas-card mx-auto max-w-xl p-5 sm:p-8" aria-labelledby="payment-title">
          <span className="access-badge mb-4" data-access={order?.akses ?? plan?.akses ?? 'gratis'}>
            {order ? accessLabels[order.akses] : plan ? accessLabels[plan.akses] : 'OSNGEO.id'}
          </span>
          <h1 id="payment-title" className="text-2xl font-bold text-forest-900">
            {paid ? 'Pembayaran berhasil' : order ? order.status === 'created' && checkoutUrl ? 'Selesaikan pembayaran' : paymentStatusLabels[order.status] : 'Pembayaran paket'}
          </h1>
          {!order && plan && <p className="mt-2 text-sm leading-relaxed text-gray-600">
            Sekali bayar untuk {yearly ? '1 tahun' : `${plan.durasi_hari} hari`}, tanpa tagihan otomatis. Pilih metode, lalu selesaikan pembayaran lewat Midtrans.
          </p>}
          {!order && choices.length > 1 && <fieldset className="pay-plans" disabled={busy}>
            <legend>Paket</legend>
            <div>{choices.map(p => (
              <button key={p.id} type="button" aria-pressed={p.id === plan!.id} data-access={p.akses} onClick={() => pickPlan(p)}>
                <strong>{p.nama}</strong><span>{rupiah(p.harga)}</span>
                {p.akses === 'premium' && <em>Paling pas</em>}
              </button>
            ))}</div>
          </fieldset>}
          {!order && plan && features.length > 0 && <div className="pay-features">
            <p>Yang kamu dapat{plan.deskripsi ? <> · <span>{plan.deskripsi}</span></> : null}</p>
            <ul>{features.map(f => <li key={f}><Check size={16} aria-hidden="true" />{f}</li>)}</ul>
          </div>}
          {!order && classPlan && <div className="mt-4 rounded-xl bg-forest-50 p-4 text-sm leading-relaxed text-forest-900">
            <p className="font-semibold">Cara kerja Paket Kelas</p>
            <ol className="mt-2 list-decimal space-y-1 pl-5">
              <li>Bayar dengan akun ini. Akun ini menjadi <strong>akun guru</strong> dengan akses {accessLabels[plan!.akses]}.</li>
              <li>Begitu pembayaran berhasil, <strong>{plan!.kuota_siswa ?? 10} akun siswa</strong> langsung dibuat otomatis.</li>
              <li>Buka <strong>Dashboard → Kelas saya</strong>: cetak kartu login (username + kata sandi), bagikan ke siswa, lalu pantau nilai mereka.</li>
            </ol>
          </div>}
          {sandbox && <div className="mt-4"><Notice>Mode uji admin. Gunakan simulator Midtrans; pembayaran simulasi tidak mengubah akses akun.</Notice></div>}
          {(order || plan) && <div className="my-6 space-y-2 border-y border-gray-200 py-5 text-sm">
            <div className="flex justify-between gap-4"><span>Paket</span><strong>{order?.nama_paket ?? plan?.nama}</strong></div>
            <div className="flex justify-between gap-4"><span>Masa aktif</span><strong className="text-right">{yearly ? '1 tahun' : `${order?.durasi_hari ?? plan?.durasi_hari} hari`}{!order && endsLabel ? <span className="block text-xs font-medium text-gray-500">sampai ±{endsLabel}</span> : null}</strong></div>
            {order && <div className="flex justify-between gap-4"><span>Metode</span><strong>{paymentMethodLabels[order.payment_method ?? 'qris']}</strong></div>}
            <div className="flex justify-between gap-4 text-lg"><span>Total pembayaran</span><strong>{rupiah(order?.nominal ?? plan?.harga ?? 0)}</strong></div>
          </div>}
          {notice && <div className="my-4"><Notice error>{notice}</Notice></div>}
          {!order && plan && <>
            {!classPlan ? <p className="mb-5 text-sm leading-relaxed text-gray-600">
              {renewing ? `Masa aktif akan ditambahkan setelah ${paymentDate(new Date(membershipExpiry(profile!.status_expired!)).toISOString())}.`
                : 'Masa aktif dimulai setelah pembayaran berhasil diverifikasi.'}
              {upgraded && ` Upgrade memulai masa aktif ${accessLabels[plan.akses]} yang baru. Sisa masa aktif ${accessLabels[currentAccess]} tidak dikonversi.`}
            </p> : <p className="mb-5 text-sm leading-relaxed text-gray-600">Masa aktif guru dan semua akun siswa: {plan.durasi_hari} hari sejak pembayaran berhasil.</p>}
            {canPay ? <>
              <fieldset className={styles.methods} disabled={busy}>
                <legend className={styles.legend}>Metode pembayaran</legend>
                <div className={styles.list}>
                  {(config?.methods ?? ['qris'] as PaymentMethod[]).map(value => {
                    const brand = paymentBrands[value]
                    return <label key={value} className={styles.option} data-selected={method === value}>
                      <input type="radio" name="payment-method" value={value} checked={method === value}
                        onChange={() => setMethod(value)} className={styles.radio} />
                      <span className={styles.label}>{paymentMethodLabels[value]}<small className={styles.hint}>{methodHints[value] ?? (value.endsWith('_va') ? vaHint : '')}</small></span>
                      <span className={styles.brand} aria-hidden="true">
                        {brand.logo ? <Image src={'/payments/' + brand.logo} width={96} height={32} alt="" className={styles.logo} />
                          : brand.name}
                      </span>
                    </label>
                  })}
                </div>
              </fieldset>
              <button type="button" disabled={busy} onClick={createPayment}
              className="atlas-button atlas-button--primary w-full">
              <CreditCard size={18} aria-hidden="true" />{busy ? 'Menyiapkan pembayaran…' : sandbox ? 'Buat pembayaran uji' : `Bayar ${rupiah(plan.harga)}`}
            </button>
            <ul className="pay-trust">
              <li><ShieldCheck size={15} aria-hidden="true" />Pembayaran diproses oleh Midtrans</li>
              <li><Check size={15} aria-hidden="true" />Akses aktif otomatis begitu pembayaran terverifikasi</li>
              <li><Check size={15} aria-hidden="true" />Sekali bayar, tidak diperpanjang otomatis</li>
            </ul></> : <>
              <Notice>Pembayaran online sedang disiapkan. Coba kembali nanti atau hubungi bantuan pembayaran.</Notice>
              <button type="button" disabled className="atlas-button atlas-button--primary mt-4 w-full">Pembayaran online belum aktif</button>
              <a className="atlas-link mt-4 inline-block text-sm" href={adminWhatsApp} target="_blank" rel="noreferrer">Bantuan pembayaran</a>
            </>}
          </>}
          {order && <>
            <p className="break-all text-xs text-gray-500">Nomor pesanan: {order.order_id}</p>
            {pending && <>
              {checkoutUrl && (remaining === null || remaining > 0) ? <div className="my-5 space-y-4">
                <p className="text-sm leading-relaxed text-gray-600">Lanjutkan ke halaman pembayaran Midtrans untuk menyelesaikan pembayaran melalui {paymentMethodLabels[order.payment_method]}. Setelah selesai, kembali ke halaman ini untuk melihat statusnya.</p>
                <a href={checkoutUrl} className="atlas-button atlas-button--primary w-full">{sandbox ? 'Buka pembayaran uji Midtrans' : `Bayar dengan ${paymentMethodLabels[order.payment_method]}`}</a>
                {sandbox && <p className="text-sm text-gray-600">Gunakan simulator Sandbox. Jangan gunakan uang sungguhan.</p>}
              </div> : order.va_number && (remaining === null || remaining > 0) ? <div className="my-5 space-y-4 rounded-xl bg-gray-50 p-4">
                <p className="font-semibold text-forest-900">{paymentMethodLabels[order.payment_method]}</p>
                {order.biller_code && <div>
                  <p className="text-xs text-gray-600">Kode perusahaan</p>
                  <p className="mt-1 break-all text-xl font-bold tabular-nums">{order.biller_code}</p>
                  <button type="button" className="atlas-link mt-1 text-sm" onClick={() => void copyPayment(order.biller_code!, 'Kode perusahaan')}>Salin kode perusahaan</button>
                </div>}
                <div><p className="text-xs text-gray-600">{order.payment_method === 'mandiri_va' ? 'Nomor pembayaran' : 'Nomor Virtual Account'}</p>
                  <p className="mt-1 break-all text-2xl font-bold tabular-nums text-forest-900">{order.va_number}</p>
                  <button type="button" className="atlas-link mt-2 text-sm" onClick={() => void copyPayment(order.va_number!, 'Nomor pembayaran')}>Salin nomor pembayaran</button>
                </div>
                <p role="status" className="text-sm text-forest-700">{copied}</p>
                <p className="text-sm leading-relaxed text-gray-600">{sandbox
                  ? 'Gunakan simulator Virtual Account Sandbox Midtrans. Jangan transfer uang sungguhan.'
                  : order.payment_method === 'mandiri_va'
                    ? 'Gunakan menu Bayar / Multipayment di Mandiri. Masukkan kode perusahaan dan nomor pembayaran di atas, lalu periksa nominal dan penerima sebelum membayar.'
                    : 'Buka menu pembayaran Virtual Account di aplikasi bank atau ATM, pilih bank sesuai metode di atas, lalu masukkan nomor VA. Periksa nominal dan penerima sebelum membayar.'}</p>
                <p className="text-sm text-gray-600">Bayar tepat {rupiah(order.nominal)} sebelum {paymentDate(order.expires_at)}. {sandbox ? 'Simulasi tidak mengubah akses akun.' : 'Akses paket aktif otomatis setelah pembayaran terverifikasi.'}</p>
              </div> : imageAllowed && (remaining === null || remaining > 0) ? <div className="my-5 text-center">
                {/* eslint-disable-next-line @next/next/no-img-element -- QRIS image is rendered by the payment provider. */}
                <img src={order.qr_url!} width={340} height={400} className="mx-auto h-auto max-w-full" alt="Kode QRIS pembayaran pesanan OSNGEO.id" />
                <p className="mt-3 text-sm text-gray-600">{sandbox
                  ? 'Selesaikan melalui simulator Sandbox Midtrans. Jangan gunakan aplikasi bank atau uang sungguhan untuk transaksi uji.'
                  : 'Pindai melalui aplikasi bank atau dompet digital yang mendukung QRIS.'}</p>
                <a href={order.qr_url!} target="_blank" rel="noreferrer" className="atlas-link mt-3 inline-block text-sm">Buka gambar QRIS untuk disimpan</a>
              </div> : <p className="my-5 text-sm text-gray-600">{remaining === 0 ? 'Waktu pembayaran telah habis. Periksa status sebelum membuat pesanan baru.' : 'Kode pembayaran sedang disiapkan. Periksa status kembali dalam beberapa saat.'}</p>}
              {remaining !== null && remaining > 0 && <p className="my-4 text-center text-sm tabular-nums">Sisa waktu {Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, '0')}</p>}
              <button className="atlas-button atlas-button--primary mt-4 w-full" type="button" disabled={busy}
                onClick={() => void checkStatus(order.order_id, true)}><RefreshCw size={16} aria-hidden="true" />{busy ? 'Memeriksa…' : 'Cek status pembayaran'}</button>
              <p className="mt-3 text-sm text-gray-600">Status diperiksa otomatis selama halaman ini terbuka. Anda juga bisa melanjutkan dari riwayat pembayaran.</p>
            </>}
            {paid && <div className="my-5 space-y-3 text-sm leading-relaxed">
              <CheckCircle2 className="text-forest-600" size={32} aria-hidden="true" />
              <p>{sandbox ? 'Simulasi pembayaran berhasil. Akses akun tidak berubah.' : `Paket ${accessLabels[order.akses]} sudah aktif.`}</p>
              {order.membership_ends_at && <p>Berlaku hingga <strong>{paymentDate(order.membership_ends_at)}</strong>.</p>}
              {classOrder ? <>
                <p>{order.kelas_id ? 'Kelas dan akun siswa sudah dibuat. Cetak kartu login siswa dari dashboard guru.'
                  : 'Akun siswa sedang dibuat. Tunggu sebentar, lalu cek status lagi atau buka dashboard guru.'}</p>
                {!order.kelas_id && <button className="atlas-button w-full" type="button" disabled={busy}
                  onClick={() => void checkStatus(order.order_id, true)}><RefreshCw size={16} aria-hidden="true" />Cek lagi</button>}
                <Link className="atlas-button atlas-button--primary w-full" href="/dashboard?tab=kelas">Buka dashboard guru</Link>
              </> : <Link className="atlas-button atlas-button--primary w-full" href="/dashboard?tab=paket">Buka dashboard</Link>}
            </div>}
            {order.review_reason && <div className="my-5"><Notice>{order.review_reason}</Notice>
              <a className="atlas-button mt-4" href={`${adminWhatsApp}?text=${encodeURIComponent('Halo, mohon bantu tinjau pesanan OSNGEO.id ' + order.order_id)}`} target="_blank" rel="noreferrer">Hubungi admin</a></div>}
            {['expired', 'failed'].includes(order.status) && <>
              <p className="mt-4 text-sm leading-relaxed text-gray-600">Belum ada uang yang terpotong untuk pesanan ini. Buat pesanan baru untuk membayar lagi; kamu bisa memilih metode lain.</p>
              {order.paket_id ? <Link className="atlas-button atlas-button--primary mt-4 w-full" href={`/pembayaran?paket=${order.paket_id}`}>Bayar ulang {order.nama_paket}</Link> : null}
              <Link className="atlas-button mt-3 w-full" href="/dashboard?tab=paket">Pilih paket lain</Link>
            </>}
          </>}
          {!plan && !order && <Link className="atlas-button mt-5 w-full" href="/dashboard?tab=paket">Lihat paket</Link>}
          {(plan || order) && !paid && <a className="pay-help" href={helpHref} target="_blank" rel="noreferrer">
            <MessageCircle size={16} aria-hidden="true" /> Ada kendala atau pertanyaan? Chat admin di WhatsApp
          </a>}
        </section>
      </main>
    </>
  )
}

