import { supabase } from './supabase'

export const paymentMethodLabels = {
  qris: 'QRIS', shopeepay: 'ShopeePay', dana: 'DANA', seabank_va: 'SeaBank Virtual Account',
  bca_va: 'BCA Virtual Account', bni_va: 'BNI Virtual Account', bri_va: 'BRI Virtual Account',
  permata_va: 'Permata Virtual Account', mandiri_va: 'Mandiri Bill Payment', cimb_va: 'CIMB Virtual Account',
}
export type PaymentMethod = keyof typeof paymentMethodLabels
export type PaymentConfig = { available: boolean; test_available: boolean; environment: 'sandbox' | 'production'; methods?: PaymentMethod[]; booking_mode?: 'whatsapp' | 'qris' | 'midtrans' }
export type PaymentOrder = {
  order_id: string
  paket_id?: number | null
  environment: 'sandbox' | 'production'
  nama_paket: string
  akses: 'pemula' | 'premium' | 'platinum'
  durasi_hari: number
  nominal: number
  status: 'created' | 'pending' | 'paid' | 'expired' | 'failed' | 'review' | 'refunded'
  payment_method: PaymentMethod
  checkout_url: string | null
  va_number: string | null
  biller_code: string | null
  qr_url: string | null
  expires_at: string
  paid_at: string | null
  fulfilled_at: string | null
  membership_ends_at: string | null
  review_reason: string | null
  created_at: string
  /** Paket Kelas: the class created for this order, once its student accounts exist. */
  kelas_id?: string | null
}

export const paymentStatusLabels: Record<PaymentOrder['status'], string> = {
  created: 'Menyiapkan pembayaran', pending: 'Menunggu pembayaran', paid: 'Lunas',
  expired: 'Kedaluwarsa', failed: 'Tidak berhasil', review: 'Perlu peninjauan', refunded: 'Dana dikembalikan',
}

export async function paymentRequest<T>(body: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase.functions.invoke('midtrans-payment', { body })
  if (error) {
    let message = 'Layanan pembayaran belum dapat dihubungi. Coba kembali atau hubungi admin.'
    if (error.context instanceof Response) {
      try { message = (await error.context.json()).error || message } catch { /* No JSON error response. */ }
    }
    throw new Error(message)
  }
  return data as T
}

export async function paymentConfig(): Promise<PaymentConfig> {
  try { return await paymentRequest<PaymentConfig>({ action: 'config' }) }
  catch { return { available: false, test_available: false, environment: 'sandbox' } }
}

export function paymentDate(value: string) {
  return new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Jakarta' })
    .format(new Date(value)) + ' WIB'
}

export { safePaymentReturn } from './checkout'

export function safeCheckoutUrl(value: string | null, environment: 'sandbox' | 'production') {
  if (!value) return null
  try {
    const url = new URL(value)
    return url.origin === (environment === 'production' ? 'https://app.midtrans.com' : 'https://app.sandbox.midtrans.com')
      && !url.username && !url.password && !url.search && !url.hash
      && /^\/snap\/(?:v2\/vtweb|v4\/redirection)\/[a-zA-Z0-9-]{20,100}$/.test(url.pathname) ? value : null
  } catch { return null }
}


/** Beli tanpa akun: what the success page may show once the order is paid. */
export type GuestAccount = { email: string; nama: string; siap: boolean; akun_baru: boolean | null; password: string | null }

const guestKey = (orderId: string) => 'osngeo-beli:' + orderId

/** The order token stays on this device so the success page can show the new account's password. */
export function saveGuestToken(orderId: string, token: string) {
  try { window.localStorage.setItem(guestKey(orderId), token) } catch { /* Private mode: the finish URL still carries it. */ }
}

export function loadGuestToken(orderId: string) {
  try { return window.localStorage.getItem(guestKey(orderId)) } catch { return null }
}
