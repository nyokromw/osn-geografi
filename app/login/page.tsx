'use client'

import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { Suspense, useEffect, useState, type FormEvent } from 'react'
import { AuthShell, Notice, PageLoading } from '../components/atlas'
import { supabase } from '../lib/supabase'
import { authHref, safePaymentReturn } from '../lib/checkout'
import { loginEmail } from '../lib/kelas'

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const next = safePaymentReturn(searchParams.get('next'))
  const [email, setEmail] = useState(() => (searchParams.get('email') ?? '').slice(0, 254))
  const [password, setPassword] = useState('')
  const [forgotEmail, setForgotEmail] = useState('')
  const [showForgot, setShowForgot] = useState(false)
  const [loading, setLoading] = useState(false)
  const [notice, setNotice] = useState<{ message: string; error: boolean } | null>(null)

  useEffect(() => { router.prefetch(next) }, [next, router])

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (loading) return
    setLoading(true)
    setNotice(null)
    try {
      if (showForgot && !forgotEmail.includes('@')) {
        setNotice({ message: 'Akun siswa dari Paket Kelas tidak memakai email. Minta guru untuk mereset kata sandi dari dashboard kelas.', error: true })
      } else if (showForgot) {
        const { error } = await supabase.auth.resetPasswordForEmail(forgotEmail.trim(), {
          redirectTo: window.location.origin + '/reset-password',
        })
        if (error) {
          setNotice({ message: 'Tautan reset gagal dikirim. Coba lagi.', error: true })
        } else {
          setShowForgot(false)
          setNotice({ message: 'Jika email terdaftar, tautan reset akan dikirim. Periksa kotak masuk atau folder spam dan gunakan email terbaru.', error: false })
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: loginEmail(email), password })
        if (error) setNotice({ message: 'Email/username atau kata sandi salah.', error: true })
        else router.replace(next)
      }
    } catch {
      setNotice({ message: 'Terjadi gangguan koneksi. Coba lagi.', error: true })
    } finally {
      setLoading(false)
    }
  }

  function toggleForgot() {
    if (!showForgot) setForgotEmail(email)
    setShowForgot(!showForgot)
    setNotice(null)
  }

  return (
    <AuthShell title={showForgot ? 'Lupa kata sandi' : 'Masuk'}
      description={showForgot ? 'Masukkan email akun OSNGEO untuk menerima tautan reset.'
        : next.startsWith('/pembayaran?') ? 'Masuk untuk melanjutkan pembayaran paket pilihanmu.' : 'Lanjutkan persiapan OSN Geografi.'}>
      <form className="atlas-auth-form" onSubmit={submit}>
        <label>
          {showForgot ? 'Email' : 'Email atau username'}
          <input className="atlas-field" type="text" inputMode="email" name="email" autoComplete={showForgot ? 'email' : 'username'}
            autoCapitalize="none" spellCheck={false} placeholder={showForgot ? 'nama@contoh.id' : 'nama@contoh.id atau username kelas'} required value={showForgot ? forgotEmail : email}
            onChange={event => (showForgot ? setForgotEmail : setEmail)(event.target.value)} />
        </label>
        {!showForgot && (
          <label>
            Kata sandi
            <input className="atlas-field" type="password" name="password" autoComplete="current-password"
              required value={password} onChange={event => setPassword(event.target.value)} />
          </label>
        )}
        {notice && <Notice error={notice.error}>{notice.message}</Notice>}
        <button className="atlas-button atlas-button--primary" type="submit" disabled={loading}>
          {loading ? 'Memproses…' : showForgot ? 'Kirim tautan reset' : 'Masuk'}
        </button>
      </form>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm">
        <button className="atlas-link" type="button" disabled={loading} onClick={toggleForgot}>
          {showForgot ? 'Kembali ke masuk' : 'Lupa kata sandi?'}
        </button>
        {!showForgot && <Link href={authHref('register', next)} className="atlas-link">Belum punya akun? Daftar gratis</Link>}
      </div>
    </AuthShell>
  )
}

export default function Login() {
  return <Suspense fallback={<PageLoading>Memuat halaman masuk…</PageLoading>}><LoginForm /></Suspense>
}

