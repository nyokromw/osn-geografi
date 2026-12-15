export type Environment = 'sandbox' | 'production'

export const paymentMethods = ['qris', 'shopeepay', 'dana', 'seabank_va', 'bca_va', 'bni_va', 'bri_va', 'permata_va', 'mandiri_va', 'cimb_va'] as const
export type PaymentMethod = typeof paymentMethods[number]

export function usesSnap(method: string) {
  return ['shopeepay', 'dana', 'seabank_va'].includes(method)
}

export function usesHostedCheckout(method: PaymentMethod) {
  // New orders use Snap; legacy direct orders remain identifiable by their stored references.
  return validPaymentMethod(method)
}

export function hostedCheckoutMethod(method: PaymentMethod) {
  // Other QRIS keeps the QR visible on mobile as well as desktop, without a GoPay app redirect.
  return method === 'qris' ? 'other_qris' : method === 'mandiri_va' ? 'echannel' : method
}

export function isSnapOrder(order: { payment_method: string; checkout_url?: string | null }) {
  // Preserve status recovery for historical bank and QRIS orders created through Core API.
  return !!order.checkout_url || usesSnap(order.payment_method)
}

export function validPaymentMethod(value: unknown): value is PaymentMethod {
  return typeof value === 'string' && paymentMethods.includes(value as PaymentMethod)
}

// Production is opt-in per method. Bank approval must not enable QRIS implicitly.
export function availablePaymentMethods(environment: Environment, banks: string | undefined, qrisEnabled: boolean, snapMethods?: string): PaymentMethod[] {
  if (environment === 'sandbox') return [...paymentMethods]
  const activeBanks = new Set((banks ?? '').split(',').map(bank => bank.trim().toLowerCase()))
  const activeSnap = new Set((snapMethods ?? '').split(',').map(method => method.trim().toLowerCase()))
  return paymentMethods.filter(method => method === 'qris' ? qrisEnabled
    : usesSnap(method) ? activeSnap.has(method) : activeBanks.has(method.replace('_va', '')))
}

export function chargeMethod(method: PaymentMethod) {
  if (usesSnap(method)) throw new Error('Payment method requires Snap Checkout')
  if (method === 'qris') return { payment_type: 'qris', qris: { acquirer: 'gopay' } }
  if (method === 'mandiri_va') return { payment_type: 'echannel', echannel: { bill_info1: 'Pembayaran:', bill_info2: 'Paket OSNGEO.id' } }
  return { payment_type: 'bank_transfer', bank_transfer: { bank: method.replace('_va', '') } }
}

export function sandboxCheckoutEnabled(environment: Environment, isAdmin: boolean, hasKey: boolean) {
  return environment === 'sandbox' && isAdmin && hasKey
}

export type GatewayStatus = {
  order_id: string
  transaction_id: string
  gross_amount: string
  transaction_status: string
  status_code: string
  payment_type: string
  currency: string
  fraud_status?: string
  actions?: { name: string; url: string }[]
  va_numbers?: { bank: string; va_number: string }[]
  permata_va_number?: string
  bill_key?: string
  biller_code?: string
}

export function paymentInstructions(data: GatewayStatus, method: PaymentMethod) {
  if (method === 'qris' || usesSnap(method)) return null // Snap renders its own payment instructions.
  const bank = method.replace('_va', '')
  let number: unknown
  let billerCode: unknown = null
  if (bank === 'mandiri') {
    number = data.bill_key
    billerCode = data.biller_code
    if (number === undefined && billerCode === undefined) return null
  } else if (bank === 'permata' && data.permata_va_number !== undefined) {
    number = data.permata_va_number
  } else {
    if (data.va_numbers === undefined) return null // GET Status may omit payment instructions.
    if (!Array.isArray(data.va_numbers)) throw new Error('Invalid bank reference')
    number = data.va_numbers.find(va => va?.bank === bank)?.va_number
  }
  if (typeof number !== 'string' || !/^\d{5,30}$/.test(number)
    || (bank === 'mandiri' && (typeof billerCode !== 'string' || !/^\d{3,10}$/.test(billerCode)))) {
    throw new Error('Invalid bank reference')
  }
  return { va_number: number, biller_code: billerCode as string | null }
}

export function apiBase(environment: Environment) {
  return environment === 'production' ? 'https://api.midtrans.com' : 'https://api.sandbox.midtrans.com'
}

export function validOrderId(value: unknown): value is string {
  return typeof value === 'string' && /^OSNGEO-(SB|PR)-[a-f0-9]{32}$/.test(value)
}

export function configuredEnvironment(value: string | undefined): Environment {
  // Fail closed: a typo must not silently select live payments.
  if (value && value !== 'sandbox' && value !== 'production') throw new Error('Invalid Midtrans environment')
  return value === 'production' ? 'production' : 'sandbox'
}

export function midtransOrderTime(value: string) {
  // Core API requires the custom-expiry timestamp in GMT+7.
  const localTime = new Date(Date.parse(value) + 7 * 60 * 60 * 1000)
  return localTime.toISOString().replace('T', ' ').slice(0, 19) + ' +0700'
}

export class MidtransApiError extends Error {
  readonly gatewayCode: string
  readonly httpStatus: number
  constructor(httpStatus: number, code: unknown) {
    const safeCode = /^\d{3}$/.test(String(code)) ? String(code) : String(httpStatus)
    const explanations: Record<string, string> = {
      '400': 'Midtrans menolak format data pembayaran. Hubungi admin untuk memeriksa integrasi.',
      '401': 'Midtrans menolak Server Key. Pastikan kunci sesuai dengan mode Sandbox atau Production.',
      '402': 'Midtrans belum mengaktifkan metode atau layanan pembayaran ini. Hubungi admin untuk memeriksa aktivasi integrasi.',
      '403': 'Permintaan ditolak Midtrans. Periksa izin Snap Checkout atau Core API pada Server Key dan aktivasi integrasi.',
      '406': 'Nomor pesanan sudah terdaftar. Cek status pembayaran sebelum membuat pesanan baru.',
      '408': 'Midtrans menolak tipe data pembayaran. Hubungi admin untuk memeriksa integrasi.',
      '429': 'Batas permintaan Midtrans tercapai. Tunggu sebentar lalu coba kembali.',
    }
    super(`${explanations[safeCode] ?? 'Midtrans belum dapat memproses pembayaran. Coba kembali atau hubungi admin.'} (kode ${safeCode})`)
    this.name = 'MidtransApiError'
    this.gatewayCode = safeCode
    this.httpStatus = httpStatus
  }
}

export function validQrUrl(value: string, environment: Environment) {
  try {
    const url = new URL(value)
    return url.origin === apiBase(environment) && /^\/v(?:2|4)\/qris\//.test(url.pathname)
      && !url.username && !url.password
  } catch { return false }
}

export function qrUrl(status: GatewayStatus, environment: Environment) {
  for (const name of ['generate-qr-code-v2', 'generate-qr-code']) {
    const action = status.actions?.find(item => item.name === name && validQrUrl(item.url, environment))
    if (action) return action.url
  }
  // GET Status need not repeat actions. This image endpoint is documented by Midtrans.
  if (/^[a-zA-Z0-9-]{1,100}$/.test(status.transaction_id)) {
    return `${apiBase(environment)}/v2/qris/${status.transaction_id}/qr-code`
  }
  return null
}

export async function validSignature(body: Record<string, unknown>, signatureSecretKey: string) {
  const { order_id, status_code, gross_amount, signature_key } = body
  if (typeof order_id !== 'string' || typeof status_code !== 'string'
    || typeof gross_amount !== 'string' || typeof signature_key !== 'string'
    || !/^[a-f0-9]{128}$/i.test(signature_key)) return false
  const digest = await crypto.subtle.digest('SHA-512', new TextEncoder().encode(
    `${order_id}${status_code}${gross_amount}${signatureSecretKey}`,
  ))
  const expected = [...new Uint8Array(digest)].map(byte => byte.toString(16).padStart(2, '0')).join('')
  let mismatch = 0
  const actual = signature_key.toLowerCase()
  for (let i = 0; i < expected.length; i++) mismatch |= expected.charCodeAt(i) ^ actual.charCodeAt(i)
  return mismatch === 0
}

export function validateGatewayStatus(value: unknown, order: { order_id: string; nominal: number; payment_method?: string; checkout_url?: string | null; va_number?: string | null; biller_code?: string | null }): GatewayStatus {
  if (!value || typeof value !== 'object') throw new Error('Invalid gateway response')
  const data = value as GatewayStatus
  const method = order.payment_method ?? 'qris'
  if (!validPaymentMethod(method)) throw new Error('Invalid payment method')
  const expectedType = method === 'qris' ? 'qris' : method === 'mandiri_va' ? 'echannel'
    : method === 'dana' || method === 'shopeepay' ? method : 'bank_transfer'
  if (data.order_id !== order.order_id || typeof data.transaction_id !== 'string' || !data.transaction_id
    || !/^\d+(?:\.0{1,2})?$/.test(String(data.gross_amount))
    || Number(data.gross_amount) !== order.nominal || data.payment_type !== expectedType
    || data.currency !== 'IDR' || typeof data.transaction_status !== 'string'
    || typeof data.status_code !== 'string') throw new Error('Payment does not match order')
  const instructions = isSnapOrder({ ...order, payment_method: method }) ? null : paymentInstructions(data, method)
  if (instructions && ((order.va_number && instructions.va_number !== order.va_number)
    || (order.biller_code && instructions.biller_code !== order.biller_code))) throw new Error('Bank reference changed')
  return data
}

export async function gatewayRequest(environment: Environment, serverKey: string, path: string, body?: unknown, snapSource = false) {
  const response = await fetch(`${apiBase(environment)}${path}`, {
    method: body ? 'POST' : 'GET',
    headers: {
      Authorization: `Basic ${btoa(`${serverKey}:`)}`,
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...(snapSource ? { 'transaction-source': 'SNAP_API' } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
    signal: AbortSignal.timeout(12000),
  })
  const data = await response.json()
  // Midtrans can return a business error in a JSON response; check both layers.
  if (response.status === 404 || data.status_code === '404') return null
  if (!response.ok || !['200', '201', '202', '407'].includes(data.status_code)) {
    throw new MidtransApiError(response.status, data.status_code)
  }
  return data
}

export function snapBase(environment: Environment) {
  return environment === 'production' ? 'https://app.midtrans.com' : 'https://app.sandbox.midtrans.com'
}

export function validSnapUrl(value: unknown, environment: Environment): value is string {
  if (typeof value !== 'string') return false
  try {
    const url = new URL(value)
    return url.origin === snapBase(environment) && !url.username && !url.password && !url.search && !url.hash
      && /^\/snap\/(?:v2\/vtweb|v4\/redirection)\/[a-zA-Z0-9-]{20,100}$/.test(url.pathname)
  } catch { return false }
}

export function statusReference(order: { order_id: string; payment_method: string; checkout_url?: string | null; midtrans_transaction_id?: string | null }, candidate?: unknown) {
  if (!isSnapOrder(order)) return order.order_id
  // A notification ID is only a lookup candidate. Authenticated GET + reconciliation still verify every field.
  const value = candidate ?? order.midtrans_transaction_id ?? (usesSnap(order.payment_method) ? null : order.order_id)
  return typeof value === 'string' && /^[a-zA-Z0-9-]{1,100}$/.test(value) ? value : null
}

export async function createSnapCheckout(environment: Environment, serverKey: string, body: unknown) {
  const response = await fetch(`${snapBase(environment)}/snap/v1/transactions`, {
    method: 'POST', headers: { Authorization: `Basic ${btoa(`${serverKey}:`)}`, Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify(body), signal: AbortSignal.timeout(12000),
  })
  const data = await response.json()
  if (!response.ok) throw new MidtransApiError(response.status, data.status_code ?? response.status)
  if (typeof data.token !== 'string' || !/^[a-zA-Z0-9-]{20,100}$/.test(data.token)
    || !validSnapUrl(data.redirect_url, environment) || !new URL(data.redirect_url).pathname.endsWith('/' + data.token)) {
    throw new Error('Invalid Snap checkout response')
  }
  return data.redirect_url as string
}

