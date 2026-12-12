import Link from 'next/link'
import { ArrowRight, BarChart3, CheckCircle2, ChevronDown, ClipboardCheck, Clock3, Compass, GraduationCap, MessageCircle, PlayCircle, Printer, Save, Sparkles, Target, UserPlus, Users } from 'lucide-react'
import Image from 'next/image'
import { Brand } from './components/atlas'
import { LandingVideoCarousel } from './components/landing-video-carousel'
import { LandingStickyCta } from './components/landing-sticky-cta'
import { MembershipPlans } from './components/membership-plans'
import { TryoutComparison } from './components/tryout-comparison'
import type { LandingVideo } from './lib/landing-videos'
import { accessLabels, adminWhatsApp, rupiah, type MembershipPlan } from './lib/membership'
import { supabase } from './lib/supabase'
import { packageEntryHref } from './lib/checkout'
import { predictionYear, tryoutTargets, type TryoutCatalogEntry } from './lib/tryout-catalog'

// Rendered on the server and refreshed at most every 5 minutes, so the first paint already has prices and videos.
export const revalidate = 300

const sections = [
  ['Prediksi 2027', '#prediksi'],
  ['Simulasi', '/simulasi'],
  ['Harga', '#paket'],
  ['Paket Kelas', '#kelas'],
  ['FAQ', '#faq'],
]

const numberFormat = new Intl.NumberFormat('id-ID')
type Stats = { siswa: number; tryout_selesai: number; jawaban: number; soal: number }

type Topic = { id: number; nama: string }
type Announcement = { id: number; judul: string; isi: string; created_at: string }

export default async function Home() {
  const [plans, news, catalog, featured, packages, statistics] = await Promise.all([
    supabase.from('paket_membership').select('id, nama, harga, durasi_hari, deskripsi, fitur, akses, aktif, jenis, kuota_siswa').eq('aktif', true).order('harga'),
    supabase.from('pengumuman').select('id, judul, isi, created_at').eq('aktif', true).order('created_at', { ascending: false }).limit(3),
    supabase.from('topik_materi').select('id, nama').order('urutan'),
    supabase.from('video_beranda').select('posisi, judul, youtube_id, thumbnail_url').order('posisi'),
    supabase.from('paket_to').select('jenis, kategori, tahun, akses, is_premium').eq('status', 'aktif'),
    supabase.rpc('statistik_beranda'),
  ])
  const memberships = (plans.data ?? []) as MembershipPlan[]
  const announcements = (news.data ?? []) as Announcement[]
  const topics = (catalog.data ?? []) as Topic[]
  const videos = (featured.data ?? []) as LandingVideo[]
  const tryouts = (packages.data ?? null) as TryoutCatalogEntry[] | null
  const stats = (statistics.data ?? null) as Stats | null

  const predictionCount = tryouts?.filter(item => item.kategori === 'prediksi' && item.tahun === predictionYear).length ?? tryoutTargets.OSNK.platinum.prediksi
  const tryoutCount = tryouts?.length ?? null
  const classPlan = memberships.find(plan => plan.jenis === 'kelas')
  const cheapest = memberships.filter(plan => plan.jenis !== 'kelas' && plan.harga > 0).sort((a, b) => a.harga - b.harga)[0]
  const soalCount = stats?.soal ? numberFormat.format(stats.soal) : 'Ribuan'
  const faq: [string, string][] = [
    ['Apakah benar bisa mulai gratis?', 'Ya. Akun gratis langsung bisa mengerjakan 1 paket tryout latihan OSN-K dan 1 paket pendalaman materi lengkap dengan pembahasan, menonton video konsep, dan melihat grafik kemajuan. Tidak perlu memasukkan data pembayaran.'],
    ['Bayarnya pakai apa?', 'Lewat Midtrans: QRIS (bisa dibayar dari e-wallet atau m-banking) dan Virtual Account bank seperti BNI, BRI, dan Mandiri. Metode yang sedang aktif ditampilkan saat checkout.'],
    ['Kapan akses paket aktif?', 'Otomatis setelah pembayaran terverifikasi, tanpa perlu konfirmasi manual ke admin.'],
    ['Apakah langganan diperpanjang otomatis?', 'Tidak. Paket berlaku 1 tahun dengan sekali bayar dan tidak ada tagihan otomatis. Kalau ingin lanjut, kamu bisa memperpanjang sendiri.'],
    ['Bisa dikerjakan dari HP?', 'Bisa. Semua tryout, pendalaman, dan video dirancang untuk HP. Tryout bisa disimpan lalu dilanjutkan dari perangkat lain.'],
    ['Kalau sudah punya Pemula lalu mau naik ke Premium?', 'Pilih paket Premium dari dashboard. Masa aktif Premium dimulai baru setelah pembayaran; sisa masa aktif paket sebelumnya tidak dikonversi.'],
  ]
  const highlights = [
    [String(predictionCount), `paket Prediksi OSN-K ${predictionYear}`],
    [tryoutCount ? String(tryoutCount) : 'Puluhan', 'tryout latihan & prediksi'],
    ['13 bab', 'video, modul & pendalaman'],
    ['Rp0', 'untuk mulai berlatih'],
  ]
  const proof = stats ? [
    [numberFormat.format(stats.siswa), 'siswa terdaftar'],
    [numberFormat.format(stats.tryout_selesai), 'tryout selesai dikerjakan'],
    [numberFormat.format(stats.jawaban), 'soal sudah dijawab'],
  ] : []

  return (
    <>
      <header className="atlas-topbar">
        <div className="atlas-container atlas-topbar-inner">
          <Brand />
          <nav aria-label="Navigasi utama" className="hidden items-center gap-6 text-sm font-medium text-gray-600 md:flex">
            {sections.map(([name, href]) => (
              <a key={href} className="hover:text-forest-700 hover:underline hover:underline-offset-4" href={href}>{name}</a>
            ))}
          </nav>
          <div className="atlas-top-actions">
            <Link href="/login" className="atlas-button">Masuk</Link>
            <Link href="/register" className="atlas-button atlas-button--primary">Mulai Gratis</Link>
          </div>
        </div>
      </header>
      <main className="landing-home">
        <div className="landing-hero-background">
          <section id="beranda-hero" className="atlas-container landing-hero">
            <div className="atlas-hero-copy">
              <a href="#prediksi" className="landing-hero-new">
                <span>Baru</span> Soal Prediksi OSN-K {predictionYear} sudah terbit <ArrowRight size={14} aria-hidden="true" />
              </a>
              <h1>Lolos OSN Geografi dengan <span>Prediksi {predictionYear}</span></h1>
              <p className="text-base leading-relaxed lg:text-lg">
                Tryout OSN-K &amp; OSN-P, paket Prediksi {predictionYear}, dan {soalCount} soal dengan pembahasan,
                plus video konsep per bab. Semua bisa dikerjakan dari HP.
              </p>
              <div className="flex flex-wrap gap-2.5">
                <Link href="/register" className="atlas-button atlas-button--primary">
                  Daftar gratis <ArrowRight size={17} aria-hidden="true" />
                </Link>
                <a href="#paket" className="atlas-button">Lihat harga{cheapest ? ` · mulai ${rupiah(cheapest.harga)}` : ''}</a>
              </div>
              <p className="landing-free-note">Tanpa kartu kredit. Akun gratis langsung bisa mengerjakan 1 tryout OSN-K dan 1 paket pendalaman lengkap dengan pembahasan.</p>
              {proof.length > 0 && (
                <dl className="landing-proof" aria-label="OSNGEO.id dalam angka">
                  {proof.map(([value, label]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
                </dl>
              )}
            </div>
            {videos.length ? <LandingVideoCarousel videos={videos} />
              : <div className="landing-video-empty">
                  <Image src="/brand/logo-mark.svg" width={48} height={48} alt="" unoptimized />
                  Contoh video segera hadir.
                </div>}
          </section>
          <div className="landing-highlights">
            <ul className="atlas-container">
              {highlights.map(([title, description]) => <li key={description}><strong>{title}</strong><span>{description}</span></li>)}
            </ul>
          </div>
        </div>
        <section id="cara-mulai" className="atlas-container atlas-section">
          <span className="dash-eyebrow">Cara mulai</span>
          <h2 className="atlas-subtitle">Tiga langkah, mulai hari ini</h2>
          <ol className="landing-steps">
            <li>
              <span className="landing-step-icon"><UserPlus size={20} aria-hidden="true" /></span>
              <div><strong>Daftar gratis</strong><p>Isi nama, email, provinsi, nomor HP, dan kata sandi. Langsung masuk ke ruang belajar.</p></div>
            </li>
            <li>
              <span className="landing-step-icon"><ClipboardCheck size={20} aria-hidden="true" /></span>
              <div><strong>Coba tryout &amp; pendalaman gratis</strong><p>Rasakan timer dan skor seperti OSN. Di pendalaman, periksa jawaban dan baca pembahasan langsung per soal.</p></div>
            </li>
            <li>
              <span className="landing-step-icon"><Sparkles size={20} aria-hidden="true" /></span>
              <div><strong>Buka semua paket saat siap</strong><p>{cheapest ? `Mulai ${rupiah(cheapest.harga)} untuk 1 tahun, sekali bayar.` : 'Pilih paket sesuai kebutuhan, sekali bayar.'} Bayar lewat QRIS atau Virtual Account.</p></div>
            </li>
          </ol>
        </section>
        <section id="keunggulan" className="atlas-container atlas-section">
          <span className="dash-eyebrow">Kenapa OSNGEO.id</span>
          <h2 className="atlas-subtitle">Tiga hal yang membuat persiapanmu beda</h2>
          <div className="landing-pillars">
            <article className="landing-pillar">
              <span className="landing-pillar-num">01</span>
              <span className="atlas-icon"><PlayCircle aria-hidden="true" /></span>
              <h3>Video pembelajaran</h3>
              <p>Pahami konsep tiap bab lewat video yang tersusun berurutan, dari dasar sampai siap mengerjakan soal OSN.</p>
              <ul>
                <li><CheckCircle2 size={15} aria-hidden="true" /> Gratis untuk semua akun</li>
                <li><CheckCircle2 size={15} aria-hidden="true" /> Jalur belajar per bab</li>
              </ul>
            </article>
            <article className="landing-pillar landing-pillar--hero">
              <span className="landing-pillar-num">02</span>
              <span className="atlas-icon"><Target aria-hidden="true" /></span>
              <h3>Tryout latihan &amp; Prediksi {predictionYear}</h3>
              <p>Simulasi ujian dengan waktu dan skor seperti OSN (+4 benar, −1 salah), pembahasan tiap soal, dan paket Prediksi {predictionYear}.</p>
              <ul>
                <li><CheckCircle2 size={15} aria-hidden="true" /> {tryoutCount ?? 'Puluhan'} paket OSN-K, OSN-P &amp; Prediksi</li>
                <li><CheckCircle2 size={15} aria-hidden="true" /> Pembahasan langsung per soal di pendalaman</li>
                <li><CheckCircle2 size={15} aria-hidden="true" /> Simpan &amp; lanjutkan kapan saja</li>
                <li><CheckCircle2 size={15} aria-hidden="true" /> Analisis kemajuan otomatis</li>
              </ul>
              <a href="#prediksi" className="atlas-link mt-auto inline-flex items-center gap-1 text-sm">Lihat Prediksi {predictionYear} <ArrowRight size={14} aria-hidden="true" /></a>
            </article>
            <article className="landing-pillar">
              <span className="landing-pillar-num">03</span>
              <span className="atlas-icon"><Users aria-hidden="true" /></span>
              <h3>Paket Kelas untuk guru</h3>
              <p>Satu kali beli: 1 akun guru + 10 akun siswa langsung jadi. Guru tinggal bagikan kartu login dan memantau nilai tiap siswa.</p>
              <ul>
                <li><CheckCircle2 size={15} aria-hidden="true" /> Akses Platinum untuk semua akun</li>
                <li><CheckCircle2 size={15} aria-hidden="true" /> Dashboard guru</li>
              </ul>
              <a href="#kelas" className="atlas-link mt-auto inline-flex items-center gap-1 text-sm">Cara kerja Paket Kelas <ArrowRight size={14} aria-hidden="true" /></a>
            </article>
          </div>
        </section>
        <section id="prediksi" className="landing-prediction">
          <div className="atlas-container landing-prediction-inner">
            <div>
              <span className="landing-prediction-tag"><Sparkles size={14} aria-hidden="true" /> Prediksi OSN-K {predictionYear}</span>
              <h2>Latihan dengan soal yang disiapkan untuk OSN {predictionYear}</h2>
              <p>{predictionCount} paket Prediksi dengan 100 soal per paket, waktu dan penilaian seperti ujian sebenarnya, dan pembahasan di setiap soal, supaya kamu tahu letak salahmu sebelum hari H.</p>
              <ul className="landing-prediction-points">
                <li><Clock3 size={18} aria-hidden="true" /> Timer seperti ujian asli</li>
                <li><ClipboardCheck size={18} aria-hidden="true" /> Skor +4 / −1 / 0</li>
                <li><Save size={18} aria-hidden="true" /> Simpan, lanjutkan nanti</li>
                <li><BarChart3 size={18} aria-hidden="true" /> Grafik kemajuan</li>
              </ul>
              <div className="mt-6 flex flex-wrap gap-2.5">
                <a href="#paket" className="atlas-button atlas-button--primary">Pilih paket <ArrowRight size={17} aria-hidden="true" /></a>
                <Link href="/register" className="atlas-button">Coba tryout gratis</Link>
              </div>
            </div>
            <div className="landing-prediction-ladder" aria-label={`Jumlah paket Prediksi ${predictionYear} per paket akses`}>
              {(['pemula', 'premium', 'platinum'] as const).map(level => {
                const count = tryoutTargets.OSNK[level].prediksi
                return (
                  <div key={level} className="landing-ladder-row" data-access={level}>
                    <span className="access-badge" data-access={level}>{accessLabels[level]}</span>
                    <div className="landing-ladder-bar" aria-hidden="true">
                      {Array.from({ length: tryoutTargets.OSNK.platinum.prediksi }, (_, i) => <span key={i} data-on={i < count} />)}
                    </div>
                    <strong>{count} paket</strong>
                  </div>
                )
              })}
              <p className="text-xs text-white/70">Setiap paket akses mencakup isi paket di bawahnya.</p>
            </div>
          </div>
        </section>
        <section id="paket" className="atlas-container atlas-section">
          <span className="dash-eyebrow">Harga</span>
          <h2 className="atlas-subtitle">Sekali bayar, berlaku 1 tahun</h2>
          <p className="mt-2 text-sm text-gray-500">Mulai gratis. Naik level kapan saja; tidak ada tagihan otomatis.</p>
          <MembershipPlans plans={memberships} requireRegistration />
          <details className="landing-details">
            <summary>Lihat rincian isi tiap paket (Latihan &amp; Prediksi {predictionYear}) <ChevronDown size={16} aria-hidden="true" /></summary>
            <p className="mt-3 mb-4 max-w-prose text-sm text-gray-600">Setiap level mencakup isi level di bawahnya. Keterangan tersedia menunjukkan jumlah paket yang sudah bisa dikerjakan jika berbeda dari alokasi.</p>
            <TryoutComparison catalog={tryouts} />
          </details>
        </section>
        <section id="faq" className="atlas-container atlas-section">
          <span className="dash-eyebrow">Pertanyaan umum</span>
          <h2 className="atlas-subtitle">Sebelum kamu daftar</h2>
          <div className="landing-faq">
            {faq.map(([q, a]) => (
              <details key={q}>
                <summary>{q} <ChevronDown size={18} aria-hidden="true" /></summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
          <a href={adminWhatsApp} target="_blank" rel="noreferrer" className="atlas-link mt-4 inline-flex items-center gap-2 text-sm">
            <MessageCircle size={15} aria-hidden="true" /> Pertanyaan lain? Chat admin di WhatsApp
          </a>
        </section>
        <section id="kelas" className="atlas-container atlas-section">
          <div className="landing-class">
            <div>
              <span className="dash-eyebrow"><GraduationCap size={14} aria-hidden="true" className="mr-1 inline" />Untuk guru, sekolah &amp; bimbel</span>
              <h2 className="atlas-subtitle">Paket Kelas: satu kali beli, satu kelas siap belajar</h2>
              <p className="mt-2 max-w-prose text-sm leading-relaxed text-gray-600">
                Tidak perlu mendaftarkan siswa satu per satu. Setelah pembayaran berhasil, akun siswa dibuat otomatis
                dan langsung muncul di dashboard guru.
              </p>
              {classPlan && <p className="mt-4 text-2xl font-bold text-forest-900">{rupiah(classPlan.harga)}
                <span className="ml-2 text-sm font-medium text-gray-600">/ {classPlan.durasi_hari} hari · {classPlan.kuota_siswa ?? 10} siswa + 1 guru</span></p>}
              <div className="mt-5 flex flex-wrap gap-2.5">
                {classPlan ? <Link href={packageEntryHref(classPlan.id, true)} className="atlas-button atlas-button--primary">Beli Paket Kelas <ArrowRight size={17} aria-hidden="true" /></Link>
                  : <a href="#paket" className="atlas-button atlas-button--primary">Lihat paket</a>}
                <a href={adminWhatsApp} target="_blank" rel="noreferrer" className="atlas-button"><MessageCircle size={16} aria-hidden="true" /> Tanya dulu</a>
              </div>
            </div>
            <ol className="landing-class-steps">
              <li><span>1</span><div><strong>Beli dengan akun guru</strong><p>Daftar/masuk dengan email guru, pilih Paket Kelas, lalu bayar.</p></div></li>
              <li><span>2</span><div><strong>{classPlan?.kuota_siswa ?? 10} akun siswa langsung jadi</strong><p>Username &amp; kata sandi dibuat sistem. <Printer size={13} aria-hidden="true" className="inline" /> Cetak kartu login atau salin ke grup WhatsApp.</p></div></li>
              <li><span>3</span><div><strong>Pantau dari dashboard guru</strong><p>Lihat nilai tryout, topik terlemah, dan siapa yang belum mulai, per siswa.</p></div></li>
            </ol>
          </div>
        </section>
        <section id="topik" className="atlas-section border-y border-gray-200 bg-white">
          <div className="atlas-container">
            <h2 className="atlas-subtitle">13 bab materi OSN Geografi</h2>
            {topics.length ? (
              <ul className="landing-topics">
                {topics.map(topic => (
                  <li key={topic.id}><Compass size={15} className="shrink-0 text-forest-500" aria-hidden="true" /> {topic.nama}</li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-gray-500">Daftar topik belum tersedia.</p>
            )}
          </div>
        </section>
        <section id="gratis" className="atlas-section border-y border-forest-200 bg-forest-100">
          <div className="atlas-container flex flex-wrap items-center justify-between gap-5">
            <div>
              <h2 className="atlas-subtitle">{stats ? `Bergabung dengan ${numberFormat.format(stats.siswa)} siswa lain` : 'Coba latihan gratis'}</h2>
              <p className="mt-2 max-w-prose text-sm text-gray-600">Mulai dari 1 tryout OSN-K dan 1 paket pendalaman gratis, lengkap dengan pembahasan. Butuh lebih banyak? Buka paket {cheapest ? `mulai ${rupiah(cheapest.harga)} per tahun` : 'Pemula, Premium, atau Platinum'}.</p>
            </div>
            <Link href="/register" className="atlas-button atlas-button--primary">
              Buat akun gratis <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>
        </section>
        {announcements.length > 0 && (
          <section id="pengumuman" className="atlas-container atlas-section">
            <h2 className="atlas-subtitle">Pengumuman</h2>
            <div className="mt-5 grid gap-3 md:grid-cols-3">
              {announcements.map(item => (
                <article key={item.id} className="atlas-card p-5">
                  <h3 className="font-bold">{item.judul}</h3>
                  <p className="mt-2 whitespace-pre-line text-sm text-gray-600">{item.isi}</p>
                  <time className="mt-3 block text-xs text-gray-500" dateTime={item.created_at}>
                    {new Date(item.created_at).toLocaleDateString('id-ID')}
                  </time>
                </article>
              ))}
            </div>
          </section>
        )}
      </main>
      <footer className="landing-footer">
        <div className="atlas-container landing-footer-inner">
          <div>
            <Brand />
            <p>Persiapan OSN Geografi · © {new Date().getFullYear()} OSNGEO.id</p>
          </div>
          <nav aria-label="Tautan footer">
            {sections.map(([name, href]) => <a key={href} className="hover:text-forest-700 hover:underline" href={href}>{name}</a>)}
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
