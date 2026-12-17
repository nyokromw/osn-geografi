import Link from 'next/link'
import Image from 'next/image'
import { ArrowRight, BarChart3, BookOpen, Check, ChevronDown, Clock3, FileQuestion, GraduationCap, Layers, LogIn, MessageCircle, PlayCircle, Quote, ShieldCheck, Sparkles, Target } from 'lucide-react'
import { Brand } from './components/atlas'
import { LandingVideoCarousel } from './components/landing-video-carousel'
import { LandingStickyCta } from './components/landing-sticky-cta'
import { landingThumbnail, type LandingVideo } from './lib/landing-videos'
import { parseVideoSource } from './lib/video-source'
import { accessLabels, adminWhatsApp, membershipFeatures, rupiah, type MembershipPlan } from './lib/membership'
import { packageEntryHref } from './lib/checkout'
import { featuredTestimonial, initials, testimonials } from './lib/testimonials'
import { supabase } from './lib/supabase'
import './sales.css'

// Rendered on the server and refreshed at most every 5 minutes, so the first paint already has prices and videos.
export const revalidate = 300

const nav = [['Masalah', '#masalah'], ['Video', '#video'], ['Harga', '#paket'], ['Testimoni', '#testimoni'], ['Fasilitas', '#fasilitas'], ['FAQ', '#faq']]
const numberFormat = new Intl.NumberFormat('id-ID')
type Stats = { siswa: number; tryout_selesai: number; jawaban: number; soal: number }
type Topic = { id: number; nama: string; urutan: number }
type Materi = { topik_id: number; urutan: number; nama: string; frekuensi: string | null }
const frequency: Record<string, string> = { sangat_sering: 'Sangat sering', sering: 'Sering', kadang: 'Kadang', pendukung: 'Pendukung' }
const storage = 'https://lhzlcaxlemlmjhfmichz.supabase.co/storage/v1/object/public/soal-images/pendalaman/v3'
const simulations = [['banjir', 'Banjir'], ['longsor', 'Longsor'], ['gempa', 'Gempa bumi'], ['tsunami', 'Tsunami'], ['gunung-api', 'Gunung api'], ['lempeng', 'Lempeng tektonik']]

export default async function Home() {
  const [plans, featured, catalog, subjects, packages, statistics] = await Promise.all([
    supabase.from('paket_membership').select('id, nama, harga, durasi_hari, deskripsi, fitur, akses, aktif, jenis, kuota_siswa').eq('aktif', true).gt('harga', 0).order('harga'),
    supabase.from('video_beranda').select('posisi, judul, youtube_id, thumbnail_url').order('posisi'),
    supabase.from('topik_materi').select('id, nama, urutan').order('urutan'),
    supabase.from('materi_pendalaman').select('topik_id, urutan, nama, frekuensi').order('urutan'),
    supabase.from('paket_to').select('jenis').eq('status', 'aktif'),
    supabase.rpc('statistik_beranda'),
  ])
  const memberships = ((plans.data ?? []) as MembershipPlan[]).filter(plan => plan.akses !== 'gratis')
  const personal = memberships.filter(plan => plan.jenis !== 'kelas')
  const classPlan = memberships.find(plan => plan.jenis === 'kelas')
  const cheapest = personal[0]
  const videos = (featured.data ?? []) as LandingVideo[]
  const firstSource = videos[0] ? parseVideoSource(videos[0].youtube_id) : null
  const videoCover = videos[0] && firstSource ? landingThumbnail(videos[0], firstSource) : null
  const topics = (catalog.data ?? []) as Topic[]
  const materi = (subjects.data ?? []) as Materi[]
  const tryouts = (packages.data ?? []) as { jenis: string }[]
  const stats = (statistics.data ?? null) as Stats | null
  const osnk = tryouts.filter(t => t.jenis === 'OSNK').length
  const osnp = tryouts.filter(t => t.jenis === 'OSNP').length
  const soal = stats?.soal ? numberFormat.format(stats.soal) : 'Ribuan'
  const buyFirst = cheapest ? `Pilih paket · mulai ${rupiah(cheapest.harga)}` : 'Pilih paket'

  const problems = [
    { icon: 'kompas', title: 'Bingung mulai dari mana', answer: `${materi.length || 158} sub bab diberi tanda seberapa sering keluar di OSN, jadi jelas mana yang didahulukan.` },
    { icon: 'peta', title: 'Hafalan saja tidak cukup', answer: 'Latihan membaca peta, grafik, dan foto asli, dengan pembahasan langkah demi langkah.' },
    { icon: 'mandiri', title: 'Pembina di sekolah terbatas', answer: 'Video, modul, dan pembahasan per bab untuk belajar mandiri dari HP.' },
    { icon: 'waktu', title: 'Kaget dengan waktu dan skor', answer: `${osnk + osnp || 39} tryout dengan timer dan skor +4 / −1 / 0 seperti ujian sungguhan.` },
  ]

  const faq: [string, string][] = [
    ['Bisa coba gratis dulu?', 'Bisa. Daftar gratis dengan nama, email, provinsi, dan nomor HP. Akun gratis langsung bisa mengerjakan 1 tryout, 1 paket pendalaman, dan menonton 10 video pilihan. Kalau cocok, upgrade dari dashboard tanpa membuat akun baru.'],
    ['Bagaimana cara beli dan dapat akun?', 'Pilih paket, isi nama, email, dan nomor WhatsApp, lalu bayar. Begitu pembayaran terverifikasi, akun otomatis dibuat dan email serta kata sandimu langsung tampil di layar. Tidak perlu daftar dulu.'],
    ['Saya sudah punya akun OSNGEO.id. Bagaimana upgrade?', 'Tekan tombol Masuk, lalu pilih paket dari dashboard. Paket langsung ditambahkan ke akunmu, jadi riwayat latihanmu tetap utuh.'],
    ['Bayarnya pakai apa?', 'Lewat Midtrans: QRIS (bisa dari GoPay, OVO, DANA, ShopeePay, atau m-banking) dan Virtual Account bank. Metode yang aktif ditampilkan saat checkout.'],
    ['Apakah langganan diperpanjang otomatis?', 'Tidak. Sekali bayar untuk 1 tahun, tanpa tagihan otomatis.'],
    ['Bisa dikerjakan dari HP?', 'Bisa. Semua tryout, pendalaman, video, modul, dan simulasi dirancang untuk HP. Tryout bisa disimpan lalu dilanjutkan nanti.'],
    ['Apa beda Pemula, Premium, dan Platinum?', 'Pemula membuka 1 paket pendalaman dan video konsep dasar di setiap bab, plus sebagian tryout. Premium membuka semua 158 materi (minimal 3 soal per materi), lebih banyak tryout, dan video untuk sub bab yang sering keluar di OSN. Platinum membuka semuanya: semua soal pendalaman, semua tryout, 13 modul, dan semua video pembelajaran.'],
    ['Untuk guru atau sekolah?', 'Pilih Paket Kelas. Setelah lunas, akun guru dan akun siswa dibuat otomatis. Kartu login siswa bisa dicetak dari dashboard guru, dan nilai tiap siswa bisa dipantau.'],
  ]

  return (
    <>
      <header className="atlas-topbar">
        <div className="atlas-container atlas-topbar-inner">
          <Brand />
          <nav aria-label="Navigasi utama" className="hidden items-center gap-5 text-sm font-medium text-gray-600 lg:flex">
            {nav.map(([name, href]) => <a key={href} className="hover:text-forest-700 hover:underline hover:underline-offset-4" href={href}>{name}</a>)}
          </nav>
          <div className="atlas-top-actions">
            <Link href="/login" className="atlas-button sales-login"><LogIn size={17} aria-hidden="true" />Masuk</Link>
            <a href="#paket" className="atlas-button atlas-button--primary sales-buy-top">Beli paket</a>
          </div>
        </div>
      </header>

      <main className="landing-home sales">
        <section id="beranda-hero" className="sales-hero">
          <div className="atlas-container sales-hero-grid">
          <div className="sales-hero-inner">
            <span className="sales-kicker"><Sparkles size={14} aria-hidden="true" /> Persiapan OSN Geografi SMA</span>
            <h1>Lolos OSN Geografi butuh latihan analisis, <span>bukan sekadar hafalan.</span></h1>
            <p>{soal} soal berpembahasan, {osnk + osnp || 'puluhan'} paket tryout OSN-K &amp; OSN-P, ratusan video pembelajaran, 13 modul, dan simulasi interaktif. Semuanya dalam satu akun, bisa dari HP.</p>
            <div className="sales-hero-cta">
              <a href="#paket" className="atlas-button atlas-button--primary sales-cta-main">{buyFirst} <ArrowRight size={18} aria-hidden="true" /></a>
              <Link href="/register" className="atlas-button sales-cta-login"><Sparkles size={18} aria-hidden="true" /> Coba gratis dulu</Link>
            </div>
            <p className="sales-hero-note"><ShieldCheck size={15} aria-hidden="true" /><span>Daftar gratis tanpa kartu atau pembayaran. Sudah punya akun? <Link href="/login" className="atlas-link font-semibold">Masuk</Link></span></p>
            {stats && <dl className="sales-proof" aria-label="OSNGEO.id dalam angka">
              <div><dd>{numberFormat.format(stats.siswa)}</dd><dt>siswa terdaftar</dt></div>
              <div><dd>{numberFormat.format(stats.tryout_selesai)}</dd><dt>tryout dikerjakan</dt></div>
              <div><dd>{numberFormat.format(stats.jawaban)}</dd><dt>soal dijawab</dt></div>
            </dl>}
          </div>
          <div className="sales-hero-visual">
            <div className="sales-hero-photo">
              <Image src="/landing/hero-siswa.webp" alt="Dua siswa SMA belajar geografi dengan HP, atlas, dan globe" fill priority
                sizes="(min-width: 64rem) 40vw, 100vw" />
            </div>
            <div className="sales-hero-card" aria-hidden="true">
              <div className="sales-exam-top"><span>Soal 7 · Iklim</span><b><Clock3 size={13} /> 74:12</b></div>
              <div className="sales-hero-map">
                <Image src={`${storage}/bab01/b01_enso_x.png`} alt="" fill sizes="16rem" unoptimized />
              </div>
              <ol><li data-on>B. El Niño kuat</li></ol>
            </div>
            <span className="sales-hero-chip" data-pos="b" aria-hidden="true"><Target size={14} /> Skor +4 / −1 / 0</span>
          </div>
          </div>
        </section>

        <section id="masalah" className="atlas-container sales-section">
          <span className="dash-eyebrow">Kenapa persiapan OSN Geografi terasa berat?</span>
          <h2 className="atlas-subtitle">Masalah yang sering dialami, dan jawabannya</h2>
          <div className="sales-problems">
            {problems.map(({ icon, title, answer }) => (
              <article key={title} className="sales-problem">
                <Image src={`/landing/ikon-${icon}.webp`} width={56} height={56} alt="" className="sales-problem-img" />
                <div><h3>{title}</h3>
                  <p><Check size={15} aria-hidden="true" />{answer}</p></div>
              </article>
            ))}
          </div>
          <p className="sales-source">Cakupan materi mengacu pada panduan OSN SMA dari Puspresnas.</p>
        </section>

        <section id="video" className="sales-band">
          <div className="atlas-container sales-video">
            <div>
              <span className="dash-eyebrow">Contoh video pembelajaran</span>
              <h2 className="atlas-subtitle">Lihat dulu cara kami menjelaskan</h2>
              <p className="mt-3 text-sm leading-relaxed text-gray-600 sm:text-base">Ratusan video pembelajaran disusun berurutan per bab, dari konsep dasar sampai siap mengerjakan soal OSN. Ini beberapa contohnya.</p>
              <a href="#paket" className="atlas-button atlas-button--primary mt-5 hidden lg:inline-flex">{buyFirst} <ArrowRight size={17} aria-hidden="true" /></a>
            </div>
            {videos.length ? <LandingVideoCarousel videos={videos} /> : null}
          </div>
        </section>

        <section id="paket" className="atlas-container sales-section">
          <span className="dash-eyebrow">Pilih paket</span>
          <h2 className="atlas-subtitle">Sekali bayar, berlaku 1 tahun</h2>
          <p className="mt-2 text-sm text-gray-600">Tanpa tagihan otomatis. Akun langsung jadi setelah pembayaran.</p>
          <div className="sales-free">
            <div><strong>Belum yakin? Coba gratis dulu.</strong>
              <p>Daftar tanpa bayar dan langsung dapat 1 tryout, 1 paket pendalaman, dan 10 video pembelajaran pilihan. Upgrade kapan saja, riwayat latihan tetap tersimpan.</p></div>
            <Link href="/register" className="atlas-button"><Sparkles size={17} aria-hidden="true" /> Daftar gratis</Link>
          </div>
          <div className="sales-plans">
            {personal.map(plan => {
              const best = plan.akses === 'premium'
              return (
                <article key={plan.id} className="sales-plan" data-access={plan.akses} data-best={best || undefined}>
                  {best && <span className="sales-plan-flag">Paling pas untuk OSN-K</span>}
                  <span className="access-badge self-start" data-access={plan.akses}>{accessLabels[plan.akses]}</span>
                  <p className="sales-price">{rupiah(plan.harga)}<small>/ tahun</small></p>
                  <p className="sales-month">±{rupiah(Math.ceil(plan.harga / 12 / 100) * 100)} per bulan</p>
                  {plan.deskripsi && <p className="sales-plan-lead">{plan.deskripsi}</p>}
                  <ul>{membershipFeatures(plan.fitur).filter(f => !/^berlaku/i.test(f)).map(f => <li key={f}><Check size={16} aria-hidden="true" />{f}</li>)}</ul>
                  <Link href={packageEntryHref(plan.id, true)} className={`atlas-button w-full ${best || plan.akses === 'platinum' ? 'atlas-button--primary' : ''} sales-plan-cta`}>
                    Beli {plan.nama} <ArrowRight size={17} aria-hidden="true" />
                  </Link>
                </article>
              )
            })}
          </div>
          {classPlan && <article id="kelas" className="sales-class">
            <div className="sales-class-img"><Image src="/landing/paket-kelas.webp" alt="Ilustrasi guru menjelaskan peta Indonesia kepada siswa" fill sizes="(min-width: 48rem) 18rem, 100vw" /></div>
            <div>
              <span className="dash-eyebrow"><GraduationCap size={14} aria-hidden="true" className="mr-1 inline" />Untuk guru, sekolah &amp; bimbel</span>
              <h3>{classPlan.nama}: {rupiah(classPlan.harga)}</h3>
              <p>1 akun guru + {classPlan.kuota_siswa ?? 10} akun siswa dengan akses {accessLabels[classPlan.akses]}, dibuat otomatis setelah lunas. Cetak kartu login siswa dan pantau nilai tiap siswa dari dashboard guru.</p>
            </div>
            <Link href={packageEntryHref(classPlan.id, true)} className="atlas-button atlas-button--primary">Beli Paket Kelas <ArrowRight size={17} aria-hidden="true" /></Link>
          </article>}
          <div className="sales-pay">
            <span>Bayar dengan</span>
            {['qris', 'bni', 'bri', 'mandiri', 'permata_bank', 'cimbniaga'].map(logo => <Image key={logo} src={`/payments/${logo}.png`} width={72} height={24} alt={logo.replace('_bank', '').toUpperCase()} />)}
          </div>
          <p className="sales-member">Sudah punya akun? <Link href="/login" className="atlas-link font-semibold">Masuk</Link>, lalu upgrade dari dashboard. Riwayat latihanmu tetap tersimpan.</p>
        </section>

        <section id="testimoni" className="sales-band">
          <div className="atlas-container">
            <span className="dash-eyebrow">Kata mereka</span>
            <h2 className="atlas-subtitle">Cerita peserta yang berlatih di OSNGEO.id</h2>
            <figure className="sales-featured">
              <Quote size={28} aria-hidden="true" />
              <blockquote>{featuredTestimonial.isi}</blockquote>
              <figcaption><span className="sales-avatar">{initials(featuredTestimonial.nama)}</span>
                <span><strong>{featuredTestimonial.nama}</strong>{featuredTestimonial.asal}</span>
                {featuredTestimonial.lolos && <em>{featuredTestimonial.lolos}</em>}</figcaption>
            </figure>
            <div className="sales-testimonials" role="list" aria-label="Testimoni lain (geser)">
              {testimonials.map(t => (
                <figure key={t.nama} role="listitem" className="sales-testimonial">
                  <blockquote>“{t.isi}”</blockquote>
                  <figcaption><span className="sales-avatar">{initials(t.nama)}</span>
                    <span><strong>{t.nama}</strong>{t.asal}</span>
                    {t.lolos && <em>{t.lolos}</em>}</figcaption>
                </figure>
              ))}
            </div>
            <p className="sales-swipe">Geser untuk melihat testimoni lain →</p>
            <div className="sales-band-cta">
              <a href="#paket" className="atlas-button atlas-button--primary sales-cta-main">Saya mau mulai juga <ArrowRight size={18} aria-hidden="true" /></a>
            </div>
          </div>
        </section>

        <section id="fasilitas" className="atlas-container sales-section">
          <span className="dash-eyebrow">Fasilitas</span>
          <h2 className="atlas-subtitle">Semua yang kamu dapat dalam satu akun</h2>
          <div className="sales-features">
            <article className="sales-feature">
              <div className="sales-shot sales-shot--dash" aria-hidden="true">
                <span className="sales-shot-label">Ilustrasi tampilan</span>
                <div className="sales-dash-kpi"><b>72%</b><small>akurasi</small></div><div className="sales-dash-kpi"><b>14</b><small>tryout</small></div><div className="sales-dash-kpi"><b>860</b><small>soal dijawab</small></div>
                <div className="sales-dash-bars">{[64, 82, 45, 71, 90, 38].map((v, i) => <span key={i} style={{ height: v + '%' }} />)}</div>
                <p>Topik terlemah: <b>Perpetaan</b></p>
              </div>
              <div><h3><BarChart3 size={19} aria-hidden="true" />Dashboard kemajuan belajar</h3>
                <p>Grafik nilai, akurasi per bab, topik terlemah, dan saran latihan berikutnya. Kamu tahu persis bagian mana yang perlu diulang.</p></div>
            </article>
            <article className="sales-feature">
              <div className="sales-shot sales-shot--exam" aria-hidden="true">
                <span className="sales-shot-label">Ilustrasi tampilan</span>
                <div className="sales-exam-top"><span>Soal 23 / 100</span><b><Clock3 size={13} /> 74:12</b></div>
                <p>Berdasarkan peta isohyet, wilayah yang paling berpotensi banjir adalah…</p>
                <ol><li>A. Lereng utara</li><li data-on>B. Dataran aluvial</li><li>C. Punggungan</li></ol>
              </div>
              <div><h3><Target size={19} aria-hidden="true" />{osnk + osnp || 'Puluhan'} paket Try Out OSN-K &amp; OSN-P</h3>
                <p>{osnk ? `${osnk} paket OSN-K dan ${osnp} paket OSN-P, ` : ''}lengkap dengan timer dan skor +4 / −1 / 0. Soal disusun mengacu pada cakupan materi OSN dari Puspresnas, termasuk paket Prediksi.</p></div>
            </article>
            <article className="sales-feature">
              <div className="sales-shot sales-shot--img">
                <Image src={`${storage}/bab01/b01_enso_x.png`} alt="Contoh gambar soal pendalaman: peta suhu muka laut saat ENSO" fill sizes="(max-width: 768px) 100vw, 33vw" unoptimized />
              </div>
              <div><h3><FileQuestion size={19} aria-hidden="true" />Latihan pendalaman materi</h3>
                <p>Lebih dari 1.500 soal yang dikelompokkan per sub bab, dengan peta, grafik, dan foto asli. Cek jawaban langsung, baca pembahasannya, lalu ulangi soal yang salah.</p></div>
            </article>
            <article className="sales-feature sales-feature--wide">
              <div><h3><Layers size={19} aria-hidden="true" />13 bab, {materi.length || 158} sub bab, lengkap dengan frekuensi kemunculan</h3>
                <p>Setiap sub bab diberi tanda seberapa sering muncul di soal OSN, jadi kamu tahu bagian mana yang harus dikuasai lebih dulu. Ketuk sebuah bab untuk melihat isinya.</p></div>
              <div className="sales-bab">
                {topics.map(topic => {
                  const list = materi.filter(m => m.topik_id === topic.id)
                  const hot = list.filter(m => m.frekuensi === 'sangat_sering' || m.frekuensi === 'sering').length
                  return (
                    <details key={topic.id}>
                      <summary><span className="sales-bab-no">{topic.urutan}</span><span className="sales-bab-name">{topic.nama}</span>
                        <span className="sales-bab-meta">{list.length} sub bab · {hot} sering</span><ChevronDown size={16} aria-hidden="true" /></summary>
                      <ul>{list.map(m => <li key={m.nama}><span>{m.nama}</span>{m.frekuensi && <em data-f={m.frekuensi}>{frequency[m.frekuensi] ?? m.frekuensi}</em>}</li>)}</ul>
                    </details>
                  )
                })}
              </div>
            </article>
            <article className="sales-feature">
              <a href="#video" className="sales-shot sales-shot--img sales-shot--video" aria-label="Lihat contoh video">
                {videoCover && <Image src={videoCover} alt="" fill sizes="(max-width: 768px) 100vw, 33vw" unoptimized />}
                <PlayCircle size={44} aria-hidden="true" />
              </a>
              <div><h3><PlayCircle size={19} aria-hidden="true" />Ratusan video pembelajaran</h3>
                <p>Video tersusun per bab dan terhubung ke sub bab yang sedang kamu pelajari. Video yang terbuka menyesuaikan paket, semuanya di Platinum. <a href="#video" className="atlas-link">Lihat contohnya</a>.</p></div>
            </article>
            <article className="sales-feature">
              <div className="sales-shot sales-shot--modul" aria-hidden="true">
                {topics.slice(0, 5).map((t, i) => <span key={t.id} style={{ ['--i' as string]: i }}><BookOpen size={14} />Modul {t.urutan}<small>{t.nama}</small></span>)}
              </div>
              <div><h3><BookOpen size={19} aria-hidden="true" />13 modul super lengkap</h3>
                <p>Satu modul untuk setiap bab, total lebih dari 1.000 halaman, siap dibaca langsung dari HP lengkap dengan daftar isi.</p></div>
            </article>
            <article className="sales-feature">
              <div className="sales-shot sales-shot--sim">
                {simulations.map(([slug, name]) => <div key={slug}><Image src={`/simulasi/${slug}.jpg`} alt="" fill sizes="20vw" /><span>{name}</span></div>)}
              </div>
              <div><h3><Sparkles size={19} aria-hidden="true" />Simulasi animasi interaktif</h3>
                <p>Ubah curah hujan, kemiringan lereng, atau kekuatan gempa, lalu lihat akibatnya di peta nyata. Konsep yang abstrak jadi mudah dipahami.</p></div>
            </article>
          </div>
          <div className="sales-band-cta">
            <a href="#paket" className="atlas-button atlas-button--primary sales-cta-main">{buyFirst} <ArrowRight size={18} aria-hidden="true" /></a>
          </div>
        </section>

        <section id="faq" className="atlas-container sales-section sales-faq">
          <div className="sales-faq-head">
          <span className="dash-eyebrow">Pertanyaan umum</span>
          <h2 className="atlas-subtitle">Sebelum kamu beli</h2>
          <p className="mt-2 text-sm leading-relaxed text-gray-600">Belum menemukan jawabannya? Admin siap membantu lewat WhatsApp.</p>
          <a href={adminWhatsApp} target="_blank" rel="noreferrer" className="atlas-button mt-4">
            <MessageCircle size={16} aria-hidden="true" /> Chat admin di WhatsApp
          </a>
          </div>
          <div className="landing-faq">
            {faq.map(([q, a]) => (
              <details key={q}><summary>{q} <ChevronDown size={18} aria-hidden="true" /></summary><p>{a}</p></details>
            ))}
          </div>
        </section>
      </main>
      <footer className="landing-footer">
        <div className="atlas-container landing-footer-inner">
          <div><Brand /><p>Persiapan OSN Geografi · © {new Date().getFullYear()} OSNGEO.id</p></div>
          <nav aria-label="Tautan footer">
            {nav.map(([name, href]) => <a key={href} className="hover:text-forest-700 hover:underline" href={href}>{name}</a>)}
            <Link className="hover:text-forest-700 hover:underline" href="/simulasi">Simulasi</Link>
            <Link className="hover:text-forest-700 hover:underline" href="/login">Masuk</Link>
          </nav>
          <a href={adminWhatsApp} target="_blank" rel="noreferrer" className="atlas-button justify-self-start">
            <MessageCircle size={16} aria-hidden="true" /> Hubungi admin
          </a>
        </div>
      </footer>
      <LandingStickyCta priceFrom={cheapest ? rupiah(cheapest.harga) : undefined} />
    </>
  )
}
