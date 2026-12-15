// deno-lint-ignore-file no-explicit-any
import { clientIp, guestAccountView, newGuestToken, parseGuestInput, provisionGuestAccount, sameHash, settledForAccount, sha256Hex, validGuestToken } from './guest.ts'

function assert(condition: unknown, message = 'assertion failed'): asserts condition {
  if (!condition) throw new Error(message)
}
const eq = (a: unknown, b: unknown) => assert(JSON.stringify(a) === JSON.stringify(b), `${JSON.stringify(a)} !== ${JSON.stringify(b)}`)

Deno.test('guest input is cleaned and validated', () => {
  eq(parseGuestInput({ nama: '  Budi   Santoso ', email: ' Budi@Mail.COM ', nomor_hp: '+62 812-3456-7890', provinsi: ' Jawa Barat ' }),
    { nama: 'Budi Santoso', email: 'budi@mail.com', nomor_hp: '081234567890', provinsi: 'Jawa Barat', sekolah: null })
  eq((parseGuestInput({ nama: 'Ani', email: 'a@b.co', nomor_hp: '6281234567', provinsi: 'Aceh', sekolah: ' SMAN 1 ' }) as any).sekolah, 'SMAN 1')
  eq(parseGuestInput({ nama: 'Budi', email: 'a@b.co', nomor_hp: '081234567890' }), 'Pilih provinsi asal.')
  eq(parseGuestInput({ nama: 'Budi', email: 'a@b.co', nomor_hp: '081234567890', provinsi: 'Atlantis' }), 'Pilih provinsi asal.')
  assert(typeof parseGuestInput({ nama: 'B', email: 'a@b.co', nomor_hp: '081234567890' }) === 'string')
  assert(typeof parseGuestInput({ nama: 'Budi', email: 'bukan-email', nomor_hp: '081234567890' }) === 'string')
  assert(typeof parseGuestInput({ nama: 'Budi', email: 'abc01@siswa.osngeo.id', nomor_hp: '081234567890' }) === 'string')
  assert(typeof parseGuestInput({ nama: 'Budi', email: 'a@b.co', nomor_hp: '12345' }) === 'string')
  assert(typeof parseGuestInput({ nama: 'Budi', email: 'a@b.co', nomor_hp: '081234567890', website: 'spam' }) === 'string', 'honeypot')
})

Deno.test('tokens and hashes', async () => {
  const token = newGuestToken()
  assert(validGuestToken(token) && token !== newGuestToken())
  assert(!validGuestToken('abc') && !validGuestToken(undefined))
  const hash = await sha256Hex('abc')
  eq(hash, 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad')
  assert(sameHash(hash, hash) && !sameHash(hash, hash.replace('b', 'c')) && !sameHash(hash, 'x'))
})

Deno.test('client ip uses the first forwarded address', () => {
  eq(clientIp(new Headers({ 'x-forwarded-for': '1.2.3.4, 10.0.0.1' })), '1.2.3.4')
  eq(clientIp(new Headers()), null)
})

Deno.test('only a full accepted production settlement creates an account', () => {
  const ok = { transaction_status: 'settlement', status_code: '200', gross_amount: '19000.00', fraud_status: 'accept' }
  const order = { environment: 'production', nominal: 19000 }
  assert(settledForAccount(ok, order))
  assert(!settledForAccount({ ...ok, transaction_status: 'pending' }, order))
  assert(!settledForAccount({ ...ok, gross_amount: '1000.00' }, order))
  assert(!settledForAccount({ ...ok, fraud_status: 'challenge' }, order))
  assert(!settledForAccount(ok, { ...order, environment: 'sandbox' }))
})

Deno.test('password is shown only after payment, for new accounts, for 7 days', () => {
  const guest = { email: 'a@b.co', nama: 'A', akun_baru: true, password_awal: 'Secret123x' }
  const now = Date.parse('2026-12-15T00:00:00Z')
  eq(guestAccountView(guest, { paid_at: null, user_id: null }, now).password, null)
  eq(guestAccountView(guest, { paid_at: '2026-12-14T00:00:00Z', user_id: 'u' }, now).password, 'Secret123x')
  eq(guestAccountView(guest, { paid_at: '2026-12-01T00:00:00Z', user_id: 'u' }, now).password, null)
  eq(guestAccountView({ ...guest, akun_baru: false }, { paid_at: '2026-12-14T00:00:00Z', user_id: 'u' }, now).password, null)
})

// Minimal in-memory stand-in for the Supabase client calls used by provisionGuestAccount.
function fakeDb(opts: { existingEmail?: string; failCreate?: boolean } = {}) {
  const tables: Record<string, any[]> = {
    pembayaran_tamu: [{ pembayaran_id: 'p1', email: 'budi@mail.com', nama: 'Budi', nomor_hp: '0812', sekolah: 'SMAN 1', provinsi: 'Bali', akun_baru: null, password_awal: null }],
    pembayaran_midtrans: [{ id: 'p1', user_id: null }],
    profiles: opts.existingEmail ? [{ id: 'old', email: opts.existingEmail }] : [],
  }
  const created: any[] = []
  const query = (table: string) => {
    const filters: ((row: any) => boolean)[] = []
    let patch: any = null
    const api: any = {
      select: () => api, limit: () => api,
      update: (values: any) => { patch = values; return api },
      eq: (k: string, v: unknown) => { filters.push(r => r[k] === v); return api },
      is: (k: string, v: unknown) => { filters.push(r => r[k] === v); return api },
      single: () => api.then((res: any) => ({ data: res.data[0], error: null })),
      then: (resolve: any) => {
        const rows = tables[table].filter(r => filters.every(f => f(r)))
        if (patch) rows.forEach(r => Object.assign(r, patch))
        return Promise.resolve({ data: rows, error: null }).then(resolve)
      },
    }
    return api
  }
  return {
    tables, created,
    from: query,
    auth: { admin: { createUser: (args: any) => {
      if (opts.failCreate) return Promise.resolve({ data: { user: null }, error: new Error('exists') })
      created.push(args)
      tables.profiles.push({ id: 'new', email: args.email })
      return Promise.resolve({ data: { user: { id: 'new' } }, error: null })
    } } },
  }
}

Deno.test('provisioning creates a confirmed account and attaches the order', async () => {
  const db = fakeDb()
  eq(await provisionGuestAccount(db, { id: 'p1', user_id: null }), 'new')
  eq(db.created.length, 1)
  assert(db.created[0].email_confirm === true && db.created[0].password.length === 10)
  eq(db.tables.pembayaran_tamu[0].akun_baru, true)
  eq(db.tables.pembayaran_tamu[0].password_awal, db.created[0].password)
  eq(db.tables.pembayaran_midtrans[0].user_id, 'new')
  eq(db.created[0].user_metadata.provinsi, 'Bali')
  eq(db.tables.profiles[0].provinsi, 'Bali')
  // Second run (webhook after status check) changes nothing.
  eq(await provisionGuestAccount(db, { id: 'p1', user_id: null }), 'new')
  eq(db.created.length, 1)
  eq(db.tables.pembayaran_tamu[0].akun_baru, true)
})

Deno.test('provisioning attaches to an account registered meanwhile, without a password', async () => {
  const db = fakeDb({ existingEmail: 'budi@mail.com' })
  eq(await provisionGuestAccount(db, { id: 'p1', user_id: null }), 'old')
  eq(db.created.length, 0)
  eq(db.tables.pembayaran_tamu[0].akun_baru, false)
  eq(db.tables.pembayaran_tamu[0].password_awal, null)
})

Deno.test('provisioning fails loudly when no account can be created or found', async () => {
  const db = fakeDb({ failCreate: true })
  let failed = false
  try { await provisionGuestAccount(db, { id: 'p1', user_id: null }) } catch { failed = true }
  assert(failed)
  eq(db.tables.pembayaran_midtrans[0].user_id, null)
})
