import Link from 'next/link'
import type { Metadata } from 'next'
import { ArrowLeft, ArrowRight, CloudSun, Mountain, Waves, Map as MapIcon, Users, Building2, AlertTriangle, Orbit } from 'lucide-react'
import { WorkspaceHeader } from '../components/atlas'
import './simulasi.css'

export const metadata: Metadata = {
  title: 'Simulasi Geografi Interaktif · OSNGEO.id',
  description: 'Simulasi dan animasi interaktif untuk persiapan OSN Geografi: sirkulasi atmosfer, monsun, El Niño, IOD, lempeng tektonik, gelombang gempa, gunung api, dan lainnya di atas peta sungguhan.',
}

type Topic = { name: string; href?: string; detail?: string }
const groups: { title: string; Icon: typeof CloudSun; topics: Topic[] }[] = [
  { title: 'Atmosfer & Iklim', Icon: CloudSun, topics: [
    { name: 'Lab Iklim Bumi', href: '/simulasi/lab-iklim', detail: 'Sirkulasi global, monsun, El Niño–La Niña, dan IOD.' },
    { name: 'Hujan orografis & bayangan hujan' }, { name: 'Gradien suhu & lapse rate' }, { name: 'Klasifikasi iklim Köppen' },
    { name: 'Siklon tropis & gaya Coriolis' }, { name: 'Angin darat–laut & gunung–lembah' }, { name: 'Efek rumah kaca & neraca radiasi' },
  ] },
  { title: 'Bumi & Tata Surya', Icon: Orbit, topics: [
    { name: 'Revolusi bumi & musim' }, { name: 'Zona waktu & garis tanggal internasional' }, { name: 'Gerhana & fase bulan' }, { name: 'Pasang surut' },
  ] },
  { title: 'Litosfer & Geomorfologi', Icon: Mountain, topics: [
    { name: 'Lab Lempeng Tektonik', href: '/simulasi/lempeng', detail: 'Batas lempeng, gempa, zona Benioff, tektonik Indonesia.' }, { name: 'Lab Gempa & Gelombang Seismik', href: '/simulasi/gempa', detail: 'Gelombang P–S, zona bayangan, seismogram, triangulasi episentrum.' }, { name: 'Lab Gunung Api & Erupsi', href: '/simulasi/gunung-api', detail: 'Asal magma, 7 tipe letusan, bentuk gunung api, VEI, bahaya & mitigasi.' },
    { name: 'Siklus batuan' }, { name: 'Pelapukan, erosi & sedimentasi' }, { name: 'Bentang alam karst' }, { name: 'Bentang alam pantai' },
  ] },
  { title: 'Hidrosfer & Oseanografi', Icon: Waves, topics: [
    { name: 'Siklus hidrologi' }, { name: 'Pola aliran sungai & DAS' }, { name: 'Meander & oxbow lake' },
    { name: 'Arus laut global & Arlindo' }, { name: 'Upwelling & zona perikanan' }, { name: 'Air tanah & akuifer' },
  ] },
  { title: 'Kartografi & SIG', Icon: MapIcon, topics: [
    { name: 'Kontur & penampang melintang (DEM nyata)' }, { name: 'Skala & jarak peta' }, { name: 'Proyeksi peta' },
    { name: 'Overlay SIG & buffer' }, { name: 'Interpretasi citra satelit' },
  ] },
  { title: 'Penduduk & Geografi Manusia', Icon: Users, topics: [
    { name: 'Piramida penduduk' }, { name: 'Transisi demografi' }, { name: 'Migrasi & faktor pendorong–penarik' },
  ] },
  { title: 'Wilayah & Ekonomi', Icon: Building2, topics: [
    { name: 'Teori von Thünen' }, { name: 'Teori lokasi Weber' }, { name: 'Tempat sentral Christaller' }, { name: 'Gravitasi & titik henti' },
  ] },
  { title: 'Mitigasi Bencana', Icon: AlertTriangle, topics: [
    { name: 'Tsunami: dari gempa ke pantai', href: '/simulasi/tsunami', detail: 'Penjalaran tsunami di batimetri nyata, hukum Green, run-up, evakuasi 20-20-20.' }, { name: 'Banjir & tata guna lahan', href: '/simulasi/banjir', detail: 'DAS Ciliwung dari data ketinggian, koefisien limpasan, hidrograf, banjir kiriman, rob, mitigasi.' }, { name: 'Longsor & kemiringan lereng', href: '/simulasi/longsor', detail: 'Kelas lereng dari data ketinggian Puncak–Cianjur, faktor keamanan, hujan, gempa, alih fungsi lahan, mitigasi.' },
  ] },
]

export default function SimulasiPage() {
  return (
    <>
      <WorkspaceHeader title="Simulasi">
        <Link href="/dashboard" className="atlas-button"><ArrowLeft size={16} aria-hidden="true" /><span className="hidden sm:inline">Ruang belajar</span></Link>
      </WorkspaceHeader>
      <main className="atlas-container atlas-work-content sim-page">
        <header className="sim-head">
          <span className="dash-eyebrow">Baru · Simulasi interaktif</span>
          <h1 className="atlas-title">Belajar geografi dengan mencoba</h1>
          <p>Ubah variabel, lihat prosesnya bergerak, lalu cek pemahamanmu. Peta yang dipakai adalah peta sungguhan dari Natural Earth.</p>
        </header>

        <Link href="/simulasi/lab-iklim" className="sim-feature">
          <div>
            <span className="sim-badge">Tersedia</span>
            <h2>Lab Iklim Bumi</h2>
            <p>4 bab belajar mandiri: Sirkulasi Global (Hadley, Ferrel, Polar), Monsun, El Niño–La Niña, dan IOD. Peta bergerak di setiap langkah, setiap istilah bisa diklik untuk penjelasan, dan ada kuis di akhir bab.</p>
            <span className="atlas-button atlas-button--primary">Buka simulasi <ArrowRight size={16} aria-hidden="true" /></span>
          </div>
          <div className="sim-feature-art" aria-hidden="true" />
        </Link>

        <Link href="/simulasi/longsor" className="sim-feature">
          <div>
            <span className="sim-badge">Baru</span>
            <h2>Lab Longsor dan Kemiringan Lereng</h2>
            <p>4 bab belajar mandiri dengan medan asli Puncak–Cipanas–Cianjur: kelas kemiringan lereng, faktor keamanan dan enam jenis gerakan tanah, pemicu hujan, gempa Cianjur 2022, dan alih fungsi lahan, lalu tanda-tanda dan mitigasi longsor.</p>
            <span className="atlas-button atlas-button--primary">Buka simulasi <ArrowRight size={16} aria-hidden="true" /></span>
          </div>
          <div className="sim-feature-art sim-feature-art--longsor" aria-hidden="true" />
        </Link>

        <Link href="/simulasi/banjir" className="sim-feature">
          <div>
            <span className="sim-badge">Tersedia</span>
            <h2>Lab Banjir dan Tata Guna Lahan</h2>
            <p>4 bab belajar mandiri dengan medan asli Jabodetabek: DAS Ciliwung dan pola aliran dari data ketinggian, alih fungsi lahan dan hidrograf, banjir kiriman dari Katulampa ke Manggarai, lalu rob, penurunan tanah, dan mitigasi se-DAS.</p>
            <span className="atlas-button atlas-button--primary">Buka simulasi <ArrowRight size={16} aria-hidden="true" /></span>
          </div>
          <div className="sim-feature-art sim-feature-art--banjir" aria-hidden="true" />
        </Link>

        <Link href="/simulasi/tsunami" className="sim-feature">
          <div>
            <span className="sim-badge">Tersedia</span>
            <h2>Lab Tsunami: dari Gempa ke Pantai</h2>
            <p>4 bab belajar mandiri: bagaimana gempa megathrust dan longsor membangkitkan tsunami, penjalaran di kedalaman laut sungguhan (Aceh 2004 dibandingkan dengan waktu tiba tercatat), pendangkalan dan run-up di pantai, lalu taruh gempamu sendiri dan pelajari evakuasi 20-20-20.</p>
            <span className="atlas-button atlas-button--primary">Buka simulasi <ArrowRight size={16} aria-hidden="true" /></span>
          </div>
          <div className="sim-feature-art sim-feature-art--tsunami" aria-hidden="true" />
        </Link>

        <Link href="/simulasi/gunung-api" className="sim-feature">
          <div>
            <span className="sim-badge">Tersedia</span>
            <h2>Lab Gunung Api &amp; Erupsi</h2>
            <p>4 bab belajar mandiri: asal magma di zona subduksi, laboratorium erupsi untuk mencoba 7 tipe letusan (Hawaii sampai Perret), bentuk gunung api dan gejala pascavulkanik, lalu bahaya nyata: radius Merapi 2010, abu Kelud 2014, dan Tambora 1815.</p>
            <span className="atlas-button atlas-button--primary">Buka simulasi <ArrowRight size={16} aria-hidden="true" /></span>
          </div>
          <div className="sim-feature-art sim-feature-art--gunung-api" aria-hidden="true" />
        </Link>

        <Link href="/simulasi/gempa" className="sim-feature">
          <div>
            <span className="sim-badge">Tersedia</span>
            <h2>Lab Gempa &amp; Gelombang Seismik</h2>
            <p>4 bab belajar mandiri: gelombang P, S, Love, dan Rayleigh; zona bayangan; seismogram dengan rumus jarak dan rumus Laska; lalu latihan menentukan sendiri episentrum gempa Palu 2018 dengan triangulasi di peta nyata.</p>
            <span className="atlas-button atlas-button--primary">Buka simulasi <ArrowRight size={16} aria-hidden="true" /></span>
          </div>
          <div className="sim-feature-art sim-feature-art--gempa" aria-hidden="true" />
        </Link>

        <Link href="/simulasi/lempeng" className="sim-feature">
          <div>
            <span className="sim-badge">Tersedia</span>
            <h2>Lab Lempeng Tektonik</h2>
            <p>4 bab belajar mandiri: isi bumi, tiga jenis batas lempeng, gempa bumi, dan tektonik Indonesia. Memakai data nyata: batas lempeng PB2002, 18 ribu gempa M5,5+ dari USGS, dan penampang zona Benioff di bawah Jawa.</p>
            <span className="atlas-button atlas-button--primary">Buka simulasi <ArrowRight size={16} aria-hidden="true" /></span>
          </div>
          <div className="sim-feature-art sim-feature-art--lempeng" aria-hidden="true" />
        </Link>

        <div className="sim-groups">
          {groups.map(({ title, Icon, topics }) => (
            <section key={title} className="atlas-card sim-group">
              <h2><Icon size={17} aria-hidden="true" /> {title}</h2>
              <ul>
                {topics.map(t => (
                  <li key={t.name}>
                    {t.href ? <Link href={t.href} className="atlas-link">{t.name}</Link> : <span>{t.name}</span>}
                    <small data-ready={Boolean(t.href)}>{t.href ? 'Tersedia' : 'Segera hadir'}</small>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </main>
    </>
  )
}
