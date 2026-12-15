'use client'

import Link from 'next/link'
import { useCallback, useEffect, useRef, useState } from 'react'
import { CheckCircle2, Copy, LogIn, MessageCircle, RefreshCw } from 'lucide-react'
import { Notice, PageLoading, WorkspaceHeader } from '../../components/atlas'
import { accessLabels, adminWhatsApp, rupiah } from '../../lib/membership'
import { loadGuestToken, paymentDate, paymentMethodLabels, paymentRequest, paymentStatusLabels, safeCheckoutUrl, saveGuestToken, type GuestAccount, type PaymentOrder } from '../../lib/payments'
import { supabase } from '../../lib/supabase'

type Result = { order: PaymentOrder; akun: GuestAccount }

export default function BuyFinishedPage() {
  const [loading, setLoading] = useState(true)
  const [result, setResult] = useState<Result | null>(null)
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const [copied, setCopied] = useState('')
  const [signingIn, setSigningIn] = useState(false)
  const ref = useRef<{ orderId: string; token: string } | null>(null)
  const polling = useRef(false)

  const check = useCallback(async (manual = false) => {
    if (!ref.current || polling.current) return
    polling.current = true
    if (manual) { setBusy(true); setNotice('') }
    try {
      const next = await paymentRequest<Result>({ action: 'guest_status', order_id: ref.current.orderId, token: ref.current.token })
      setResult(next)
      if (manual && ['created', 'pending'].includes(next.order.status)) {
        setNotice('Pembayaran belum terkonfirmasi. Jika sudah membayar, tunggu sebentar lalu cek lagi.')
      }
    } catch (error) {
      if (manual || !result) setNotice(error instanceof Error ? error.message : 'Status belum dapat diperiksa.')
    } finally { polling.current = false; if (manual) setBusy(false) }
  }, [result])

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const orderId = params.get('pesanan') ?? params.get('order_id') ?? ''
    const fromUrl = params.get('t')
    if (orderId && fromUrl) saveGuestToken(orderId, fromUrl)
    const token = fromUrl ?? (orderId ? loadGuestToken(orderId) : null)
    // Keep the secret token out of the address bar (screenshots, shared links).
    if (orderId) window.history.replaceState({}, '', '/beli/selesai?pesanan=' + encodeURIComponent(orderId))
    if (!orderId || !token) {
      queueMicrotask(() => {
        setNotice('Pesanan tidak ditemukan di perangkat ini. Buka halaman ini dari HP/browser yang dipakai saat membeli, atau hubungi admin.')
        setLoading(false)
      })
      return
    }
    ref.current = { orderId, token }
    queueMicrotask(() => { void check().finally(() => setLoading(false)) })
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const order = result?.order
  const pending = !!order && ['created', 'pending'].includes(order.status)
  const waitingAccount = !!order && order.status === 'paid' && !result?.akun.siap
  useEffect(() => {
    if (!pending && !waitingAccount) return
    const interval = window.setInterval(() => { if (document.visibilityState === 'visible') void check() }, pending ? 6000 : 3000)
    const focus = () => { void check() }
    window.addEventListener('focus', focus)
    return () => { window.clearInterval(interval); window.removeEventListener('focus', focus) }
  }, [pending, waitingAccount, check])

  async function copy(value: string, label: string) {
    try { await navigator.clipboard.writeText(value); setCopied(label + ' disalin') }
    catch { setCopied('Salin manual dari layar') }
    window.setTimeout(() => setCopied(''), 2500)
  }

  async function signIn(email: string, password: string, kelas: boolean) {
    setSigningIn(true); setNotice('')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) { setNotice('Gagal masuk otomatis. Gunakan tombol Masuk dengan email dan kata sandi di atas.'); setSigningIn(false); return }
    window.location.href = kelas ? '/dashboard?tab=kelas' : '/dashboard'
  }

  if (loading) return <PageLoading>Memeriksa pembayaran…</PageLoading>
  const akun = result?.akun
  const kelas = !!order && (!!order.kelas_id || order.nama_paket.startsWith('Paket Kelas'))
  const received = !!order && (order.status === 'paid' || (order.status === 'review' && !!order.paid_at))
  const checkoutUrl = order ? safeCheckoutUrl(order.checkout_url, order.environment) : null
  const loginHref = '/login' + (akun ? '?email=' + encodeURIComponent(akun.email) : '')
  const help = `${adminWhatsApp}?text=${encodeURIComponent('Halo, saya butuh bantuan pembelian OSNGEO.id pesanan ' + (order?.order_id ?? ''))}`

  return (
    <>
      <WorkspaceHeader title="Pembelian">
        <Link className="atlas-link text-sm font-semibold" href="/login">Masuk</Link>
      </WorkspaceHeader>
      <main className="atlas-container py-6 sm:py-12">
        <section className="atlas-card buy-card mx-auto max-w-xl" aria-labelledby="done-title">
          {order && <span className="access-badge mb-3" data-access={order.akses}>{accessLabels[order.akses]}</span>}
          <h1 id="done-title" className="text-2xl font-bold text-forest-900">
            {received ? (akun?.siap ? 'Pembayaran berhasil 🎉' : 'Pembayaran diterima') : order ? paymentStatusLabels[order.status] : 'Pembelian'}
          </h1>

          {order && <div className="my-4 space-y-1.5 border-y border-gray-200 py-4 text-sm">
            <div className="flex justify-between gap-4"><span>Paket</span><strong className="text-right">{order.nama_paket}</strong></div>
            <div className="flex justify-between gap-4"><span>Total</span><strong>{rupiah(order.nominal)}</strong></div>
            <div className="flex justify-between gap-4"><span>Metode</span><strong>{paymentMethodLabels[order.payment_method]}</strong></div>
            {order.membership_ends_at && <div className="flex justify-between gap-4"><span>Aktif sampai</span><strong className="text-right">{paymentDate(order.membership_ends_at)}</strong></div>}
          </div>}

          {received && akun?.siap && akun.password && <div className="buy-credentials" aria-live="polite">
            <p className="font-semibold text-forest-900">Akun OSNGEO.id kamu sudah jadi</p>
            <p className="text-sm text-gray-600">Simpan atau screenshot info ini sekarang.</p>
            <dl>
              <div><dt>Email</dt><dd>{akun.email}</dd>
                <button type="button" onClick={() => void copy(akun.email, 'Email')} aria-label="Salin email"><Copy size={16} aria-hidden="true" />Salin</button></div>
              <div><dt>Kata sandi</dt><dd className="buy-password">{akun.password}</dd>
                <button type="button" onClick={() => void copy(akun.password!, 'Kata sandi')} aria-label="Salin kata sandi"><Copy size={16} aria-hidden="true" />Salin</button></div>
            </dl>
            <p role="status" className="min-h-5 text-sm font-semibold text-forest-700">{copied}</p>
            <button type="button" className="atlas-button atlas-button--primary w-full" disabled={signingIn}
              onClick={() => void signIn(akun.email, akun.password!, kelas)}>
              <LogIn size={18} aria-hidden="true" />{signingIn ? 'Masuk…' : kelas ? 'Masuk ke dashboard guru' : 'Masuk dan mulai belajar'}
            </button>
            <p className="text-xs leading-relaxed text-gray-500">Kata sandi ini tampil di halaman ini selama 7 hari. Ganti kapan saja lewat “Lupa kata sandi” di halaman Masuk.</p>
          </div>}

          {received && akun?.siap && !akun.password && <div className="my-4 space-y-3 text-sm leading-relaxed">
            <CheckCircle2 className="text-forest-600" size={32} aria-hidden="true" />
            <p>{akun.akun_baru === false
              ? <>Paket sudah ditambahkan ke akun <strong>{akun.email}</strong> yang sudah ada. Masuk dengan kata sandi akun itu.</>
              : <>Akunmu: <strong>{akun.email}</strong>. Masuk dengan kata sandi yang sudah kamu simpan, atau pakai “Lupa kata sandi”.</>}</p>
            <Link className="atlas-button atlas-button--primary w-full" href={loginHref}><LogIn size={18} aria-hidden="true" />Masuk</Link>
          </div>}

          {received && !akun?.siap && <div className="my-4 space-y-3 text-sm">
            <p>Akun sedang dibuat. Halaman ini diperbarui otomatis.</p>
            <button className="atlas-button w-full" type="button" disabled={busy} onClick={() => void check(true)}><RefreshCw size={16} aria-hidden="true" />Cek lagi</button>
          </div>}

          {order?.review_reason && <div className="my-4"><Notice>{order.review_reason}</Notice></div>}

          {pending && order && <div className="my-4 space-y-3">
            <p className="text-sm leading-relaxed text-gray-600">Belum ada konfirmasi pembayaran untuk <strong>{akun?.email}</strong>. Status diperiksa otomatis; akun langsung tampil di sini setelah lunas.</p>
            {checkoutUrl && <a href={checkoutUrl} className="atlas-button atlas-button--primary w-full">Lanjutkan pembayaran</a>}
            <button className="atlas-button w-full" type="button" disabled={busy} onClick={() => void check(true)}>
              <RefreshCw size={16} aria-hidden="true" />{busy ? 'Memeriksa…' : 'Saya sudah bayar, cek status'}</button>
            <p className="text-xs text-gray-500">Batas bayar: {paymentDate(order.expires_at)}</p>
          </div>}

          {order && ['expired', 'failed'].includes(order.status) && <div className="my-4 space-y-3 text-sm leading-relaxed text-gray-600">
            <p>Belum ada uang yang terpotong untuk pesanan ini. Silakan buat pesanan baru.</p>
            <Link className="atlas-button atlas-button--primary w-full" href={order.paket_id ? `/beli?paket=${order.paket_id}` : '/beli'}>Beli lagi</Link>
          </div>}

          {notice && <div className="my-4"><Notice error>{notice}</Notice></div>}
          {order && <p className="break-all text-xs text-gray-400">Nomor pesanan: {order.order_id}</p>}
          <a className="pay-help" href={help} target="_blank" rel="noreferrer"><MessageCircle size={16} aria-hidden="true" /> Ada kendala? Chat admin di WhatsApp</a>
        </section>
      </main>
    </>
  )
}
