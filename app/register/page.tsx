'use client'

import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { Suspense, useEffect, useState, type FormEvent } from 'react'
import { AuthShell, Notice, PageLoading } from '../components/atlas'
import { supabase } from '../lib/supabase'
import { provinces } from '../lib/provinces'
import { authHref, safePaymentReturn } from '../lib/checkout'

function normalizePhone(value: string) {
  const digits = value.trim().replace(/[\s().-]/g, '')
  return /^\+?[0-9]{8,15}$/.test(digits) ? digits : null
}

function RegisterForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const next = safePaymentReturn(searchParams.get('next'))
  const checkout = next.startsWith('/pembayaran?')
  const [nama, setNama] = useState('')
  const [email, setEmail] = useState('')
  const [provinsi, setProvinsi] = useState('')
  const [nomorHp, setNomorHp] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [pesan, setPesan] = useState('')
  const [sukses, setSukses] = useState(false)
  const [checkingSession, setCheckingSession] = useState(true)

  useEffect(() => {
    let active = true
    async function checkSession() {
      try {
        const { data: { user }, error } = await supabase.auth.getUser()
        if (!active) return
        if (user && !error) { router.replace(next); return }
      } catch { /* Guests can still register if the session check is unavailable. */ }
      if (active) setCheckingSession(false)
    }
    void checkSession()
    return () => { active = false }
  }, [next, router])

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (loading) return
    const fullName = nama.trim()
    const phone = normalizePhone(nomorHp)
    if (!fullName) { setPesan('Masukkan nama lengkap.'); return }
    if (!provinces.includes(provinsi)) { setPesan('Pilih provinsi asal.'); return }
    if (!phone) { setPesan('Masukkan nomor HP yang valid, misalnya 0812 3456 7890.'); return }
    setLoading(true)
    setPesan('')
    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: { nama: fullName, provinsi, nomor_hp: phone },
          emailRedirectTo: window.location.origin + next,
        },
      })
      if (error) setPesan('Gagal mendaftar. ' + error.message)
      else if (data.session) router.replace(next)
      else setSukses(true)
    } catch {
      setPesan('Terjadi gangguan koneksi. Coba lagi.')
    } finally {
      setLoading(false)
    }
  }

  if (checkingSession) return <PageLoading>Memeriksa akun…</PageLoading>

  if (sukses) return (
    <AuthShell title="Periksa email kamu" description="Buka email konfirmasi dari OSNGEO.id untuk menyelesaikan pendaftaran.">
      {checkout && <p className="mt-4 text-sm text-gray-600">Pilihan paketmu tetap tersimpan. Setelah email terkonfirmasi dan kamu masuk, lanjutkan pembayaran paket tersebut.</p>}
      <Link href={authHref('login', next)} className="atlas-button atlas-button--primary mt-6 w-full">
        {checkout ? 'Masuk dan lanjutkan pembayaran' : 'Masuk'}
      </Link>
    </AuthShell>
  )

  return (
    <AuthShell title={checkout ? 'Daftar akun' : 'Coba gratis'} description={checkout
      ? 'Buat akun terlebih dahulu, lalu lanjutkan pembayaran paket pilihanmu.'
      : 'Daftar gratis tanpa bayar: langsung dapat 1 tryout, 1 paket pendalaman, dan 10 video pembelajaran pilihan. Upgrade kapan saja.'}>
      <form className="atlas-auth-form" onSubmit={submit}>
        <label>
          Nama lengkap
          <input className="atlas-field" type="text" name="name" autoComplete="name" required
            placeholder="Nama lengkap" value={nama} onChange={event => setNama(event.target.value)} />
        </label>
        <label>
          Email
          <input className="atlas-field" type="email" name="email" autoComplete="email" required
            placeholder="nama@contoh.id" value={email} onChange={event => setEmail(event.target.value)} />
        </label>
        <label>
          Asal provinsi
          <select className="atlas-field" name="provinsi" autoComplete="address-level1" required
            value={provinsi} onChange={event => setProvinsi(event.target.value)}>
            <option value="" disabled>Pilih provinsi asal</option>
            {provinces.map(province => <option key={province} value={province}>{province}</option>)}
          </select>
        </label>
        <label>
          Nomor HP
          <input className="atlas-field" type="tel" name="nomor_hp" autoComplete="tel" required
            placeholder="0812 3456 7890" value={nomorHp} onChange={event => setNomorHp(event.target.value)} />
        </label>
        <label>
          Kata sandi
          <input className="atlas-field" type="password" name="password" autoComplete="new-password" required
            minLength={6} placeholder="Minimal 6 karakter" value={password} onChange={event => setPassword(event.target.value)} />
        </label>
        {pesan && <Notice error>{pesan}</Notice>}
        <button className="atlas-button atlas-button--primary" type="submit" disabled={loading}>
          {loading ? 'Mendaftarkan akun…' : checkout ? 'Buat akun dan lanjutkan' : 'Daftar gratis'}
        </button>
      </form>
      <p className="mt-5 text-sm text-gray-500">Sudah punya akun? <Link href={authHref('login', next)} className="atlas-link">Masuk</Link></p>
      {!checkout && <p className="mt-2 text-sm text-gray-500">Mau langsung akses lebih lengkap? <Link href="/beli" className="atlas-link">Beli paket</Link></p>}
    </AuthShell>
  )
}

export default function Register() {
  return <Suspense fallback={<PageLoading>Memuat pendaftaran…</PageLoading>}><RegisterForm /></Suspense>
}
