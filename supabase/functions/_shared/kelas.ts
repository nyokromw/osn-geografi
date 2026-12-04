// Paket Kelas fulfilment: after a class plan is paid, create the class and its student accounts.
// Idempotent per payment (kelas.pembayaran_id is unique), so webhook + status polling can both call it.
// deno-lint-ignore-file no-explicit-any
type Db = any

export const STUDENT_EMAIL_DOMAIN = 'siswa.osngeo.id'

// Readable passwords: no 0/O, 1/l/I. 8 chars from 55 symbols ≈ 46 bits.
export function generatePassword(length = 8) {
  const alphabet = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  const bytes = crypto.getRandomValues(new Uint32Array(length))
  return Array.from(bytes, b => alphabet[b % alphabet.length]).join('')
}

// UTC "YYYY-MM-DD HH:MM:SS" for `timestamp without time zone` columns.
const utc = (date: Date) => date.toISOString().slice(0, 19).replace('T', ' ')

/** "SMA Negeri 1 Bandung" → "smanegeri" + 3 random chars; always matches ^[a-z][a-z0-9]{2,15}$. */
export function classCode(source: string) {
  let base = source.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]/g, '').replace(/^[0-9]+/, '').slice(0, 9)
  if (base.length < 2) base = 'kelas'
  const alphabet = 'abcdefghjkmnpqrstuvwxyz23456789'
  const bytes = crypto.getRandomValues(new Uint32Array(3))
  return base + Array.from(bytes, b => alphabet[b % alphabet.length]).join('')
}

/** True once a payment for a class plan has been received (also when the guru's own access needed review). */
function paymentReceived(payment: Record<string, any>) {
  if (!payment.paid_at) return false
  if (payment.status === 'paid') return true
  return payment.status === 'review' && typeof payment.review_reason === 'string' && payment.review_reason.startsWith('Pembayaran diterima')
}

export async function ensureClassForPayment(db: Db, payment: Record<string, any>) {
  if (!payment || !paymentReceived(payment)) return null
  const { data: plan, error: planError } = await db.from('paket_membership')
    .select('jenis, kuota_siswa, akses, durasi_hari').eq('id', payment.paket_id).maybeSingle()
  if (planError) throw planError
  if (!plan || plan.jenis !== 'kelas') return null

  const { data: existing, error: existingError } = await db.from('kelas').select('id').eq('pembayaran_id', payment.id).maybeSingle()
  if (existingError) throw existingError
  if (existing) return existing.id as string

  const { data: guru, error: guruError } = await db.from('profiles').select('id, nama, sekolah').eq('id', payment.user_id).single()
  if (guruError) throw guruError
  const nama = (guru.sekolah?.trim() || (guru.nama?.trim() ? `Kelas ${guru.nama.trim()}` : 'Kelas OSNGEO')).slice(0, 120)
  const kuota = Math.min(50, Math.max(1, Number(plan.kuota_siswa) || 10))
  const akses = plan.akses === 'premium' ? 'premium' : 'platinum'
  const ends = payment.membership_ends_at ? new Date(payment.membership_ends_at)
    : new Date(Date.now() + (Number(payment.durasi_hari) || 365) * 86400000)

  // A free class code: its student usernames (code01, code02, ...) must also be unused.
  let kode = ''
  for (let attempt = 0; attempt < 8 && !kode; attempt++) {
    const candidate = classCode(guru.sekolah || guru.nama || '')
    const usernames = Array.from({ length: kuota }, (_, i) => candidate + String(i + 1).padStart(2, '0'))
    const [{ data: usedCode }, { data: usedNames }] = await Promise.all([
      db.from('kelas').select('id').eq('kode', candidate).maybeSingle(),
      db.from('profiles').select('username').in('username', usernames),
    ])
    if (!usedCode && !(usedNames ?? []).length) kode = candidate
  }
  if (!kode) throw new Error('No free class code')

  const { data: kelas, error: kelasError } = await db.from('kelas').insert({
    nama, guru_id: guru.id, akses, kuota, kode, berlaku_sampai: utc(ends), dibuat_oleh: guru.id, pembayaran_id: payment.id,
  }).select('id').single()
  // Another request (webhook vs. status poll) created it first.
  if (kelasError?.code === '23505') return null
  if (kelasError) throw kelasError

  const created: string[] = []
  try {
    for (let i = 0; i < kuota; i++) {
      const username = kode + String(i + 1).padStart(2, '0')
      const password = generatePassword()
      const { data: account, error } = await db.auth.admin.createUser({
        email: `${username}@${STUDENT_EMAIL_DOMAIN}`, password, email_confirm: true,
        user_metadata: { nama: `Siswa ${i + 1}` },
      })
      if (error || !account.user) throw error ?? new Error('createUser failed')
      created.push(account.user.id)
      const { error: profileError } = await db.from('profiles').update({
        username, sekolah: guru.sekolah ?? null, status: akses, status_expired: utc(ends),
      }).eq('id', account.user.id)
      if (profileError) throw profileError
      const { error: memberError } = await db.from('kelas_anggota').insert({
        kelas_id: kelas.id, user_id: account.user.id, username, password_awal: password,
      })
      if (memberError) throw memberError
    }
  } catch (error) {
    // All-or-nothing: remove what was created; the next webhook or status check retries.
    for (const id of created) await db.auth.admin.deleteUser(id).catch(() => {})
    await db.from('kelas').delete().eq('id', kelas.id)
    throw error
  }
  return kelas.id as string
}
