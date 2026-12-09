import type { Question } from '../shared'
import type { MapTag, ViewKey } from './quake-map'
import type { ScenarioKey } from './quake-model'
import type { TermKey } from './glossary'

export type Step = {
  title: string; text: string; tags: (MapTag & { term: TermKey })[]
  scenario: ScenarioKey; view: ViewKey
  time?: number; play?: boolean      // wavefronts: time in seconds after the earthquake
  shadow?: boolean
  circles?: 'auto' | 'user'; circleCount?: number
  hideEpicentre?: boolean
  intensity?: boolean
  motion?: 'p' | 's' | 'l'
}
export type Lesson = {
  key: string; title: string; short: string
  diagrams: ('motion' | 'shadow' | 'seismo' | 'solver')[]; terms: TermKey[]; steps: Step[]; quiz: Question[]
}

const yogyaTag = { term: 'yogya2006', label: 'Yogyakarta 2006 M6,3', lon: 110.45, lat: -6.9, tone: 'quake' } as const
const paluTag = { term: 'palu2018', label: 'Palu 2018 M7,5', lon: 119.85, lat: 0.75, tone: 'quake' } as const
const acehTag = { term: 'aceh2004', label: 'Aceh 2004 M9,1', lon: 95.98, lat: 5.4, tone: 'quake' } as const

export const lessons: Lesson[] = [
  {
    key: 'gelombang', title: 'Gelombang Seismik', short: 'P, S, Love, Rayleigh', diagrams: ['motion'],
    terms: ['hiposenter', 'episentrum', 'gelombangseismik', 'gelombangp', 'gelombangs', 'gelombangpermukaan', 'love', 'rayleigh', 'yogya2006'],
    steps: [
      { title: 'Gempa melepaskan gelombang', scenario: 'yogya', view: 'indonesia', time: 0, play: true, tags: [
        yogyaTag,
        { term: 'hiposenter', label: 'Hiposenter: 12 km di bawah tanah', lon: 110.45, lat: -11.2, tone: 'info' },
      ], text: 'Ini gempa asli: [[yogya2006|Yogyakarta, 27 Mei 2006]]. Batuan patah di [[hiposenter|hiposenter]], lalu energinya menjalar ke segala arah sebagai [[gelombangseismik|gelombang seismik]]. Titik di permukaan tepat di atasnya disebut [[episentrum|episentrum]] (bintang merah). Tekan tombol putar dan lihat lingkaran gelombang membesar.' },
      { title: 'Gelombang P datang paling dulu', scenario: 'yogya', view: 'indonesia', time: 40, motion: 'p', tags: [
        { term: 'gelombangp', label: 'Gelombang P: 6 km/detik', lon: 110.45, lat: -10.12, tone: 'kon' },
      ], text: '40 detik setelah gempa, [[gelombangp|gelombang P]] sudah menempuh 240 km. Gelombang P paling cepat dan bisa melewati zat padat, cair, maupun gas. Lihat animasi di bawah peta: batuan bergerak maju-mundur searah rambatan, seperti pegas yang didorong.' },
      { title: 'Gelombang S menyusul', scenario: 'yogya', view: 'indonesia', time: 40, motion: 's', tags: [
        { term: 'gelombangp', label: 'Gelombang P: 6 km/detik', lon: 110.45, lat: -10.12, tone: 'kon' },
        { term: 'gelombangs', label: 'Gelombang S: ±3,4 km/detik', lon: 110.45, lat: -9.2, tone: 'div' },
      ], text: '[[gelombangs|Gelombang S]] lebih lambat, sehingga tertinggal di belakang gelombang P. Batuan bergerak naik-turun, tegak lurus arah rambatan. Gelombang S tidak bisa melewati zat cair. Fakta ini nanti dipakai untuk membuktikan bahwa inti luar bumi cair.' },
      { title: 'Gelombang permukaan: paling merusak', scenario: 'yogya', view: 'indonesia', time: 80, motion: 'l', tags: [
        { term: 'gelombangpermukaan', label: 'Gelombang permukaan: 3 km/detik', lon: 108.2, lat: -7.96, tone: 'tra' },
      ], text: 'Paling akhir datang [[gelombangpermukaan|gelombang permukaan]] (L). Ada dua jenis: [[love|gelombang Love]] yang menggoyang tanah ke kiri-kanan, dan [[rayleigh|gelombang Rayleigh]] yang berputar seperti ombak. Getarannya paling besar, sehingga paling merusak bangunan.' },
      { title: 'Jaraknya makin lebar', scenario: 'yogya', view: 'indonesia', time: 100, tags: [
        { term: 'selisihsp', label: 'Makin jauh, celah P–S makin lebar', lon: 113.6, lat: -11.6, tone: 'info' },
      ], text: 'Geser penggeser waktu dan perhatikan celah antara lingkaran P dan S: makin jauh dari episentrum, celahnya makin lebar. Stasiun yang jauh mencatat [[selisihsp|selisih waktu S − P]] yang lebih panjang. Inilah kunci untuk menghitung jarak gempa di Bab 3.' },
    ],
    quiz: [
      { q: 'Gelombang yang pertama kali tercatat seismograf adalah…', options: ['Gelombang S', 'Gelombang P', 'Gelombang Love'], answer: 1, why: 'Gelombang P (primer) paling cepat, sekitar 6 km/detik di kerak.' },
      { q: 'Gelombang yang tidak dapat merambat melalui zat cair adalah…', options: ['Gelombang P', 'Gelombang S', 'Semua gelombang seismik'], answer: 1, why: 'Gelombang S adalah gelombang geser (transversal); zat cair tidak bisa menahan gaya geser.' },
      { q: 'Gelombang yang paling merusak bangunan adalah…', options: ['Gelombang permukaan (Love dan Rayleigh)', 'Gelombang P', 'Gelombang S'], answer: 0, why: 'Gelombang permukaan paling lambat, tetapi amplitudo getarannya paling besar.' },
    ],
  },
  {
    key: 'dalam', title: 'Zona Bayangan', short: 'Bukti isi bumi dari gelombang', diagrams: ['shadow'],
    terms: ['pembiasan', 'zonabayanganp', 'zonabayangans', 'mantel', 'intiluar', 'intidalam', 'moho', 'gutenberg', 'lehmann', 'aceh2004'],
    steps: [
      { title: 'Gelombang melengkung di dalam bumi', scenario: 'aceh', view: 'dunia', tags: [acehTag],
        text: 'Gempa besar seperti [[aceh2004|Aceh 2004]] tercatat di seluruh dunia. Gelombangnya tidak berjalan lurus: makin dalam, batuan makin padat dan gelombang makin cepat, sehingga jalurnya [[pembiasan|dibiaskan]] dan melengkung kembali ke permukaan. Lihat penampang bumi di bawah peta.' },
      { title: 'Zona bayangan gelombang P', scenario: 'aceh', view: 'dunia', shadow: true, tags: [
        acehTag,
        { term: 'zonabayanganp', label: 'Zona bayangan P', lon: -146, lat: -4, tone: 'div' },
        { term: 'zonabayanganp', label: 'Zona bayangan P', lon: -22, lat: -4, tone: 'div' },
      ], text: 'Pita oranye adalah daerah berjarak 103°–142° dari Aceh, digambar sebagai lingkaran besar pada bola bumi. Di sana gelombang P langsung hampir tidak tercatat; inilah [[zonabayanganp|zona bayangan P]]. Penyebabnya: gelombang P melambat dan dibiaskan tajam saat masuk ke [[intiluar|inti luar]] yang cair.' },
      { title: 'Gelombang S lenyap', scenario: 'aceh', view: 'dunia', shadow: true, tags: [
        acehTag,
        { term: 'zonabayangans', label: 'Tidak ada gelombang S langsung', lon: -84, lat: -3.3, tone: 'kon' },
      ], text: 'Garis putus-putus biru adalah batas 103°. Di seberangnya, termasuk seluruh Amerika, tidak ada gelombang S langsung dari gempa Aceh. Inilah [[zonabayangans|zona bayangan S]]. Karena gelombang S tidak bisa melewati zat cair, berarti inti luar bumi cair.' },
      { title: 'Dari gelombang ke lapisan bumi', scenario: 'aceh', view: 'dunia', shadow: true, tags: [acehTag],
        text: 'Dengan membaca gelombang gempa, para ahli menemukan batas-batas lapisan bumi: [[moho|bidang Moho]] antara kerak dan mantel (1909), [[gutenberg|batas Gutenberg]] antara mantel dan inti pada 2.900 km (1914), dan [[lehmann|batas Lehmann]] antara inti luar cair dan [[intidalam|inti dalam]] padat (1936).' },
    ],
    quiz: [
      { q: 'Zona bayangan gelombang P berada pada jarak sekitar… dari episentrum.', options: ['0°–103°', '103°–142°', '142°–180°'], answer: 1, why: 'Gelombang P yang masuk ke inti dibiaskan tajam dan muncul lagi setelah sekitar 142°.' },
      { q: 'Bukti bahwa inti luar bumi berwujud cair adalah…', options: ['Gelombang P paling cepat di inti', 'Gelombang S tidak tercatat lebih dari 103° dari episentrum', 'Banyak gunung api di atas inti'], answer: 1, why: 'Gelombang S tidak bisa merambat di zat cair, sehingga terhalang oleh inti luar.' },
      { q: 'Batas antara kerak dan mantel disebut…', options: ['Diskontinuitas Gutenberg', 'Diskontinuitas Lehmann', 'Bidang Moho (Mohorovičić)'], answer: 2, why: 'Ditemukan Andrija Mohorovičić pada 1909.' },
    ],
  },
  {
    key: 'jarak', title: 'Seismogram & Jarak', short: 'S − P, rumus jarak, rumus Laska', diagrams: ['seismo'],
    terms: ['stasiun', 'seismograf', 'seismogram', 'selisihsp', 'rumusdekat', 'laska', 'triangulasi', 'aceh2004'],
    steps: [
      { title: 'Membaca seismogram', scenario: 'yogya', view: 'indonesia', tags: [yogyaTag],
        text: 'Setiap stasiun punya [[seismograf|seismograf]]. Rekamannya, yaitu [[seismogram|seismogram]], ada di bawah peta dan disejajarkan pada saat gelombang P tiba. Perhatikan: gelombang P getarannya kecil, gelombang S lebih besar, dan gelombang permukaan (L) paling besar. Stasiun yang lebih jauh punya celah P–S yang lebih lebar.' },
      { title: 'Dari selisih waktu ke jarak', scenario: 'yogya', view: 'indonesia', circles: 'auto', circleCount: 1, tags: [
        yogyaTag,
        { term: 'rumusdekat', label: 'Jarak ≈ 8 × (S − P)', lon: 103.6, lat: -9.6, tone: 'info' },
      ], text: 'Untuk gempa dekat berlaku [[rumusdekat|jarak ≈ 8 × (S − P)]], dengan S − P dalam detik dan jarak dalam km. Baca selisih S − P stasiun Jakarta pada seismogram, kalikan 8, dan kamu dapat jari-jari lingkaran di peta. Episentrum ada di suatu tempat di lingkaran itu.' },
      { title: 'Tiga lingkaran, satu titik', scenario: 'yogya', view: 'indonesia', circles: 'auto', circleCount: 3, tags: [
        { term: 'triangulasi', label: 'Ketiga lingkaran berpotongan di episentrum', lon: 114.5, lat: -11.6, tone: 'info' },
      ], text: 'Satu stasiun hanya tahu jarak, bukan arah. Dua lingkaran berpotongan di dua titik. Lingkaran ketiga memastikan satu titik: episentrum. Cara ini disebut [[triangulasi|triangulasi]], dan karena itu dibutuhkan minimal tiga stasiun.' },
      { title: 'Gempa jauh: rumus Laska', scenario: 'aceh', view: 'asia', circles: 'auto', circleCount: 3, tags: [
        acehTag,
        { term: 'laska', label: 'Δ = {(S − P) − 1′} × 1.000 km', lon: 82, lat: -18, tone: 'info' },
      ], text: 'Untuk gempa yang jauh (lebih dari ±1.000 km), buku geografi memakai [[laska|rumus Laska]]: Δ = {(S − P) − 1′} × 1.000 km, dengan S − P dalam menit. Seismogram sekarang dalam menit. Contoh: S − P = 2,6 menit → Δ = 1,6 × 1.000 = 1.600 km. Tiga lingkaran dari Jakarta, Chennai, dan Darwin bertemu di [[aceh2004|Aceh]].' },
    ],
    quiz: [
      { q: 'Sebuah stasiun mencatat S − P = 50 detik dari gempa dekat. Dengan rumus jarak ≈ 8 × (S − P), jaraknya sekitar…', options: ['58 km', '400 km', '4.000 km'], answer: 1, why: '8 × 50 = 400 km.' },
      { q: 'Menurut rumus Laska, bila S − P = 4 menit 30 detik, jarak episentrumnya adalah…', options: ['3.500 km', '4.300 km', '4.500 km'], answer: 0, why: '4 menit 30 detik = 4,5′. Δ = (4,5 − 1) × 1.000 = 3.500 km.' },
      { q: 'Jumlah stasiun minimal untuk menentukan episentrum adalah…', options: ['1', '2', '3'], answer: 2, why: 'Dua lingkaran berpotongan di dua titik; lingkaran ketiga menentukan titik yang benar.' },
    ],
  },
  {
    key: 'episentrum', title: 'Temukan Episentrum', short: 'Latihan triangulasi Palu 2018', diagrams: ['solver'],
    terms: ['triangulasi', 'rumusdekat', 'selisihsp', 'episentrum', 'magnitudo', 'richter', 'intensitas', 'palu2018'],
    steps: [
      { title: 'Giliranmu: di mana gempanya?', scenario: 'palu', view: 'indonesia', circles: 'user', hideEpicentre: true, tags: [],
        text: 'Sebuah gempa besar terjadi di Sulawesi. Tiga stasiun mencatatnya. Baca selisih S − P tiap stasiun pada seismogram di bawah peta, hitung jaraknya dengan [[rumusdekat|jarak ≈ 8 × (S − P)]], lalu atur penggeser jarak tiap stasiun. Lihat di mana ketiga lingkaran berpotongan, lalu tekan "Periksa jawaban".' },
      { title: 'Cek jawabanmu', scenario: 'palu', view: 'indonesia', circles: 'user', tags: [paluTag],
        text: 'Bintang merah adalah episentrum asli menurut USGS: [[palu2018|gempa Palu, 28 September 2018]]. Bila lingkaranmu berpotongan di dekat bintang, [[triangulasi|triangulasimu]] tepat. Selisih kecil wajar karena rumus memakai kecepatan rata-rata dan pembacaan grafik tidak pernah sempurna.' },
      { title: 'Magnitudo atau intensitas?', scenario: 'palu', view: 'indonesia', intensity: true, tags: [
        paluTag,
        { term: 'magnitudo', label: 'Magnitudo: satu angka (M7,5)', lon: 123.6, lat: 3.4, tone: 'quake' },
        { term: 'intensitas', label: 'Intensitas: melemah menjauhi episentrum', lon: 122.6, lat: -5.4, tone: 'info' },
      ], text: '[[magnitudo|Magnitudo]] mengukur energi di sumber gempa, jadi satu gempa hanya punya satu nilai. [[intensitas|Intensitas]] (skala MMI I–XII) mengukur kuatnya guncangan di suatu tempat: tinggi di dekat episentrum, lalu melemah makin jauh. Lingkaran jingga hanya menggambarkan pola melemahnya guncangan, bukan peta guncangan resmi. Skala lama yang terkenal adalah [[richter|skala Richter]].' },
    ],
    quiz: [
      { q: 'Satu gempa bumi memiliki…', options: ['Satu nilai magnitudo dan banyak nilai intensitas', 'Banyak nilai magnitudo dan satu nilai intensitas', 'Satu magnitudo dan satu intensitas'], answer: 0, why: 'Magnitudo menggambarkan energi di sumber; intensitas berbeda-beda menurut lokasi.' },
      { q: 'Stasiun A mencatat S − P = 30 detik, stasiun B 60 detik. Stasiun yang lebih dekat ke episentrum adalah…', options: ['A', 'B', 'Sama jauh'], answer: 0, why: 'Makin dekat, makin sempit selisih waktu tiba gelombang P dan S.' },
      { q: 'Dua lingkaran jarak dari dua stasiun umumnya berpotongan di…', options: ['Satu titik', 'Dua titik', 'Tidak pernah berpotongan'], answer: 1, why: 'Karena itu perlu stasiun ketiga untuk memilih titik yang benar.' },
    ],
  },
]
