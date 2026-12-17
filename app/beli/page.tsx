'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useEffect, useState, type FormEvent } from 'react'
import { Check, CreditCard, LogIn, MessageCircle, ShieldCheck } from 'lucide-react'
import { Notice, PageLoading, WorkspaceHeader } from '../components/atlas'
import { accessLabels, adminWhatsApp, rupiah, type MembershipPlan } from '../lib/membership'
import { paymentConfig, paymentMethodLabels, paymentRequest, safeCheckoutUrl, saveGuestToken, type PaymentConfig, type PaymentMethod, type PaymentOrder } from '../lib/payments'
import { provinces } from '../lib/provinces'
import { authHref } from '../lib/checkout'
import { supabase } from '../lib/supabase'
import styles from '../pembayaran/payment-methods.module.css'

const logos: Partial<Record<PaymentMethod, string>> = {
  qris: 'qris.png', bca_va: 'bca.png', bni_va: 'bni.png', bri_va: 'bri.png', mandiri_va: 'mandiri.png', permata_va: 'permata_bank.png', cimb_va: 'cimbniaga.png',
}
const hints: Partial<Record<PaymentMethod, string>> = {
  qris: 'Paling cepat. Scan dari GoPay, OVO, DANA, ShopeePay, atau m-banking',
  shopeepay: 'Langsung dari aplikasi ShopeePay', dana: 'Langsung dari aplikasi DANA',
}
const featureList = (fitur: unknown) => typeof fitur === 'string' ? fitur.split('\n').map(f => f.trim()).filter(Boolean)
  : Array.isArray(fitur) ? fitur.filter((f): f is string => typeof f === 'string') : []

export default function BuyPage() {
  const [loading, setLoading] = useState(true)
  const [plans, setPlans] = useState<MembershipPlan[]>([])
  const [plan, setPlan] = useState<MembershipPlan | null>(null)
  const [config, setConfig] = useState<PaymentConfig | null>(null)
  const [method, setMethod] = useState<PaymentMethod>('qris')
  const [form, setForm] = useState({ nama: '', email: '', nomor_hp: '', provinsi: '', sekolah: '', website: '' })
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const [registered, setRegistered] = useState(false)

  useEffect(() => {
    let active = true
    async function init() {
      try {
        const wanted = Number(new URLSearchParams(window.location.search).get('paket'))
        const { data: { session } } = await supabase.auth.getSession()
        // Already signed in: buy (or upgrade) from the account instead.
        if (session) {
          window.location.replace(Number.isSafeInteger(wanted) && wanted > 0 ? '/pembayaran?paket=' + wanted : '/dashboard?tab=paket')
          return
        }
        const [settings, all] = await Promise.all([
          paymentConfig(),
          supabase.from('paket_membership').select('*').eq('aktif', true).gt('harga', 0).order('harga'),
        ])
        if (!active) return
        const list = (all.data ?? []).filter(p => p.akses !== 'gratis') as MembershipPlan[]
        setConfig(settings)
        setMethod(settings.methods?.[0] ?? 'qris')
        setPlans(list)
        setPlan(list.find(p => p.id === wanted) ?? list.find(p => p.akses === 'premium' && p.jenis !== 'kelas') ?? list[0] ?? null)
      } catch {
        if (active) setNotice('Paket gagal dimuat. Muat ulang halaman.')
      } finally { if (active) setLoading(false) }
    }
    void init()
    return () => { active = false }
  }, [])

  function pick(next: MembershipPlan) {
    if (busy) return
    setPlan(next); setNotice(''); setRegistered(false)
    window.history.replaceState({}, '', '/beli?paket=' + next.id)
  }

  const set = (key: keyof typeof form) => (event: { target: { value: string } }) => setForm(f => ({ ...f, [key]: event.target.value }))

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!plan || busy) return
    setBusy(true); setNotice(''); setRegistered(false)
    try {
      const result = await paymentRequest<{ order: PaymentOrder; token: string; error?: string }>({
        action: 'guest_create', paket_id: plan.id, payment_method: method, ...form,
      })
      saveGuestToken(result.order.order_id, result.token)
      const checkout = safeCheckoutUrl(result.order.checkout_url, result.order.environment)
      window.location.href = checkout ?? '/beli/selesai?pesanan=' + encodeURIComponent(result.order.order_id)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Pembayaran belum dapat dibuat.'
      setRegistered(message.startsWith('Email ini sudah punya akun'))
      setNotice(message)
      setBusy(false)
    }
  }

  if (loading) return <PageLoading>Memuat paket…</PageLoading>
  const classPlan = plan?.jenis === 'kelas'
  const features = plan ? featureList(plan.fitur).filter(f => !/^berlaku/i.test(f)) : []
  const loginHref = plan ? authHref('login', '/pembayaran?paket=' + plan.id) : '/login'
  const personal = plans.filter(p => p.jenis !== 'kelas')
  const kelas = plans.filter(p => p.jenis === 'kelas')

  return (
    <>
      <WorkspaceHeader title="Beli paket">
        <Link className="atlas-button atlas-button--primary buy-login-btn" href={loginHref}><LogIn size={16} aria-hidden="true" />Masuk</Link>
      </WorkspaceHeader>
      <main className="atlas-container py-6 sm:py-12">
        <section className="atlas-card buy-card mx-auto max-w-xl" aria-labelledby="buy-title">
          <h1 id="buy-title" className="text-2xl font-bold text-forest-900">Beli paket, akun langsung jadi</h1>
          <p className="mt-2 text-sm leading-relaxed text-gray-600">
            Isi data, bayar, lalu email dan kata sandi akunmu langsung tampil di layar. Tidak perlu daftar dulu.
          </p>
          <p className="buy-login">Sudah punya akun? <Link href={loginHref} className="atlas-link font-semibold">Masuk di sini</Link> untuk upgrade dari akunmu. Mau coba dulu? <Link href="/register" className="atlas-link font-semibold">Daftar gratis</Link>.</p>

          {plans.length > 0 && <fieldset className="pay-plans" disabled={busy}>
            <legend>1. Pilih paket</legend>
            <div>{personal.map(p => (
              <button key={p.id} type="button" aria-pressed={p.id === plan?.id} data-access={p.akses} onClick={() => pick(p)}>
                <strong>{p.nama}</strong><span>{rupiah(p.harga)}</span>
                {p.akses === 'premium' && <em>Paling pas</em>}
              </button>
            ))}</div>
            {kelas.map(p => (
              <button key={p.id} type="button" className="buy-class-plan" aria-pressed={p.id === plan?.id} onClick={() => pick(p)}>
                <strong>{p.nama}</strong><span>{rupiah(p.harga)} · untuk guru, {p.kuota_siswa ?? 10} akun siswa</span>
              </button>
            ))}
          </fieldset>}

          {plan && features.length > 0 && <div className="pay-features">
            <p>{accessLabels[plan.akses]} · {plan.durasi_hari === 365 ? '1 tahun' : `${plan.durasi_hari} hari`}{plan.deskripsi ? <> · <span>{plan.deskripsi}</span></> : null}</p>
            <ul>{features.map(f => <li key={f}><Check size={16} aria-hidden="true" />{f}</li>)}</ul>
          </div>}

          {plan && <form className="atlas-auth-form" onSubmit={submit}>
            <p className="buy-step">2. Data akun</p>
            <label>
              Nama lengkap{classPlan ? ' guru' : ''}
              <input className="atlas-field" name="name" autoComplete="name" required minLength={2} maxLength={100}
                placeholder="Nama lengkap" value={form.nama} onChange={set('nama')} disabled={busy} />
            </label>
            <label>
              Email
              <input className="atlas-field" type="email" name="email" autoComplete="email" inputMode="email" required maxLength={254}
                placeholder="nama@gmail.com" value={form.email} onChange={set('email')} disabled={busy} />
              <small className="buy-help">Dipakai untuk masuk. Pastikan benar dan aktif.</small>
            </label>
            <label>
              Nomor WhatsApp
              <input className="atlas-field" type="tel" name="tel" autoComplete="tel" inputMode="tel" required
                placeholder="0812 3456 7890" value={form.nomor_hp} onChange={set('nomor_hp')} disabled={busy} />
            </label>
            <label>
              Provinsi asal{classPlan ? ' sekolah' : ''}
              <select className="atlas-field" name="provinsi" autoComplete="address-level1" required
                value={form.provinsi} onChange={set('provinsi')} disabled={busy}>
                <option value="" disabled>Pilih provinsi</option>
                {provinces.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </label>
            <label>
              {classPlan ? 'Nama sekolah / lembaga' : 'Asal sekolah (opsional)'}
              <input className="atlas-field" name="organization" autoComplete="organization" required={classPlan} maxLength={120}
                placeholder="SMA Negeri 1 …" value={form.sekolah} onChange={set('sekolah')} disabled={busy} />
            </label>
            {/* Honeypot for bots; hidden from people and screen readers. */}
            <div className="buy-hp" aria-hidden="true">
              <label>Website<input tabIndex={-1} autoComplete="off" value={form.website} onChange={set('website')} /></label>
            </div>

            {classPlan && <Notice>Setelah lunas, akun ini menjadi akun guru dan {plan.kuota_siswa ?? 10} akun siswa dibuat otomatis. Kartu login siswa bisa dicetak dari dashboard guru.</Notice>}

            {config?.available ? <>
              <fieldset className={styles.methods} disabled={busy}>
                <legend className={styles.legend}>3. Metode pembayaran</legend>
                <div className={styles.list}>
                  {(config.methods ?? []).map(value => <label key={value} className={styles.option} data-selected={method === value}>
                    <input type="radio" name="payment-method" value={value} checked={method === value}
                      onChange={() => setMethod(value)} className={styles.radio} />
                    <span className={styles.label}>{paymentMethodLabels[value]}<small className={styles.hint}>{hints[value] ?? (value.endsWith('_va') ? 'Transfer dari m-banking, internet banking, atau ATM' : '')}</small></span>
                    <span className={styles.brand} aria-hidden="true">
                      {logos[value] ? <Image src={'/payments/' + logos[value]} width={96} height={32} alt="" className={styles.logo} /> : paymentMethodLabels[value]}
                    </span>
                  </label>)}
                </div>
              </fieldset>
              {notice && <Notice error>{notice}{registered && <> <Link href={loginHref} className="font-semibold underline">Masuk sekarang</Link></>}</Notice>}
              <button type="submit" disabled={busy} className="atlas-button atlas-button--primary buy-submit">
                <CreditCard size={18} aria-hidden="true" />{busy ? 'Menyiapkan pembayaran…' : `Bayar ${rupiah(plan.harga)}`}
              </button>
              <ul className="pay-trust">
                <li><ShieldCheck size={15} aria-hidden="true" />Pembayaran diproses oleh Midtrans</li>
                <li><Check size={15} aria-hidden="true" />Akun dan kata sandi tampil otomatis setelah lunas</li>
                <li><Check size={15} aria-hidden="true" />Sekali bayar, tidak diperpanjang otomatis</li>
              </ul>
            </> : <>
              {notice && <Notice error>{notice}</Notice>}
              <Notice>Pembayaran online sedang disiapkan. Hubungi admin lewat WhatsApp untuk membeli paket.</Notice>
            </>}
          </form>}
          <a className="pay-help" href={`${adminWhatsApp}?text=${encodeURIComponent('Halo, saya mau tanya soal paket ' + (plan?.nama ?? '') + ' OSNGEO.id')}`} target="_blank" rel="noreferrer">
            <MessageCircle size={16} aria-hidden="true" /> Ada pertanyaan? Chat admin di WhatsApp
          </a>
        </section>
      </main>
    </>
  )
}
