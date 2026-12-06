import type { Question } from '../shared'
import type { MapTag, ViewKey } from './tsunami-map'
import type { ScenarioKey } from './tsunami-model'
import type { TermKey } from './glossary'

export type Step = {
  title: string; text: string; tags: (MapTag & { term: TermKey })[]
  view: ViewKey
  scenario?: ScenarioKey     // which tsunami to simulate (none = no wave)
  time?: number; play?: boolean
  iso?: boolean
  observed?: boolean         // show observed arrival times next to the model
}
export type Lesson = {
  key: string; title: string; short: string
  diagrams: ('birth' | 'speed' | 'shoaling' | 'free' | 'evac')[]; terms: TermKey[]; steps: Step[]; quiz: Question[]
}

export const lessons: Lesson[] = [
  {
    key: 'asal', title: 'Asal Tsunami', short: 'Megathrust, syarat, longsor', diagrams: ['birth'],
    terms: ['tsunami', 'megathrust', 'deformasi', 'syarat', 'longsor', 'vulkanik', 'aceh2004', 'flores1992', 'palu2018', 'krakatau1883'],
    steps: [
      { title: 'Indonesia: negeri tsunami', view: 'indonesia', tags: [
        { term: 'aceh2004', label: 'Aceh 2004', lon: 95.3, lat: 6.6, tone: 'quake' },
        { term: 'mentawai2010', label: 'Mentawai 2010', lon: 99.3, lat: -4.4, tone: 'quake' },
        { term: 'krakatau1883', label: 'Krakatau 1883', lon: 104.2, lat: -7.2, tone: 'quake' },
        { term: 'pangandaran2006', label: 'Pangandaran 2006', lon: 108.65, lat: -9.6, tone: 'quake' },
        { term: 'flores1992', label: 'Flores 1992', lon: 122.2, lat: -7.3, tone: 'quake' },
        { term: 'palu2018', label: 'Palu 2018', lon: 119.87, lat: 0.4, tone: 'quake' },
      ], text: 'Warna biru di peta adalah [[batimetri|kedalaman laut]] sungguhan: makin gelap, makin dalam. Label merah adalah [[tsunami|tsunami]] besar yang pernah melanda Indonesia. Hampir semuanya berada di dekat zona tempat lempeng menunjam, yaitu di sepanjang palung yang terlihat sebagai biru tua di barat Sumatra dan selatan Jawa.' },
      { title: 'Dasar laut terangkat', view: 'indonesia', tags: [
        { term: 'megathrust', label: 'Megathrust Sunda', lon: 101.5, lat: -7.6, tone: 'kon' },
        { term: 'megathrust', label: 'Megathrust Jawa', lon: 111, lat: -10.8, tone: 'kon' },
      ], text: 'Lihat animasi di bawah peta. Di [[megathrust|megathrust]], lempeng saling mengunci selama ratusan tahun. Saat kuncian lepas, lempeng atas melenting dan [[deformasi|dasar laut terangkat]] beberapa meter. Seluruh kolom air di atasnya ikut terangkat, lalu menyebar ke dua arah sebagai tsunami.' },
      { title: 'Tidak semua gempa laut', view: 'indonesia', tags: [
        { term: 'syarat', label: 'Dangkal · M ≥ 7 · sesar naik/turun', lon: 104, lat: 3.2, tone: 'info' },
      ], text: 'Gempa di laut baru berpotensi tsunami bila memenuhi beberapa [[syarat|syarat]]: pusatnya di bawah laut, dangkal (kurang dari ±70 km), magnitudonya besar (umumnya M 7 ke atas), dan dasar lautnya bergeser naik atau turun. Gempa dalam atau bersesar mendatar jarang menimbulkan tsunami besar.' },
      { title: 'Tanpa gempa pun bisa', view: 'sunda', scenario: 'selatsunda', time: 0, tags: [
        { term: 'selatsunda2018', label: 'Anak Krakatau', lon: 105.42, lat: -5.86, tone: 'volc' },
        { term: 'krakatau1883', label: 'Krakatau 1883', lon: 105.0, lat: -6.45, tone: 'quake' },
      ], text: 'Tsunami juga bisa dipicu [[longsor|longsor]] dan [[vulkanik|gunung api]]. Pada malam 22 Desember 2018, lereng Anak Krakatau runtuh ke laut. Tsunaminya menghantam pantai Banten dan Lampung tanpa didahului gempa, sehingga tidak ada peringatan. Pada 1883, letusan Krakatau di tempat yang sama menewaskan sekitar 36.000 orang.' },
    ],
    quiz: [
      { q: 'Gempa yang paling mungkin memicu tsunami adalah…', options: ['M6,0, kedalaman 300 km, di darat', 'M7,8, kedalaman 20 km, sesar naik di bawah laut', 'M7,5, kedalaman 150 km, di bawah laut'], answer: 1, why: 'Dangkal, besar, dan menggeser dasar laut secara vertikal.' },
      { q: 'Tsunami Selat Sunda 2018 berbeda dengan Aceh 2004 karena…', options: ['Dipicu longsoran gunung api, bukan gempa', 'Terjadi di Samudra Pasifik', 'Gelombangnya tidak mencapai daratan'], answer: 0, why: 'Lereng Anak Krakatau runtuh ke laut.' },
      { q: 'Tsunami terjadi karena…', options: ['Angin kencang di permukaan laut', 'Kolom air laut terdorong naik atau turun secara tiba-tiba', 'Gaya tarik bulan'], answer: 1, why: 'Ombak biasa dibangkitkan angin, pasang surut oleh bulan; tsunami oleh perpindahan kolom air.' },
    ],
  },
  {
    key: 'cepat', title: 'Secepat Pesawat Jet', short: 'c = √(g·d), Aceh 2004', diagrams: ['speed'],
    terms: ['kecepatan', 'batimetri', 'panjanggelombang', 'isokron', 'refraksi', 'paparan', 'tsunamijauh', 'tsunamilokal', 'aceh2004'],
    steps: [
      { title: '30 menit pertama', view: 'hindia', scenario: 'aceh', time: 30, play: true, tags: [
        { term: 'aceh2004', label: 'Aceh 2004 · M9,1', lon: 99, lat: 9.5, tone: 'quake' },
      ], text: 'Ini simulasi [[aceh2004|tsunami 26 Desember 2004]]. Garis merah putus-putus adalah patahan sepanjang ±1.300 km. Tekan tombol putar. Dalam 30 menit, tsunami sudah menghantam Banda Aceh: inilah [[tsunamilokal|tsunami lokal]]. Pita merah adalah muka gelombang; daerah jingga sudah dilewati gelombang.' },
      { title: 'Laut dalam = cepat', view: 'hindia', scenario: 'aceh', time: 120, iso: true, tags: [
        { term: 'kecepatan', label: 'Samudra dalam: ±700 km/jam', lon: 86, lat: -2, tone: 'info' },
        { term: 'paparan', label: 'Selat Malaka dangkal: lambat', lon: 100.5, lat: 4.2, tone: 'info' },
      ], text: 'Kecepatan tsunami hanya bergantung pada kedalaman laut: [[kecepatan|c = √(g · d)]]. Di Samudra Hindia yang dalamnya ±4.000 m, kecepatannya ±700 km/jam, secepat pesawat jet. Di [[paparan|paparan]] yang dangkal, ia melambat. Garis hijau tua adalah [[isokron|isokron]] tiap 1 jam: perhatikan garisnya merapat di laut dangkal.' },
      { title: 'Menyeberangi samudra', view: 'hindia', scenario: 'aceh', time: 450, iso: true, observed: true, tags: [
        { term: 'tsunamijauh', label: 'Somalia: ±7 jam', lon: 55, lat: 8, tone: 'info' },
      ], text: 'Dua jam kemudian tsunami tiba di Sri Lanka dan India, lalu tujuh jam kemudian di pantai Afrika: inilah [[tsunamijauh|tsunami jauh]]. Bandingkan waktu tiba hasil model dengan yang tercatat pada 2004 di tabel bawah peta. Modelnya cukup dekat, padahal hanya memakai rumus c = √(g · d) dan peta [[batimetri|batimetri]].' },
      { title: 'Panjang, rendah, tak terasa', view: 'hindia', scenario: 'aceh', time: 200, tags: [
        { term: 'panjanggelombang', label: 'Panjang gelombang > 100 km', lon: 75, lat: -8, tone: 'info' },
        { term: 'refraksi', label: 'Muka gelombang membelok', lon: 70, lat: 12, tone: 'info' },
      ], text: 'Di laut lepas, [[panjanggelombang|panjang gelombang]] tsunami bisa lebih dari 100 km dan tingginya hanya puluhan cm, sehingga kapal di tengah laut tidak merasakannya. Perhatikan juga bentuk muka gelombang yang tidak bulat: ia [[refraksi|membelok]] mengikuti kedalaman laut.' },
    ],
    quiz: [
      { q: 'Kecepatan tsunami di laut sedalam 4.000 m (g = 10 m/s²) sekitar…', options: ['20 m/s', '200 m/s', '2.000 m/s'], answer: 1, why: '√(10 × 4.000) = √40.000 = 200 m/s ≈ 720 km/jam.' },
      { q: 'Tsunami bergerak paling lambat di…', options: ['Palung laut dalam', 'Laut dangkal dekat pantai', 'Tengah samudra'], answer: 1, why: 'c = √(g·d): makin dangkal, makin lambat.' },
      { q: 'Garis isokron pada peta waktu tiba tsunami merapat menandakan…', options: ['Tsunami bergerak lambat (laut dangkal)', 'Tsunami bergerak cepat', 'Tsunami berhenti'], answer: 0, why: 'Jarak yang ditempuh dalam selang waktu yang sama lebih pendek.' },
    ],
  },
  {
    key: 'pantai', title: 'Sampai di Pantai', short: 'Shoaling, run-up, tanda alam', diagrams: ['shoaling'],
    terms: ['shoaling', 'hukumgreen', 'runup', 'surut', 'teluk', 'tsunamigempa', 'pangandaran2006', 'selatsunda2018', 'palu2018', 'mentawai2010'],
    steps: [
      { title: 'Makin dangkal, makin tinggi', view: 'jawa', scenario: 'pangandaran', time: 25, play: true, tags: [
        { term: 'pangandaran2006', label: 'Pangandaran 2006 · M7,7', lon: 107.4, lat: -10.2, tone: 'quake' },
      ], text: 'Ini simulasi [[pangandaran2006|tsunami Pangandaran 2006]]. Lihat animasi di bawah peta: saat tsunami masuk ke laut dangkal, ia melambat, gelombangnya memendek, dan tingginya bertambah. Proses ini disebut [[shoaling|pendangkalan (shoaling)]], dan bisa diperkirakan dengan [[hukumgreen|hukum Green]].' },
      { title: 'Air naik ke daratan', view: 'jawa', scenario: 'pangandaran', time: 60, iso: true, tags: [
        { term: 'runup', label: 'Run-up', lon: 108.65, lat: -7.25, tone: 'info' },
      ], text: 'Di pantai, air terus terdorong naik ke daratan. Ketinggian tertinggi yang dicapai air disebut [[runup|run-up]], dan bisa jauh lebih tinggi dari gelombang di laut. Garis isokron di peta ini tiap 10 menit: dalam waktu kurang dari satu jam, tsunami sudah menyapu sepanjang pantai selatan Jawa Barat dan Jawa Tengah.' },
      { title: 'Gempa terasa lemah, tsunami besar', view: 'jawa', scenario: 'pangandaran', time: 60, tags: [
        { term: 'tsunamigempa', label: 'Guncangan lemah!', lon: 108.2, lat: -6.4, tone: 'kon' },
      ], text: 'Gempa Pangandaran adalah [[tsunamigempa|gempa tsunami]]: patahan bergerak lambat sehingga guncangannya terasa lemah di pantai. Banyak orang tidak mengungsi, dan lebih dari 600 orang meninggal. Pelajarannya: walaupun gempa terasa kecil, peringatan resmi tetap harus diikuti.' },
      { title: 'Laut surut: tanda bahaya', view: 'sunda', scenario: 'selatsunda', time: 20, play: true, tags: [
        { term: 'surut', label: 'Laut surut? Lari!', lon: 106.2, lat: -6.3, tone: 'kon' },
      ], text: 'Kadang yang tiba lebih dulu adalah lembah gelombang, sehingga [[surut|laut surut tiba-tiba]]. Itu tanda tsunami sudah dekat, bukan kesempatan memungut ikan. Simulasi ini [[selatsunda2018|Selat Sunda 2018]]: dari Anak Krakatau, gelombang mencapai pantai Banten dan Lampung dalam hitungan menit.' },
      { title: 'Teluk memperbesar gelombang', view: 'indonesia', tags: [
        { term: 'palu2018', label: 'Teluk Palu 2018', lon: 119.87, lat: -0.4, tone: 'quake' },
        { term: 'teluk', label: 'Teluk sempit memusatkan energi', lon: 116, lat: 1.6, tone: 'info' },
      ], text: 'Bentuk pantai juga berpengaruh. [[teluk|Teluk]] yang menyempit memusatkan energi gelombang. Di [[palu2018|Teluk Palu 2018]], tsunami tiba hanya beberapa menit setelah gempa, dan diduga diperbesar oleh longsor bawah laut. Teluk ini terlalu sempit untuk peta batimetri kita, sehingga tidak disimulasikan.' },
    ],
    quiz: [
      { q: 'Saat tsunami memasuki perairan dangkal, yang terjadi adalah…', options: ['Kecepatan naik, tinggi turun', 'Kecepatan turun, tinggi naik', 'Kecepatan dan tinggi tetap'], answer: 1, why: 'Shoaling: melambat, memendek, dan meninggi.' },
      { q: 'Menurut hukum Green, tsunami 1 m di kedalaman 4.000 m akan menjadi sekitar… di kedalaman 250 m.', options: ['1 m', '2 m', '16 m'], answer: 1, why: '(4.000/250)^¼ = 16^¼ = 2, jadi 1 m × 2 = 2 m.' },
      { q: 'Tindakan yang tepat saat melihat air laut surut tiba-tiba adalah…', options: ['Mendekat untuk melihat dasar laut', 'Segera lari menjauhi pantai ke tempat tinggi', 'Menunggu gelombang pertama datang'], answer: 1, why: 'Laut surut adalah tanda alam tsunami akan datang.' },
    ],
  },
  {
    key: 'siaga', title: 'Peringatan & Mitigasi', short: 'Coba sendiri, InaTEWS, 20-20-20', diagrams: ['free', 'evac'],
    terms: ['inatews', 'buoy', 'evakuasimandiri', 'evakuasivertikal', 'tsunamilokal', 'smong', 'greenbelt', 'tanggul', 'mentawai2010'],
    steps: [
      { title: 'Coba sendiri: berapa menit?', view: 'indonesia', scenario: 'bebas', time: 90, iso: true, tags: [
        { term: 'mentawai2010', label: 'Mentawai 2010', lon: 99.0, lat: -4.4, tone: 'quake' },
      ], text: 'Sekarang giliranmu. Klik di mana saja di laut untuk menaruh gempa pemicu tsunami. Simulasi langsung menghitung waktu tiba di 12 kota pantai (tabel di bawah peta). Mulai dari lokasi gempa [[mentawai2010|Mentawai 2010]]. Coba juga selatan Jawa, Laut Banda, atau utara Papua, lalu perhatikan kota mana yang hanya punya waktu beberapa menit.' },
      { title: 'Peringatan dini: 5 menit', view: 'indonesia', scenario: 'bebas', time: 90, iso: true, tags: [
        { term: 'inatews', label: 'BMKG: peringatan ±5 menit', lon: 106.8, lat: -3.2, tone: 'info' },
        { term: 'buoy', label: 'Tide gauge & buoy', lon: 98.3, lat: -6.8, tone: 'info' },
      ], text: '[[inatews|InaTEWS]] milik BMKG menargetkan peringatan dini tsunami dalam sekitar 5 menit setelah gempa, lalu memastikannya dengan [[buoy|tide gauge dan buoy]]. Untuk kota yang waktu tibanya kurang dari 10–20 menit, itu sangat mepet. Karena itu, di pantai yang dekat sumber gempa, guncangan itu sendiri adalah peringatannya.' },
      { title: 'Evakuasi mandiri: 20-20-20', view: 'indonesia', scenario: 'bebas', time: 90, iso: true, tags: [
        { term: 'smong', label: 'Smong (Simeulue)', lon: 95.9, lat: 2.6, tone: 'info' },
        { term: 'evakuasivertikal', label: 'TES di Padang', lon: 100.35, lat: -1.6, tone: 'info' },
      ], text: 'Ingat [[evakuasimandiri|20-20-20]]: gempa terasa 20 detik atau lebih → dalam 20 menit → menuju tempat setinggi minimal 20 m. Bila tidak ada bukit, naik ke [[evakuasivertikal|tempat evakuasi sementara]]. Warga Simeulue selamat pada 2004 berkat cerita turun-temurun [[smong|smong]]. Pelindung tambahan: [[greenbelt|sabuk hijau]] dan [[tanggul|tata ruang pantai]].' },
    ],
    quiz: [
      { q: 'Lembaga yang mengeluarkan peringatan dini tsunami di Indonesia adalah…', options: ['BMKG', 'PVMBG', 'BPS'], answer: 0, why: 'BMKG mengoperasikan InaTEWS sejak 2008.' },
      { q: 'Pedoman 20-20-20 berarti…', options: ['Gempa ≥ 20 detik → evakuasi dalam 20 menit → ke tempat ≥ 20 m', 'Tunggu 20 menit setelah gempa lalu kembali ke rumah', 'Tsunami tiba 20 menit setelah 20 kali gempa'], answer: 0, why: 'Pedoman evakuasi mandiri untuk tsunami lokal.' },
      { q: 'Mengapa warga pantai barat Sumatra harus mengungsi tanpa menunggu sirene?', options: ['Sirene di sana tidak berbunyi', 'Tsunami lokal bisa tiba hanya beberapa menit setelah gempa', 'Tsunami selalu lebih kecil di sana'], answer: 1, why: 'Sumber gempa sangat dekat dengan pantai.' },
    ],
  },
]
