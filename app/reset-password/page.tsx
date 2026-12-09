'use client'

import Link from 'next/link'
import { useEffect, useState, type FormEvent } from 'react'
import { AuthShell, Notice } from '../components/atlas'
import { initialAuthCallback, passwordRecovery, supabase } from '../lib/supabase'
import { readAuthCallback } from '../lib/auth-recovery'

export default function ResetPassword() {
  const [password, setPassword] = useState('')
  const [konfirmasi, setKonfirmasi] = useState('')
  const [loading, setLoading] = useState(false)
  const [notice, setNotice] = useState<{ message: string; error: boolean } | null>(null)
  const [valid, setValid] = useState(false)
  const [checking, setChecking] = useState(true)
  const [email, setEmail] = useState('')
  const [linkError, setLinkError] = useState<'expired' | 'invalid' | null>(null)
  const [resendAt, setResendAt] = useState(0)
  const [sukses, setSukses] = useState(false)

  useEffect(() => {
    let active = true
    let version = 0
    const callbackError = initialAuthCallback.error || readAuthCallback(window.location.href).error
    const verifyRecovery = async () => {
      const current = ++version
      // Wait for initialization and validate the session with Auth, including on page refresh.
      try {
        const { data, error } = await supabase.auth.getUser()
        if (!active || current !== version) return
        setLinkError(callbackError)
        setValid(!callbackError && !error && !!data.user && passwordRecovery.matches(data.user.id))
      } catch {
        if (!active || current !== version) return
        setValid(false)
        setLinkError(callbackError || 'invalid')
      } finally {
        if (active && current === version) setChecking(false)
      }
    }
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') {
        // SDK calls must run outside the auth event's lock.
        setTimeout(() => { if (active) void verifyRecovery() }, 0)
      } else if (event === 'SIGNED_OUT') {
        version++
        setValid(false)
        setChecking(false)
      }
    })
    void verifyRecovery()
    return () => { active = false; subscription.unsubscribe() }
  }, [])

  const resend = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (loading || Date.now() < resendAt) return
    setLoading(true)
    setNotice(null)
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: window.location.origin + '/reset-password',
      })
      if (error) {
        setNotice({ message: error.status === 429
          ? 'Terlalu banyak permintaan. Tunggu sebentar sebelum mencoba lagi.'
          : 'Tautan belum berhasil dikirim. Coba lagi sebentar.', error: true })
      } else {
        setResendAt(Date.now() + 60_000)
        setNotice({ message: 'Jika email terdaftar, tautan baru akan dikirim. Periksa kotak masuk atau spam. Gunakan tautan dari email terbaru dan minta ulang setelah satu menit bila perlu.', error: false })
      }
    } catch {
      setNotice({ message: 'Terjadi gangguan koneksi. Coba lagi.', error: true })
    } finally {
      setLoading(false)
    }
  }

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!valid || loading) return
    if (password !== konfirmasi) {
      setNotice({ message: 'Kedua kata sandi harus sama.', error: true })
      return
    }

    setLoading(true)
    setNotice(null)
    try {
      const { data, error: sessionError } = await supabase.auth.getUser()
      if (sessionError || !data.user || !passwordRecovery.matches(data.user.id)) {
        passwordRecovery.clear()
        setValid(false)
        setLinkError('invalid')
        return
      }
      const { error } = await supabase.auth.updateUser({ password })
      if (error) setNotice({ message: 'Kata sandi gagal diubah. Coba minta tautan baru.', error: true })
      else {
        passwordRecovery.clear()
        setSukses(true)
      }
    } catch {
      setNotice({ message: 'Terjadi gangguan koneksi. Coba lagi.', error: true })
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell title="Atur ulang kata sandi" description="Buat kata sandi baru untuk akun OSNGEO.">
      {checking ? (
        <div className="mt-5"><Notice>Memeriksa tautan reset…</Notice></div>
      ) : sukses ? (
        <div className="mt-5 space-y-4">
          <Notice>Kata sandi berhasil diubah.</Notice>
          <Link href="/dashboard" className="atlas-button atlas-button--primary w-full">Lanjut ke dashboard</Link>
        </div>
      ) : valid ? (
        <form className="atlas-auth-form" onSubmit={submit}>
          <label>
            Kata sandi baru
            <input type="password" className="atlas-field" autoComplete="new-password" minLength={6} required
              value={password} onChange={event => setPassword(event.target.value)} placeholder="Minimal 6 karakter" />
          </label>
          <label>
            Konfirmasi kata sandi
            <input type="password" className="atlas-field" autoComplete="new-password" minLength={6} required
              value={konfirmasi} onChange={event => setKonfirmasi(event.target.value)} />
          </label>
          {notice && <Notice error={notice.error}>{notice.message}</Notice>}
          <button type="submit" className="atlas-button atlas-button--primary" disabled={loading}>
            {loading ? 'Menyimpan…' : 'Simpan kata sandi'}
          </button>
        </form>
      ) : (
        <div className="mt-5 space-y-4">
          <Notice error={!!linkError}>{linkError === 'expired'
            ? 'Tautan reset sudah kedaluwarsa atau sudah digunakan. Minta tautan baru di bawah ini.'
            : linkError === 'invalid'
              ? 'Tautan reset tidak valid. Minta tautan baru di bawah ini.'
              : 'Masukkan email akunmu untuk mendapatkan tautan reset kata sandi.'}</Notice>
          <form className="atlas-auth-form" onSubmit={resend}>
            <label>
              Email akun
              <input className="atlas-field" type="email" autoComplete="email" autoCapitalize="none" spellCheck={false}
                required value={email} onChange={event => setEmail(event.target.value)} placeholder="nama@contoh.id" />
            </label>
            {notice && <Notice error={notice.error}>{notice.message}</Notice>}
            <button type="submit" className="atlas-button atlas-button--primary" disabled={loading}>
              {loading ? 'Mengirim…' : 'Kirim tautan reset baru'}
            </button>
          </form>
          <Link href="/login" className="atlas-link text-sm">Kembali ke masuk</Link>
        </div>
      )}
    </AuthShell>
  )
}

