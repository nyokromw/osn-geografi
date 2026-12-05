import type { Question } from '../shared'
import type { BoundaryKind, Layers, MapTag, ViewKey } from './tectonic-map'
import type { SectionKind } from './diagrams'
import type { TermKey } from './glossary'

export type Step = {
  title: string; text: string; tags: (MapTag & { term: TermKey })[]
  layers?: Partial<Layers>; focus?: BoundaryKind | 'all'; section?: SectionKind; minMag?: number
}
export type Lesson = {
  key: string; title: string; short: string; view: ViewKey; layers: Layers
  diagrams: ('layers' | 'section' | 'benioff')[]; terms: TermKey[]; steps: Step[]; quiz: Question[]
}

const platesWorld: Step['tags'] = [
  { term: 'pasifik', label: 'Lempeng Pasifik', lon: -140, lat: -8, tone: 'plate' },
  { term: 'eurasia', label: 'Lempeng Eurasia', lon: 90, lat: 55, tone: 'plate' },
  { term: 'indoaustralia', label: 'Lempeng Indo-Australia', lon: 100, lat: -30, tone: 'plate' },
  { term: 'sunda', label: 'Sunda', lon: 108, lat: 6, tone: 'plate' },
  { term: 'filipina', label: 'Laut Filipina', lon: 134, lat: 18, tone: 'plate' },
  { term: 'nazca', label: 'Nazca', lon: -95, lat: -20, tone: 'plate' },
  { term: 'amerikautara', label: 'Amerika Utara', lon: -100, lat: 48, tone: 'plate' },
  { term: 'amerikaselatan', label: 'Amerika Selatan', lon: -56, lat: -12, tone: 'plate' },
  { term: 'afrika', label: 'Afrika', lon: 25, lat: -14, tone: 'plate' },
  { term: 'antarktika', label: 'Antarktika', lon: 70, lat: -57, tone: 'plate' },
  { term: 'arab', label: 'Arab', lon: 46, lat: 24, tone: 'plate' },
]

export const lessons: Lesson[] = [
  {
    key: 'dasar', title: 'Lempeng & Isi Bumi', short: 'Lapisan bumi, lempeng, penggeraknya', view: 'dunia',
    layers: { plates: true, bounds: true, quakes: false, volcanoes: false }, diagrams: ['layers'],
    terms: ['lempeng', 'litosfer', 'astenosfer', 'kerak', 'mantel', 'intiluar', 'intidalam', 'konveksi', 'gayapenggerak', 'wegener', 'pangea'],
    steps: [
      { title: 'Kulit bumi retak-retak', tags: platesWorld, focus: 'all',
        text: 'Lapisan terluar bumi yang kaku ([[litosfer|litosfer]]) tidak utuh. Ia terpecah menjadi kepingan yang disebut [[lempeng|lempeng tektonik]]. Setiap warna di peta adalah satu lempeng menurut data ilmiah PB2002, dan garis berwarna adalah batasnya (arti warnanya dibahas di Bab 2). Klik nama lempeng untuk mengenalnya.' },
      { title: 'Apa yang ada di bawahnya?', tags: platesWorld,
        text: 'Lihat diagram di bawah peta. Di bawah [[kerak|kerak]] ada [[mantel|mantel]]. Bagian atas mantel yang plastis, yaitu [[astenosfer|astenosfer]], menjadi "landasan licin" tempat lempeng bergerak. Di pusat bumi ada [[intiluar|inti luar yang cair]] dan [[intidalam|inti dalam yang padat]].' },
      { title: 'Kenapa lempeng bisa bergerak?', tags: platesWorld,
        text: 'Panas dari inti membuat mantel berputar sangat lambat; inilah [[konveksi|arus konveksi]]. Selain itu ada [[gayapenggerak|tarikan dan dorongan lempeng]]: ujung lempeng yang menunjam ke mantel ikut menarik sisa lempengnya.' },
      { title: 'Seberapa cepat?', tags: [
        { term: 'epr', label: 'Punggungan Pasifik Timur: >15 cm/tahun', lon: -112, lat: -18, tone: 'div' },
        { term: 'atlantik', label: 'Punggungan Tengah Atlantik: 2–5 cm/tahun', lon: -38, lat: 28, tone: 'div' },
      ], text: 'Lempeng bergerak hanya beberapa sentimeter per tahun, kira-kira secepat kuku tumbuh. Namun dalam jutaan tahun, gerakan ini bisa membuka samudra dan mengangkat pegunungan. Bandingkan [[epr|Punggungan Pasifik Timur]] yang cepat dengan [[atlantik|Punggungan Tengah Atlantik]] yang lambat.' },
      { title: 'Dari Wegener sampai tektonik lempeng', tags: [
        { term: 'wegener', label: 'Pantai Amerika Selatan–Afrika cocok', lon: -22, lat: -8, tone: 'info' },
      ], text: 'Pada 1912, [[wegener|Alfred Wegener]] melihat pantai Amerika Selatan dan Afrika cocok seperti puzzle. Ia menyimpulkan benua dulu menyatu dalam superbenua [[pangea|Pangea]]. Teorinya baru diterima pada 1960-an setelah ditemukan pemekaran dasar laut.' },
    ],
    quiz: [
      { q: 'Lapisan plastis tempat lempeng bergerak di atasnya adalah…', options: ['Astenosfer', 'Inti luar', 'Kerak samudra'], answer: 0,
        why: 'Astenosfer (sekitar 100–350 km) panas dan plastis, sehingga litosfer yang kaku bisa bergerak di atasnya.' },
      { q: 'Bukti bahwa inti luar bumi berwujud cair adalah…', options: ['Suhunya lebih rendah dari mantel', 'Gelombang S tidak bisa merambat melaluinya', 'Banyak gunung api di atasnya'], answer: 1,
        why: 'Gelombang S (gelombang geser) tidak dapat merambat di zat cair, sehingga terbentuk zona bayangan gelombang S.' },
      { q: 'Gaya penggerak lempeng yang dianggap paling besar adalah…', options: ['Rotasi bumi', 'Gaya tarik bulan', 'Tarikan lempeng yang menunjam (slab pull)'], answer: 2,
        why: 'Ujung lempeng yang dingin dan berat tenggelam ke mantel dan menarik sisa lempengnya. Lempeng dengan zona subduksi panjang bergerak paling cepat.' },
    ],
  },
  {
    key: 'batas', title: 'Tiga Jenis Batas', short: 'Divergen, konvergen, transform', view: 'dunia',
    layers: { plates: false, bounds: true, quakes: false, volcanoes: false }, diagrams: ['section'],
    terms: ['divergen', 'mor', 'rift', 'konvergen', 'subduksi', 'palung', 'busurvulkanik', 'kolisi', 'transform', 'atlantik', 'afrikatimur', 'andes', 'himalaya', 'sanandreas', 'mariana'],
    steps: [
      { title: 'Divergen: saling menjauh', focus: 'divergen', section: 'divergen', tags: [
        { term: 'atlantik', label: 'Punggungan Tengah Atlantik', lon: -38, lat: 28, tone: 'div' },
        { term: 'afrikatimur', label: 'Lembah Retakan Afrika Timur', lon: 37, lat: 2, tone: 'div' },
        { term: 'epr', label: 'Punggungan Pasifik Timur', lon: -112, lat: -18, tone: 'div' },
      ], text: 'Garis oranye adalah batas [[divergen|divergen]]: dua lempeng saling menjauh, magma naik, dan kerak baru terbentuk. Di laut terbentuk [[mor|punggung tengah samudra]], sedangkan di darat terbentuk [[rift|lembah retakan]]. Lihat animasi penampang di bawah peta. Garis oranye pendek di daratan Asia adalah batas lempeng-lempeng mikro dalam model PB2002 yang gerakannya lambat.' },
      { title: 'Konvergen: samudra menunjam', focus: 'konvergen', section: 'subduksi', tags: [
        { term: 'andes', label: 'Andes', lon: -72, lat: -22, tone: 'kon' },
        { term: 'palungjawa', label: 'Palung Sunda', lon: 104, lat: -12, tone: 'kon' },
        { term: 'mariana', label: 'Palung Mariana', lon: 150, lat: 15, tone: 'kon' },
      ], text: 'Garis merah adalah batas [[konvergen|konvergen]]. Bila lempeng samudra yang berat bertemu lempeng lain, ia menunjam ([[subduksi|subduksi]]). Akibatnya terbentuk [[palung|palung laut]], gempa, dan [[busurvulkanik|busur gunung api]]. Indonesia adalah contoh nyata.' },
      { title: 'Konvergen: benua bertabrakan', focus: 'konvergen', section: 'kolisi', tags: [
        { term: 'himalaya', label: 'Himalaya', lon: 84, lat: 31, tone: 'kon' },
      ], text: 'Bila dua lempeng benua bertemu, keduanya sama ringan sehingga tidak ada yang menunjam. Kerak terlipat dan menebal, membentuk pegunungan tertinggi di dunia. Inilah [[kolisi|tumbukan benua]], contohnya [[himalaya|Himalaya]].' },
      { title: 'Transform: berpapasan', focus: 'transform', section: 'transform', tags: [
        { term: 'sanandreas', label: 'Sesar San Andreas', lon: -122, lat: 36, tone: 'tra' },
        { term: 'transform', label: 'Sesar transform memotong punggungan', lon: -25, lat: -2, tone: 'tra' },
      ], text: 'Garis hijau adalah batas [[transform|transform]]: lempeng bergeser mendatar tanpa menambah atau menghancurkan kerak. Contohnya [[sanandreas|Sesar San Andreas]]. Perhatikan juga punggung tengah samudra yang "patah-patah" karena dipotong banyak sesar transform.' },
      { title: 'Lihat semuanya sekaligus', focus: 'all', section: 'subduksi', tags: [
        { term: 'divergen', label: 'Divergen', lon: -30, lat: 50, tone: 'div' },
        { term: 'konvergen', label: 'Konvergen', lon: -80, lat: -32, tone: 'kon' },
        { term: 'transform', label: 'Transform', lon: -128, lat: 42, tone: 'tra' },
      ], text: 'Sekarang ketiga warna tampil bersama. Coba temukan polanya: batas [[divergen|divergen]] banyak di tengah samudra, batas [[konvergen|konvergen]] di tepi benua dan busur kepulauan, dan [[transform|transform]] memotong punggungan. Ganti jenis penampang dengan tombol di atas diagram.' },
    ],
    quiz: [
      { q: 'Jenis batas lempeng di Punggungan Tengah Atlantik adalah…', options: ['Konvergen', 'Divergen', 'Transform'], answer: 1,
        why: 'Lempeng Amerika menjauh dari Eurasia–Afrika, dan kerak samudra baru terbentuk di punggungan.' },
      { q: 'Mengapa tumbukan India–Eurasia tidak membentuk palung dalam dan busur gunung api?', options: ['Keduanya lempeng benua yang ringan sehingga tidak menunjam', 'Karena terletak di daerah dingin', 'Karena lempengnya diam'], answer: 0,
        why: 'Kerak benua ringan dan sulit menunjam, sehingga kerak terlipat dan menebal menjadi pegunungan lipatan.' },
      { q: 'Sesar San Andreas termasuk batas…', options: ['Divergen', 'Konvergen', 'Transform'], answer: 2,
        why: 'Lempeng Pasifik dan Amerika Utara bergeser mendatar saling berpapasan.' },
    ],
  },
  {
    key: 'gempa', title: 'Gempa Bumi', short: 'Cincin Api, kedalaman, zona Benioff', view: 'dunia',
    layers: { plates: false, bounds: true, quakes: true, volcanoes: false }, diagrams: ['benioff'],
    terms: ['cincinapi', 'hiposenter', 'kedalaman', 'benioff', 'magnitudo', 'megathrust', 'tsunami', 'aceh2004', 'tohoku2011', 'chile2010'],
    steps: [
      { title: 'Gempa menandai batas lempeng', minMag: 5.5, focus: 'all', tags: [
        { term: 'cincinapi', label: 'Cincin Api Pasifik', lon: -165, lat: 22, tone: 'quake' },
      ], text: 'Setiap titik adalah gempa asli berkekuatan M5,5 ke atas sejak 1990 (data USGS). Hampir semuanya berada di batas lempeng. Perhatikan sabuk berbentuk tapal kuda di sekeliling Samudra Pasifik, yaitu [[cincinapi|Cincin Api Pasifik]]. Arahkan kursor ke titik untuk melihat detailnya.' },
      { title: 'Dangkal, menengah, dalam', minMag: 5.5, tags: [
        { term: 'kedalaman', label: 'Gempa dalam (titik biru)', lon: -176, lat: -24, tone: 'quake' },
        { term: 'kedalaman', label: 'Gempa dalam (titik biru)', lon: 128, lat: -7, tone: 'quake' },
      ], text: 'Titik asal gempa di dalam bumi disebut [[hiposenter|hiposenter]]. Warna titik menunjukkan [[kedalaman|kedalamannya]]: merah dangkal, kuning menengah, biru dalam. Gempa dalam hanya muncul di dekat zona subduksi, misalnya di Tonga–Fiji dan Laut Banda.' },
      { title: 'Jejak lempeng yang menunjam', minMag: 5.5, tags: [
        { term: 'palungjawa', label: 'Palung Sunda', lon: 104, lat: -12, tone: 'kon' },
      ], text: 'Lihat diagram di bawah peta: gempa-gempa asli di bawah Jawa digambar menurut kedalamannya. Titik-titiknya membentuk garis miring dari [[palungjawa|palung]] ke arah utara. Inilah [[benioff|zona Wadati–Benioff]], "foto rontgen" Lempeng Indo-Australia yang sedang menunjam.' },
      { title: 'Magnitudo: setiap angka 32× lebih kuat', minMag: 7, tags: [
        { term: 'aceh2004', label: 'Aceh 2004 M9,1', lon: 95.98, lat: 3.29, tone: 'quake' },
        { term: 'tohoku2011', label: 'Tohoku 2011 M9,1', lon: 142.37, lat: 38.3, tone: 'quake' },
        { term: 'chile2010', label: 'Chili 2010 M8,8', lon: -72.9, lat: -36.12, tone: 'quake' },
      ], text: 'Sekarang hanya gempa M7 ke atas yang ditampilkan. Naik 1 angka [[magnitudo|magnitudo]] berarti energinya sekitar 32× lebih besar, jadi M9 kira-kira 1.000× lebih dahsyat daripada M7. Coba ganti batas magnitudo pada tombol di atas peta.' },
      { title: 'Megathrust dan tsunami', minMag: 7.5, tags: [
        { term: 'aceh2004', label: 'Aceh 2004 M9,1', lon: 95.98, lat: 3.29, tone: 'quake' },
        { term: 'tohoku2011', label: 'Tohoku 2011 M9,1', lon: 142.37, lat: 38.3, tone: 'quake' },
        { term: 'chile2010', label: 'Chili 2010 M8,8', lon: -72.9, lat: -36.12, tone: 'quake' },
      ], text: 'Gempa terbesar hampir selalu terjadi di zona subduksi. Lempeng yang tersangkut tiba-tiba lepas, yaitu gempa [[megathrust|megathrust]], dan dasar laut terangkat sehingga memicu [[tsunami|tsunami]]. Klik label gempa untuk membaca kisahnya.' },
    ],
    quiz: [
      { q: 'Gempa dalam (lebih dari 300 km) hanya terjadi di…', options: ['Punggung tengah samudra', 'Zona subduksi', 'Sesar transform'], answer: 1,
        why: 'Hanya di zona subduksi ada lempeng dingin dan kaku yang tenggelam jauh ke mantel dan masih bisa patah.' },
      { q: 'Energi gempa M8 dibandingkan gempa M6 kira-kira…', options: ['2× lebih besar', '20× lebih besar', '1.000× lebih besar'], answer: 2,
        why: 'Setiap kenaikan 1 magnitudo ≈ 32× energi, sehingga 2 angka ≈ 32 × 32 ≈ 1.000×.' },
      { q: 'Pada penampang di bawah Jawa, gempa makin dalam ke arah…', options: ['Utara (ke daratan Jawa dan Laut Jawa)', 'Selatan (ke Samudra Hindia)', 'Tidak ada pola'], answer: 0,
        why: 'Lempeng Indo-Australia menunjam dari selatan ke utara, sehingga hiposenter makin dalam ke arah utara.' },
    ],
  },
  {
    key: 'indonesia', title: 'Tektonik Indonesia', short: 'Tiga lempeng, busur gunung api, gempa bersejarah', view: 'indonesia',
    layers: { plates: true, bounds: true, quakes: true, volcanoes: true }, diagrams: ['benioff'],
    terms: ['indoaustralia', 'sunda', 'pasifik', 'filipina', 'paparan', 'palungjawa', 'busurvulkanik', 'gunungapiindonesia', 'busurbanda', 'sesarsumatra', 'palukoro', 'krakatau', 'tambora', 'toba', 'merapi', 'aceh2004', 'nias2005', 'padang2009', 'mentawai2010', 'yogya2006', 'palu2018', 'lombok2018'],
    steps: [
      { title: 'Pertemuan tiga lempeng besar', minMag: 5.5, layers: { quakes: false, volcanoes: false }, focus: 'all', tags: [
        { term: 'sunda', label: 'Lempeng Sunda (Eurasia)', lon: 108, lat: 5.5, tone: 'plate' },
        { term: 'indoaustralia', label: 'Lempeng Indo-Australia', lon: 100, lat: -11.2, tone: 'plate' },
        { term: 'pasifik', label: 'Lempeng Pasifik', lon: 139, lat: 5, tone: 'plate' },
        { term: 'filipina', label: 'Lempeng Laut Filipina', lon: 131, lat: 7.8, tone: 'plate' },
        { term: 'paparan', label: 'Paparan Sunda', lon: 107.5, lat: -3.3, tone: 'info' },
        { term: 'paparan', label: 'Paparan Sahul', lon: 137, lat: -9.5, tone: 'info' },
      ], text: 'Indonesia berada di pertemuan [[indoaustralia|Lempeng Indo-Australia]] (dari selatan), [[sunda|Lempeng Eurasia/Sunda]] (barat laut), dan [[pasifik|Lempeng Pasifik]] bersama [[filipina|Lempeng Laut Filipina]] (timur laut). Di antaranya ada laut dangkal di atas tepi benua, yaitu [[paparan|Paparan Sunda dan Sahul]].' },
      { title: 'Palung Sunda dan busur gunung api', minMag: 5.5, layers: { quakes: true, volcanoes: true }, tags: [
        { term: 'palungjawa', label: 'Palung Sunda', lon: 112, lat: -11.2, tone: 'kon' },
        { term: 'busurvulkanik', label: 'Busur gunung api Sunda', lon: 113.5, lat: -6.2, tone: 'volc' },
        { term: 'gunungapiindonesia', label: '±127 gunung api aktif', lon: 124, lat: -10.8, tone: 'volc' },
      ], text: 'Lempeng Indo-Australia menunjam di [[palungjawa|Palung Sunda]]. Sekitar 100–300 km dari palung muncul deretan gunung api (segitiga merah), yaitu [[busurvulkanik|busur gunung api]] Sumatra–Jawa–Bali–Nusa Tenggara. Indonesia memiliki [[gunungapiindonesia|sekitar 127 gunung api aktif]]. Perhatikan: Kalimantan hampir tanpa gempa dan gunung api.' },
      { title: 'Busur Banda yang melengkung', minMag: 5.5, tags: [
        { term: 'busurbanda', label: 'Busur Banda', lon: 128.5, lat: -6.9, tone: 'kon' },
      ], text: 'Di timur, batas lempeng melengkung tajam membentuk [[busurbanda|Busur Banda]]. Di sini tepi benua Australia mulai bertumbukan. Banyak titik biru (gempa dalam, lebih dari 300 km) di Laut Banda: lempeng yang menunjam melengkung seperti sendok.' },
      { title: 'Sesar aktif di daratan', minMag: 5.5, tags: [
        { term: 'sesarsumatra', label: 'Sesar Sumatra (Semangko)', lon: 101.6, lat: -2.4, tone: 'tra' },
        { term: 'palukoro', label: 'Sesar Palu–Koro', lon: 120.4, lat: -1.4, tone: 'tra' },
      ], text: 'Tidak semua gempa berasal dari palung. Penunjaman yang miring di Sumatra menghasilkan [[sesarsumatra|Sesar Sumatra]] sepanjang Bukit Barisan. Di Sulawesi ada [[palukoro|Sesar Palu–Koro]]. Sesar darat yang dangkal ini sangat merusak bila dekat permukiman.' },
      { title: 'Gunung api bersejarah', minMag: 5.5, layers: { quakes: false, volcanoes: true }, tags: [
        { term: 'toba', label: 'Toba ±74.000 th lalu', lon: 98.83, lat: 2.6, tone: 'volc' },
        { term: 'krakatau', label: 'Krakatau 1883', lon: 105.42, lat: -6.1, tone: 'volc' },
        { term: 'merapi', label: 'Merapi', lon: 110.45, lat: -7.54, tone: 'volc' },
        { term: 'tambora', label: 'Tambora 1815', lon: 118, lat: -8.25, tone: 'volc' },
      ], text: 'Busur gunung api Indonesia pernah menghasilkan letusan yang mengubah dunia: [[toba|Toba]], [[tambora|Tambora]], dan [[krakatau|Krakatau]]. [[merapi|Merapi]] menjadi salah satu gunung api paling aktif saat ini. Klik labelnya untuk membaca kisahnya.' },
      { title: 'Gempa bersejarah', minMag: 6.5, layers: { quakes: true, volcanoes: false }, tags: [
        { term: 'aceh2004', label: 'Aceh 2004 M9,1', lon: 95.98, lat: 3.29, tone: 'quake' },
        { term: 'nias2005', label: 'Nias 2005 M8,6', lon: 97.11, lat: 2.08, tone: 'quake' },
        { term: 'padang2009', label: 'Padang 2009 M7,6', lon: 99.87, lat: -0.72, tone: 'quake' },
        { term: 'mentawai2010', label: 'Mentawai 2010 M7,8', lon: 100.08, lat: -3.49, tone: 'quake' },
        { term: 'yogya2006', label: 'Yogya 2006 M6,3', lon: 110.45, lat: -7.96, tone: 'quake' },
        { term: 'lombok2018', label: 'Lombok 2018 M6,9', lon: 116.44, lat: -8.26, tone: 'quake' },
        { term: 'palu2018', label: 'Palu 2018 M7,5', lon: 119.85, lat: -0.26, tone: 'quake' },
      ], text: 'Label-label ini berada di episentrum asli menurut USGS. Bandingkan sumbernya: [[aceh2004|Aceh 2004]] dan [[nias2005|Nias 2005]] adalah megathrust, [[padang2009|Padang 2009]] gempa menengah, [[yogya2006|Yogyakarta 2006]] sesar darat, [[palu2018|Palu 2018]] sesar Palu–Koro, dan [[lombok2018|Lombok 2018]] sesar naik belakang busur.' },
    ],
    quiz: [
      { q: 'Lempeng yang menunjam di Palung Sunda (selatan Jawa) adalah…', options: ['Lempeng Pasifik', 'Lempeng Indo-Australia', 'Lempeng Laut Filipina'], answer: 1,
        why: 'Lempeng Indo-Australia bergerak ke utara dan menunjam di bawah Lempeng Sunda/Eurasia.' },
      { q: 'Pulau besar yang hampir tidak memiliki gunung api aktif dan paling jarang gempa besar adalah…', options: ['Sumatra', 'Jawa', 'Kalimantan'], answer: 2,
        why: 'Kalimantan berada di tengah Lempeng Sunda, jauh dari batas lempeng dan zona subduksi.' },
      { q: 'Gempa Palu 2018 bersumber dari…', options: ['Megathrust Palung Sunda', 'Sesar Palu–Koro (sesar mendatar)', 'Letusan gunung api'], answer: 1,
        why: 'Sesar Palu–Koro bergerak mendatar; tsunami di teluk kemungkinan dipicu longsor bawah laut.' },
    ],
  },
]
