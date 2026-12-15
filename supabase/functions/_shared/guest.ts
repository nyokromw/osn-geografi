// Beli tanpa akun: helpers for guest orders. The account is created only after a verified settlement.
// deno-lint-ignore-file no-explicit-any
import { generatePassword, STUDENT_EMAIL_DOMAIN } from './kelas.ts'
import { provinces } from './provinces.ts'

type Db = any

/** How long the generated password stays visible on the success page after payment. */
export const PASSWORD_VISIBLE_DAYS = 7

export async function sha256Hex(value: string) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value))
  return Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('')
}

export function newGuestToken() {
  return Array.from(crypto.getRandomValues(new Uint8Array(24)), b => b.toString(16).padStart(2, '0')).join('')
}

export function validGuestToken(value: unknown): value is string {
  return typeof value === 'string' && /^[0-9a-f]{48}$/.test(value)
}

export function sameHash(a: string, b: string) {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}

/** First client address from the proxy headers, or null. Only its hash is stored. */
export function clientIp(headers: Headers) {
  const forwarded = headers.get('x-forwarded-for')?.split(',')[0]?.trim()
  const ip = forwarded || headers.get('x-real-ip')?.trim() || headers.get('cf-connecting-ip')?.trim()
  return ip && ip.length <= 64 ? ip : null
}

export type GuestInput = { nama: string; email: string; nomor_hp: string; provinsi: string; sekolah: string | null }

/** Client-side style validation; the database function validates again. Returns an error message or the cleaned input. */
export function parseGuestInput(body: Record<string, unknown>): GuestInput | string {
  // Honeypot: real visitors never see or fill this field.
  if (typeof body.website === 'string' && body.website.trim() !== '') return 'Permintaan tidak valid.'
  const nama = typeof body.nama === 'string' ? body.nama.trim().replace(/\s+/g, ' ') : ''
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
  let hp = typeof body.nomor_hp === 'string' ? body.nomor_hp.replace(/[\s.()-]/g, '') : ''
  const provinsi = typeof body.provinsi === 'string' ? body.provinsi.trim() : ''
  const sekolah = typeof body.sekolah === 'string' && body.sekolah.trim() ? body.sekolah.trim().replace(/\s+/g, ' ') : null
  if (nama.length < 2 || nama.length > 100) return 'Isi nama lengkap (2–100 huruf).'
  if (email.length > 254 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return 'Alamat email tidak valid.'
  if (email.endsWith('@' + STUDENT_EMAIL_DOMAIN)) return 'Gunakan email pribadi, bukan akun siswa kelas.'
  if (hp.startsWith('+62')) hp = '0' + hp.slice(3)
  else if (hp.startsWith('62')) hp = '0' + hp.slice(2)
  if (!/^08[0-9]{7,13}$/.test(hp)) return 'Nomor WhatsApp tidak valid. Contoh: 081234567890.'
  if (!provinces.includes(provinsi)) return 'Pilih provinsi asal.'
  if (sekolah && sekolah.length > 120) return 'Nama sekolah terlalu panjang.'
  return { nama, email, nomor_hp: hp, provinsi, sekolah }
}

/** True for a verified, accepted settlement of the full amount: the only case that may create an account. */
export function settledForAccount(status: { transaction_status: string; status_code: string; fraud_status?: string; gross_amount: string },
  order: { environment: string; nominal: number | string }) {
  return order.environment === 'production' && status.transaction_status === 'settlement' && status.status_code === '200'
    && (!status.fraud_status || status.fraud_status.toLowerCase() === 'accept')
    && Number(status.gross_amount) === Number(order.nominal)
}

async function profileIdByEmail(db: Db, email: string) {
  const { data, error } = await db.from('profiles').select('id').eq('email', email).limit(1)
  if (error) throw error
  return (data?.[0]?.id as string | undefined) ?? null
}

/**
 * Attach a paid guest order to an account: the existing account with that email (registered meanwhile),
 * or a new one with a generated password. Safe to run twice (webhook and status check race).
 */
export async function provisionGuestAccount(db: Db, order: { id: string; user_id: string | null }) {
  if (order.user_id) return order.user_id
  const { data: guest, error } = await db.from('pembayaran_tamu').select('*').eq('pembayaran_id', order.id).single()
  if (error) throw error
  let userId = await profileIdByEmail(db, guest.email)
  if (!userId) {
    const password = generatePassword(10)
    const { data: account, error: createError } = await db.auth.admin.createUser({
      email: guest.email, password, email_confirm: true,
      user_metadata: { nama: guest.nama, nomor_hp: guest.nomor_hp, provinsi: guest.provinsi ?? undefined },
    })
    if (account?.user) {
      userId = account.user.id as string
      const { error: saveError } = await db.from('pembayaran_tamu').update({ akun_baru: true, password_awal: password })
        .eq('pembayaran_id', order.id).is('password_awal', null)
      if (saveError) throw saveError
      const extra = { ...(guest.sekolah ? { sekolah: guest.sekolah } : {}), ...(guest.provinsi ? { provinsi: guest.provinsi } : {}) }
      if (Object.keys(extra).length) {
        const { error: profileError } = await db.from('profiles').update(extra).eq('id', userId)
        if (profileError) throw profileError
      }
    } else {
      // Another request created it a moment ago, or the email was registered meanwhile.
      userId = await profileIdByEmail(db, guest.email)
      if (!userId) throw createError ?? new Error('createUser failed')
    }
  }
  const { error: markError } = await db.from('pembayaran_tamu').update({ akun_baru: false })
    .eq('pembayaran_id', order.id).is('akun_baru', null)
  if (markError) throw markError
  const { error: attachError } = await db.from('pembayaran_midtrans').update({ user_id: userId })
    .eq('id', order.id).is('user_id', null)
  if (attachError) throw attachError
  const { data: current, error: readError } = await db.from('pembayaran_midtrans').select('user_id').eq('id', order.id).single()
  if (readError) throw readError
  return current.user_id as string
}

/** What the success page may show: credentials only after payment, and the password only for a new account, for a limited time. */
export function guestAccountView(guest: { email: string; nama: string; akun_baru: boolean | null; password_awal: string | null },
  order: { paid_at: string | null; user_id: string | null }, now = Date.now()) {
  const paid = !!order.paid_at && !!order.user_id
  const fresh = paid && now - Date.parse(order.paid_at!) < PASSWORD_VISIBLE_DAYS * 86400000
  return {
    email: guest.email, nama: guest.nama, siap: paid, akun_baru: paid ? guest.akun_baru === true : null,
    password: fresh && guest.akun_baru === true ? guest.password_awal : null,
  }
}
