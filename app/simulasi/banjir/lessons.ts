import type { Question } from '../shared'
import type { MapTag, ViewKey } from './banjir-map'
import type { Measures, Rain } from './banjir-model'
import type { TermKey } from './glossary'

export type Preset = 'hijau' | 'padat'
export const PRESETS: Record<Preset, [number, number, number]> = {
  hijau: [0.05, 0.15, 0.4],   // built-up share in hulu, tengah, hilir
  padat: [0.3, 0.65, 0.92],
}

export type Step = {
  title: string; text: string; tags: (MapTag & { term: TermKey })[]
  view: ViewKey
  mode: 'peta' | 'banjir' | 'rob'
  basin?: boolean            // dim everything outside the Ciliwung basin
  showUse?: boolean          // land-use layer
  preset?: Preset; rain?: Rain; measures?: Partial<Measures>
  time?: number; play?: boolean
  compare?: boolean          // also draw the Manggarai hydrograph for the green scenario
  rob?: { level: number; rate: number; years: number; tanggul: boolean }
}
export type Lesson = {
  key: string; title: string; short: string
  diagrams: ('infiltrasi' | 'profil' | 'rasional' | 'hidrograf' | 'mitigasi')[]; terms: TermKey[]; steps: Step[]; quiz: Question[]
}

const LEBAT: Rain = { mmPerHour: 20, hours: 3, where: 'semua' }
const HULU: Rain = { mmPerHour: 35, hours: 6, where: 'hulu' }
const HILIR: Rain = { mmPerHour: 35, hours: 6, where: 'hilir' }

export const lessons: Lesson[] = [
  {
    key: 'das', title: 'DAS dan Siklus Air', short: 'Hulu, tengah, hilir', diagrams: ['infiltrasi', 'profil'],
    terms: ['siklus', 'infiltrasi', 'limpasan', 'das', 'igir', 'hulu', 'polaaliran', 'ciliwung', 'gedepangrango', 'dem'],
    steps: [
      { title: 'Medan nyata Jabodetabek', view: 'das', mode: 'peta', tags: [
        { term: 'gedepangrango', label: 'Gunung api: hulu sungai', lon: 106.86, lat: -6.73, tone: 'volc' },
        { term: 'dem', label: 'Peta dari data ketinggian', lon: 106.62, lat: -6.5, tone: 'info' },
      ], text: 'Peta ini dibuat dari [[dem|data ketinggian]] radar SRTM: makin cokelat makin tinggi. Di selatan berdiri [[gedepangrango|Gede–Pangrango dan Salak]], di utara dataran rendah Jakarta yang menghadap Teluk Jakarta. Garis biru adalah sungai yang dihitung dari ketinggian itu: air selalu mengalir ke tempat yang lebih rendah.' },
      { title: 'Pola aliran sungai', view: 'das', mode: 'peta', tags: [
        { term: 'polaaliran', label: 'Radial dari puncak', lon: 107.04, lat: -6.70, tone: 'info' },
        { term: 'polaaliran', label: 'Paralel ke utara', lon: 106.78, lat: -6.3, tone: 'info' },
      ], text: 'Perhatikan bentuk susunan sungainya. Di sekitar gunung, sungai memancar ke segala arah: [[polaaliran|pola radial]]. Di dataran Bogor–Jakarta yang miring seragam ke utara, sungai-sungai mengalir hampir sejajar: pola paralel. Pola ini berguna untuk menebak bentuk medan dari peta sungai.' },
      { title: 'Satu corong: DAS Ciliwung', view: 'ciliwung', mode: 'peta', basin: true, tags: [
        { term: 'das', label: 'DAS Ciliwung', lon: 106.88, lat: -6.5, tone: 'info' },
        { term: 'igir', label: 'Igir: batas DAS', lon: 106.94, lat: -6.56, tone: 'info' },
        { term: 'ciliwung', label: 'Ciliwung', lon: 106.84, lat: -6.3, tone: 'info' },
      ], text: 'Semua hujan yang jatuh di wilayah terang ini akhirnya lewat Manggarai: itulah [[das|Daerah Aliran Sungai (DAS)]] Ciliwung. Batasnya adalah [[igir|igir]] (punggung bukit), bukan batas kota. DAS ini sempit dan memanjang, dari lereng Gede–Pangrango sampai Jakarta. Luasnya hasil hitungan peta ±330 km².' },
      { title: 'Hulu, tengah, hilir', view: 'ciliwung', mode: 'peta', basin: true, tags: [
        { term: 'hulu', label: 'Hulu: tangkapan air', lon: 106.95, lat: -6.70, tone: 'info' },
        { term: 'hulu', label: 'Tengah: Bogor–Depok', lon: 106.93, lat: -6.48, tone: 'info' },
        { term: 'hulu', label: 'Hilir: Jakarta', lon: 106.99, lat: -6.13, tone: 'info' },
      ], text: '[[hulu|Hulu]] yang curam di Puncak menangkap hujan; bagian tengah (Bogor–Depok) menyalurkannya; hilir (Jakarta) datar dan rendah sehingga air melambat dan mudah meluap. Profil di bawah dibuat dari data ketinggian yang sama: sungai turun ratusan meter di hulu, lalu hampir datar di Jakarta. Di hulu, hutan sangat penting karena [[infiltrasi|meresapkan]] air hujan.' },
    ],
    quiz: [
      { q: 'Batas sebuah DAS ditentukan oleh…', options: ['Batas wilayah kabupaten/kota', 'Igir atau punggung bukit pemisah aliran air', 'Jalan tol dan rel kereta', 'Garis pantai'], answer: 1, why: 'Batas DAS adalah garis pemisah air di punggung bukit (igir). Hujan di satu sisi igir mengalir ke sungai yang berbeda dari sisi lainnya, tanpa peduli batas administrasi.' },
      { q: 'Sungai yang memancar ke segala arah dari puncak gunung membentuk pola aliran…', options: ['Dendritik', 'Trellis', 'Radial sentrifugal', 'Annular'], answer: 2, why: 'Pola radial sentrifugal terbentuk di kerucut gunung api atau kubah: air mengalir menjauhi puncak ke segala arah, seperti di Gede–Pangrango.' },
      { q: 'Mengapa hutan di hulu penting untuk mencegah banjir di hilir?', options: ['Hutan menurunkan curah hujan', 'Tanah hutan menyerap lebih banyak air hujan sehingga limpasan berkurang', 'Hutan mempercepat aliran sungai ke laut', 'Hutan membuat sungai lebih lebar'], answer: 1, why: 'Tanah hutan gembur dan tertutup serasah, sehingga infiltrasi tinggi dan koefisien limpasan rendah. Air dilepas perlahan, bukan sekaligus ke sungai.' },
      { q: 'Bagian DAS yang lerengnya landai, rendah, dan menjadi tempat air mudah meluap adalah…', options: ['Hulu', 'Tengah', 'Hilir', 'Igir'], answer: 2, why: 'Hilir berada di dataran rendah yang datar. Aliran melambat dan air dari seluruh DAS berkumpul, sehingga paling rawan banjir.' },
    ],
  },
  {
    key: 'lahan', title: 'Tata Guna Lahan dan Limpasan', short: 'Koefisien C, hidrograf', diagrams: ['hidrograf', 'rasional'],
    terms: ['alihfungsi', 'koefisien', 'rasional', 'intensitas', 'hidrograf', 'waktutunda', 'debitpuncak', 'kapasitas'],
    steps: [
      { title: 'Hujan lebat di DAS yang masih hijau', view: 'ciliwung', mode: 'banjir', basin: true, showUse: true, preset: 'hijau', rain: LEBAT, time: 0, play: true, tags: [
        { term: 'intensitas', label: 'Hujan 20 mm/jam × 3 jam', lon: 106.68, lat: -6.45, tone: 'info' },
        { term: 'alihfungsi', label: 'Hijau: hutan & kebun', lon: 107.03, lat: -6.52, tone: 'info' },
      ], text: 'Mari menyimulasikan [[intensitas|hujan lebat]]: 20 mm per jam selama 3 jam merata di seluruh wilayah, ketika DAS Ciliwung masih banyak hutan dan kebun (merah = permukiman). Putar waktu dan amati sungai berubah warna. Grafik di bawah adalah [[hidrograf|hidrograf]] di tiga pos pengamatan.' },
      { title: 'Lahan yang sama, kini penuh bangunan', view: 'ciliwung', mode: 'banjir', basin: true, showUse: true, preset: 'padat', rain: LEBAT, time: 0, play: true, compare: true, tags: [
        { term: 'alihfungsi', label: 'Alih fungsi lahan', lon: 107.03, lat: -6.52, tone: 'quake' },
        { term: 'koefisien', label: 'C naik → limpasan naik', lon: 106.68, lat: -6.45, tone: 'info' },
      ], text: 'Hujannya sama persis, tetapi sebagian besar lahan sudah menjadi permukiman ([[alihfungsi|alih fungsi lahan]]). [[koefisien|Koefisien limpasan]] naik dari ±0,4 menjadi ±0,85, sehingga lebih banyak air langsung ke sungai dan lebih cepat. Bandingkan garis Manggarai dengan garis putus-putus (lahan hijau): [[debitpuncak|puncak]] lebih tinggi dan beberapa sungai melewati [[kapasitas|kapasitasnya]].' },
      { title: 'Waktu tunda', view: 'ciliwung', mode: 'banjir', basin: true, showUse: true, preset: 'padat', rain: { mmPerHour: 35, hours: 4, where: 'hulu' }, time: 0, play: true, tags: [
        { term: 'waktutunda', label: 'Puncak berpindah ke hilir', lon: 106.70, lat: -6.4, tone: 'info' },
        { term: 'katulampa', label: 'Katulampa naik duluan', lon: 106.70, lat: -6.62, tone: 'info' },
      ], text: 'Sekarang hujan hanya turun di Bogor–Puncak. Lihat hidrograf: puncak di Katulampa muncul lebih dulu, lalu di Depok, lalu Manggarai. Selang ini disebut [[waktutunda|waktu tunda]]. Di model ini, air dari Katulampa butuh sekitar 9 jam untuk sampai Manggarai; selang inilah yang dipakai untuk peringatan dini.' },
      { title: 'Coba sendiri', view: 'ciliwung', mode: 'banjir', basin: true, showUse: true, preset: 'hijau', rain: LEBAT, time: 0, tags: [
        { term: 'rasional', label: 'Q = 0,278 · C · I · A', lon: 106.68, lat: -6.45, tone: 'info' },
      ], text: 'Geser persentase permukiman di hulu, tengah, dan hilir, serta intensitas dan lama hujan. Coba temukan: bagian mana yang paling berpengaruh pada puncak di Manggarai? Di bawah ada kalkulator [[rasional|metode rasional]] untuk menghitung debit puncak dengan tangan, seperti di soal olimpiade.' },
    ],
    quiz: [
      { q: 'Sebuah DAS seluas 50 km² dengan C = 0,6 diguyur hujan 30 mm/jam. Debit puncak menurut metode rasional (Q = 0,278 · C · I · A) adalah sekitar…', options: ['25 m³/detik', '250 m³/detik', '900 m³/detik', '2.500 m³/detik'], answer: 1, why: 'Q = 0,278 × 0,6 × 30 × 50 = 250,2 m³/detik.' },
      { q: 'Dibandingkan sebelum urbanisasi, hidrograf setelah sebagian besar DAS menjadi permukiman biasanya…', options: ['Puncaknya lebih rendah dan datang lebih lambat', 'Puncaknya lebih tinggi dan datang lebih cepat', 'Tidak berubah karena hujannya sama', 'Puncaknya sama, hanya lebih lama'], answer: 1, why: 'Permukaan kedap air menaikkan koefisien limpasan dan mempercepat aliran lewat got, sehingga puncak lebih tinggi dan waktu tunda lebih pendek.' },
      { q: 'Nilai koefisien limpasan (C) yang paling besar dimiliki oleh…', options: ['Hutan lebat', 'Sawah', 'Kebun campuran', 'Kawasan perkotaan padat'], answer: 3, why: 'Atap, jalan, dan beton hampir tidak menyerap air sehingga C perkotaan padat ±0,7–0,95, jauh di atas hutan (±0,1–0,3).' },
      { q: 'Menurut kategori BMKG, hujan 120 mm dalam sehari termasuk hujan…', options: ['Sedang', 'Lebat', 'Sangat lebat', 'Ekstrem'], answer: 2, why: 'Kategori BMKG per hari: lebat 50–100 mm, sangat lebat 100–150 mm, ekstrem lebih dari 150 mm.' },
    ],
  },
  {
    key: 'kiriman', title: 'Banjir Kiriman dan Banjir Lokal', short: 'Katulampa sampai Manggarai', diagrams: ['hidrograf'],
    terms: ['banjirkiriman', 'banjirlokal', 'banjirluapan', 'banjirbandang', 'katulampa', 'posduga', 'manggarai', 'peringatandini', 'jakarta2007', 'jakarta2020', 'sentani2019'],
    steps: [
      { title: 'Hujan deras di Puncak, Jakarta cerah', view: 'ciliwung', mode: 'banjir', preset: 'padat', rain: HULU, time: 0, play: true, tags: [
        { term: 'banjirkiriman', label: 'Hujan 35 mm/jam di hulu', lon: 106.68, lat: -6.62, tone: 'quake' },
        { term: 'katulampa', label: 'Bendung Katulampa', lon: 106.70, lat: -6.56, tone: 'info' },
        { term: 'manggarai', label: 'Pintu Air Manggarai', lon: 106.95, lat: -6.27, tone: 'info' },
      ], text: 'Hujan sangat lebat 6 jam di Bogor–Puncak, sementara Jakarta tidak hujan sama sekali. Putar waktu: sungai di hulu memerah dulu, lalu gelombang banjir merambat ke utara. Inilah [[banjirkiriman|banjir kiriman]]. Kenaikan air di [[katulampa|Bendung Katulampa]] menjadi tanda bagi warga di hilir.' },
      { title: 'Air tiba di Jakarta', view: 'jakarta', mode: 'banjir', preset: 'padat', rain: HULU, time: 16, tags: [
        { term: 'banjirluapan', label: 'Luapan di bantaran Ciliwung', lon: 106.895, lat: -6.13, tone: 'quake' },
        { term: 'posduga', label: 'Pos Depok', lon: 106.74, lat: -6.37, tone: 'info' },
      ], text: 'Belasan jam setelah hujan mulai, puncak banjir sampai di Jakarta. Biru di peta adalah perkiraan genangan: tanah yang lebih rendah dari muka air sungai yang [[banjirluapan|meluap]]. Geser waktu maju-mundur dan perhatikan genangan bergeser dari selatan ke utara mengikuti gelombang banjir.' },
      { title: 'Hujan di Jakarta sendiri', view: 'jakarta', mode: 'banjir', preset: 'padat', rain: HILIR, time: 0, play: true, tags: [
        { term: 'banjirlokal', label: 'Banjir lokal', lon: 106.775, lat: -6.145, tone: 'quake' },
        { term: 'jakarta2020', label: '1 Januari 2020', lon: 106.74, lat: -6.3, tone: 'info' },
      ], text: 'Sekarang kebalikannya: hujan turun di Jakarta, tidak di hulu. Katulampa tetap tenang, tetapi sungai-sungai kecil di kota cepat penuh dan meluap: [[banjirlokal|banjir lokal]]. Banjir [[jakarta2020|1 Januari 2020]] terutama disebabkan hujan ekstrem seperti ini: 377 mm dalam sehari di Halim.' },
      { title: 'Ketika semuanya terjadi bersamaan', view: 'jakarta', mode: 'banjir', preset: 'padat', rain: { mmPerHour: 30, hours: 8, where: 'semua' }, time: 14, tags: [
        { term: 'jakarta2007', label: 'Februari 2007', lon: 106.74, lat: -6.3, tone: 'info' },
        { term: 'peringatandini', label: 'Peringatan dini', lon: 106.93, lat: -6.32, tone: 'info' },
      ], text: 'Banjir terbesar terjadi ketika hujan lebat turun di hulu dan di Jakarta sekaligus, seperti [[jakarta2007|banjir Februari 2007]]. Banjir kiriman datang saat sungai kota sudah penuh. [[peringatandini|Peringatan dini]] dari pos pantau memberi waktu beberapa jam untuk mengungsi. Jenis lain, [[banjirbandang|banjir bandang]], datang jauh lebih cepat di lereng curam.' },
    ],
    quiz: [
      { q: 'Warga Jakarta kebanjiran pada hari yang cerah setelah hujan lebat di Bogor pada malam sebelumnya. Jenis banjir ini disebut…', options: ['Banjir rob', 'Banjir lokal', 'Banjir kiriman', 'Banjir bandang'], answer: 2, why: 'Air berasal dari hujan di hulu (Bogor–Puncak) dan tiba di hilir beberapa jam kemudian, sehingga disebut banjir kiriman.' },
      { q: 'Mengapa tinggi muka air di Bendung Katulampa penting bagi warga Jakarta?', options: ['Katulampa adalah sumber air minum Jakarta', 'Kenaikannya memberi tanda beberapa jam sebelum banjir kiriman tiba di Jakarta', 'Katulampa mengatur pasang air laut', 'Katulampa menampung semua air hujan Jakarta'], answer: 1, why: 'Karena ada waktu tunda antara Katulampa dan Manggarai, kenaikan di Katulampa bisa dipakai sebagai peringatan dini.' },
      { q: 'Banjir yang datang tiba-tiba dengan arus deras membawa lumpur, batu, dan kayu di daerah berlereng curam disebut…', options: ['Banjir kiriman', 'Banjir bandang', 'Banjir rob', 'Genangan'], answer: 1, why: 'Banjir bandang terjadi cepat di lereng curam setelah hujan sangat lebat, misalnya di Sentani pada Maret 2019.' },
      { q: 'Banjir Jakarta 1 Januari 2020 terutama disebabkan oleh…', options: ['Tsunami', 'Hujan ekstrem lokal di Jakarta dan sekitarnya', 'Jebolnya Bendung Katulampa', 'Pasang laut tertinggi'], answer: 1, why: 'BMKG mencatat 377 mm hujan dalam sehari di Halim Perdanakusuma, hujan ekstrem lokal yang membuat sungai dan drainase kota meluap.' },
    ],
  },
  {
    key: 'mitigasi', title: 'Rob, Penurunan Tanah, dan Mitigasi', short: 'Pesisir dan solusi banjir', diagrams: ['mitigasi', 'hidrograf'],
    terms: ['rob', 'penurunantanah', 'tanggullaut', 'resapan', 'rth', 'situ', 'bendungan', 'kanal', 'normalisasi'],
    steps: [
      { title: 'Pesisir yang rendah', view: 'pesisir', mode: 'rob', rob: { level: 0.6, rate: 0, years: 0, tanggul: false }, tags: [
        { term: 'rob', label: 'Banjir rob', lon: 106.97, lat: -6.06, tone: 'quake' },
        { term: 'dem', label: 'Tanah rendah di pesisir', lon: 106.72, lat: -6.18, tone: 'info' },
      ], text: '[[rob|Banjir rob]] datang dari laut, bukan dari hujan. Biru tua adalah daratan yang lebih rendah daripada air pasang 0,6 m dan terhubung ke laut. Data ketinggian radar ini kasar dan tidak melihat tanggul yang sudah ada, jadi anggap ini gambaran wilayah yang rawan, bukan peta genangan resmi.' },
      { title: 'Tanah yang terus turun', view: 'pesisir', mode: 'rob', rob: { level: 0.6, rate: 8, years: 25, tanggul: false }, tags: [
        { term: 'penurunantanah', label: 'Penurunan tanah', lon: 106.80, lat: -6.17, tone: 'quake' },
      ], text: 'Pengambilan air tanah berlebihan membuat tanah di pesisir Jakarta [[penurunantanah|turun]], di beberapa titik pernah lebih dari 10 cm per tahun. Di sini pesisir diturunkan 8 cm per tahun selama 25 tahun (paling besar di dekat pantai). Geser tahunnya: wilayah yang terkena rob meluas jauh lebih cepat daripada kenaikan muka laut.' },
      { title: 'Tanggul laut', view: 'pesisir', mode: 'rob', rob: { level: 0.6, rate: 8, years: 25, tanggul: true }, tags: [
        { term: 'tanggullaut', label: 'Tanggul laut', lon: 106.97, lat: -6.06, tone: 'info' },
      ], text: '[[tanggullaut|Tanggul laut]] menahan pasang, tetapi daratan di belakangnya tetap lebih rendah dari laut. Air sungai dan hujan harus dipompa keluar, dan tanggul harus terus ditinggikan bila tanah terus turun. Karena itu menghentikan penyedotan air tanah sama pentingnya dengan membangun tanggul.' },
      { title: 'Mitigasi dari hulu sampai hilir', view: 'ciliwung', mode: 'banjir', basin: true, showUse: true, preset: 'padat', rain: HULU, time: 0, play: true, measures: { bendungan: true, resapan: true, kanal: true }, compare: true, tags: [
        { term: 'bendungan', label: 'Bendungan Ciawi & Sukamahi', lon: 107.03, lat: -6.56, tone: 'info' },
        { term: 'resapan', label: 'Sumur resapan', lon: 106.68, lat: -6.45, tone: 'info' },
        { term: 'kanal', label: 'Kanal & normalisasi', lon: 106.70, lat: -6.27, tone: 'info' },
      ], text: 'Ulangi banjir kiriman tadi dengan tiga upaya sekaligus: [[bendungan|bendungan kering]] di hulu, [[resapan|sumur resapan dan biopori]] di permukiman, serta [[kanal|kanal dan normalisasi]] di hilir. Matikan satu per satu di panel bawah dan lihat mana yang paling memangkas puncak di Manggarai. Tidak ada satu solusi tunggal: banjir harus ditangani se-DAS.' },
    ],
    quiz: [
      { q: 'Penyebab utama penurunan tanah di pesisir Jakarta adalah…', options: ['Gempa bumi', 'Pengambilan air tanah yang berlebihan', 'Kenaikan muka laut', 'Abrasi pantai'], answer: 1, why: 'Air tanah yang disedot terus-menerus membuat lapisan endapan memadat dan permukaan tanah turun. Beban bangunan dan pemadatan alami ikut berperan.' },
      { q: 'Menurut UU No. 26 Tahun 2007, ruang terbuka hijau kota minimal…', options: ['10% luas kota', '20% luas kota', '30% luas kota', '50% luas kota'], answer: 2, why: 'RTH minimal 30% luas kota, terdiri atas 20% RTH publik dan 10% RTH privat.' },
      { q: 'Bendungan Ciawi dan Sukamahi disebut bendungan kering karena…', options: ['Dibangun di daerah kering', 'Hanya menampung air saat banjir dan biasanya kosong', 'Airnya dipakai untuk irigasi musim kemarau', 'Tidak pernah dialiri air'], answer: 1, why: 'Bendungan kering (dry dam) tidak menyimpan air sepanjang tahun; ia menahan air saat debit tinggi untuk memangkas puncak banjir ke hilir.' },
      { q: 'Upaya mitigasi banjir yang bekerja dengan memperbesar infiltrasi di permukiman adalah…', options: ['Tanggul laut', 'Normalisasi sungai', 'Sumur resapan dan lubang biopori', 'Pompa air'], answer: 2, why: 'Sumur resapan dan biopori memasukkan air hujan ke dalam tanah sehingga limpasan berkurang. Tanggul, normalisasi, dan pompa mengatur air yang sudah menjadi limpasan.' },
    ],
  },
]
