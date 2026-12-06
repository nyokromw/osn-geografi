import type { Question } from '../shared'
import type { ShapeKey } from './diagrams'
import type { MapTag, Place, Plume, Ring, ViewKey } from './volcano-map'
import type { Gas, Viscosity } from './volcano-model'
import type { TermKey } from './glossary'

export type Step = {
  title: string; text: string; tags: (MapTag & { term: TermKey })[]
  view: ViewKey; highlight?: string[]
  rings?: Ring[]; plume?: Plume; places?: Place[]
  lab?: { v: Viscosity; gas: Gas; lake?: boolean }
  shape?: ShapeKey
}
export type Lesson = {
  key: string; title: string; short: string
  diagrams: ('subduksi' | 'lab' | 'shapes' | 'vei' | 'status')[]; terms: TermKey[]; steps: Step[]; quiz: Question[]
}

const MERAPI = { lon: 110.446, lat: -7.541 }
const merapiRings: Ring[] = [
  { ...MERAPI, km: 10, label: '10 km', color: '#e03131' },
  { ...MERAPI, km: 15, label: '15 km', color: '#f76707' },
  { ...MERAPI, km: 20, label: '20 km', color: '#f2c200' },
]
const merapiPlaces: Place[] = [
  { name: 'Yogyakarta', lon: 110.37, lat: -7.8 }, { name: 'Magelang', lon: 110.22, lat: -7.48 },
  { name: 'Klaten', lon: 110.61, lat: -7.71 }, { name: 'Boyolali', lon: 110.6, lat: -7.53 }, { name: 'Muntilan', lon: 110.29, lat: -7.58 },
]
const javaCities: Place[] = [
  { name: 'Yogyakarta', lon: 110.37, lat: -7.8 }, { name: 'Solo', lon: 110.82, lat: -7.57 },
  { name: 'Surabaya', lon: 112.75, lat: -7.25 }, { name: 'Malang', lon: 112.63, lat: -7.98 },
]

export const lessons: Lesson[] = [
  {
    key: 'sebaran', title: 'Di Mana Gunung Api?', short: 'Subduksi, busur, cincin api', diagrams: ['subduksi'],
    terms: ['gunungapi', 'magma', 'subduksi', 'palung', 'pelelehan', 'busur', 'busursunda', 'busurbanda', 'sangihe', 'cincinapi', 'hotspot', 'divergen'],
    steps: [
      { title: 'Indonesia: negeri gunung api', view: 'indonesia', tags: [
        { term: 'busursunda', label: 'Busur Sunda', lon: 103.2, lat: -6.6, tone: 'volc' },
        { term: 'busurbanda', label: 'Busur Banda', lon: 127.6, lat: -6.4, tone: 'volc' },
        { term: 'sangihe', label: 'Busur Sangihe & Halmahera', lon: 126.4, lat: 4.4, tone: 'volc' },
      ], text: 'Segitiga merah adalah sebagian [[gunungapi|gunung api]] aktif Indonesia; seluruhnya ada 127, terbanyak di dunia. Perhatikan polanya: mereka tidak tersebar acak, tetapi berjajar membentuk [[busur|busur]], dari Sumatra ke Jawa dan Nusa Tenggara ([[busursunda|busur Sunda]]), melengkung di [[busurbanda|Laut Banda]], lalu naik ke [[sangihe|Sulawesi Utara dan Halmahera]]. Klik label di peta.' },
      { title: 'Mengapa berjajar? Subduksi', view: 'indonesia', highlight: ['Krakatau', 'Merapi', 'Kelud', 'Semeru'], tags: [
        { term: 'palung', label: 'Palung Jawa', lon: 109, lat: -10.4, tone: 'kon' },
        { term: 'subduksi', label: 'Lempeng Indo-Australia menunjam ke utara', lon: 100.5, lat: -9.4, tone: 'plate' },
      ], text: 'Di selatan Jawa, Lempeng Indo-Australia [[subduksi|menunjam]] di bawah Lempeng Eurasia mulai dari [[palung|Palung Jawa]]. Lempeng yang menunjam membawa air; saat mencapai kedalaman sekitar 100 km, air itu dilepas dan membuat mantel [[pelelehan|meleleh sebagian]]. Lihat penampang di bawah peta: magma naik dan muncul sebagai gunung api ratusan km dari palung.' },
      { title: 'Cincin Api Pasifik', view: 'dunia', highlight: ['Fuji', 'Pinatubo', 'St. Helens'], tags: [
        { term: 'cincinapi', label: 'Cincin Api Pasifik', lon: -172, lat: 46, tone: 'volc' },
        { term: 'cincinapi', label: 'Andes', lon: -82, lat: -22, tone: 'volc' },
      ], text: 'Jalur yang sama terlihat di seluruh dunia. Gunung api berjajar mengelilingi Samudra Pasifik, misalnya di Jepang (Fuji), Filipina (Pinatubo), dan Amerika (St. Helens, Andes). Jalur ini disebut [[cincinapi|Cincin Api Pasifik]], yang terbentuk karena lempeng-lempeng di sekeliling Pasifik menunjam.' },
      { title: 'Bukan hanya subduksi', view: 'dunia', highlight: ['Kīlauea', 'Laki'], tags: [
        { term: 'hotspot', label: 'Titik panas Hawaii', lon: -155, lat: 25, tone: 'info' },
        { term: 'divergen', label: 'Islandia: lempeng menjauh', lon: -19, lat: 70, tone: 'div' },
      ], text: 'Ada dua tempat lain gunung api lahir. Pertama, [[hotspot|titik panas]] di tengah lempeng, seperti Hawaii, tempat aliran mantel panas naik dari dalam. Kedua, [[divergen|batas divergen]], seperti Islandia, tempat dua lempeng saling menjauh. Di kedua tempat itu magmanya encer, berbeda dengan gunung api Indonesia.' },
    ],
    quiz: [
      { q: 'Sebagian besar gunung api di Indonesia terbentuk karena…', options: ['Titik panas di tengah lempeng', 'Penunjaman (subduksi) lempeng samudra', 'Dua lempeng saling menjauh'], answer: 1, why: 'Lempeng Indo-Australia, Pasifik, dan Laut Maluku menunjam, lalu mantel di atasnya meleleh sebagian.' },
      { q: 'Air yang dibawa lempeng yang menunjam berperan…', options: ['Mendinginkan magma', 'Menurunkan titik leleh mantel sehingga mantel meleleh sebagian', 'Membuat palung makin dalam'], answer: 1, why: 'Air menurunkan titik leleh batuan mantel di atas lempeng.' },
      { q: 'Gunung api Kīlauea di Hawaii terbentuk di…', options: ['Zona subduksi', 'Batas divergen', 'Titik panas (hotspot)'], answer: 2, why: 'Hawaii berada di tengah Lempeng Pasifik, di atas plume mantel.' },
    ],
  },
  {
    key: 'erupsi', title: 'Magma & Tipe Letusan', short: 'Kekentalan, gas, 7 tipe letusan', diagrams: ['lab'],
    terms: ['viskositas', 'gas', 'efusif', 'eksplosif', 'dapurmagma', 'kepundan', 'hawaii', 'stromboli', 'vulkano', 'merapi', 'pelee', 'stvincent', 'perret'],
    steps: [
      { title: 'Magma encer: tipe Hawaii', view: 'dunia', highlight: ['Kīlauea', 'Mauna Loa'], lab: { v: 'encer', gas: 1 }, tags: [
        { term: 'hawaii', label: 'Tipe Hawaii', lon: -155, lat: 25, tone: 'volc' },
      ], text: 'Dua hal menentukan cara gunung api meletus: [[viskositas|kekentalan magma]] dan [[gas|tekanan gas]]. Laboratorium di bawah peta diatur ke magma encer dengan gas rendah. Gas mudah lepas, sehingga lava hanya menyembur dan mengalir: letusan [[efusif|efusif]] [[hawaii|tipe Hawaii]]. Coba ubah pilihannya sendiri dan lihat apa yang terjadi.' },
      { title: 'Gas naik: tipe Stromboli', view: 'dunia', highlight: ['Stromboli'], lab: { v: 'encer', gas: 2 }, tags: [
        { term: 'stromboli', label: 'Tipe Stromboli', lon: 15.2, lat: 43, tone: 'volc' },
      ], text: 'Dengan gas yang lebih banyak, gelembung gas besar naik dan pecah di kawah setiap beberapa menit, melontarkan bom lava pijar. Inilah [[stromboli|tipe Stromboli]], dari Gunung Stromboli di Italia yang meletus hampir tanpa henti.' },
      { title: 'Magma kental: tipe Vulkano', view: 'dunia', highlight: ['Vulcano', 'Semeru'], lab: { v: 'sedang', gas: 2 }, tags: [
        { term: 'vulkano', label: 'Tipe Vulkano', lon: 12, lat: 34.5, tone: 'volc' },
      ], text: 'Sekarang magmanya andesit, lebih kental. Gas terperangkap dan menyumbat kawah, lalu lepas sebagai ledakan pendek dengan awan abu gelap seperti kembang kol: letusan [[eksplosif|eksplosif]] [[vulkano|tipe Vulkano]]. Perhatikan juga gunungnya berubah menjadi kerucut curam berlapis.' },
      { title: 'Kubah lava: tipe Merapi', view: 'jawa', highlight: ['Merapi'], lab: { v: 'sedang', gas: 1 }, tags: [
        { term: 'merapi', label: 'Merapi', lon: 110.45, lat: -6.95, tone: 'volc' },
      ], text: 'Magma kental dengan gas rendah keluar sangat pelan dan menumpuk menjadi [[kubahlava|kubah lava]]. Bila kubah runtuh, longsorannya meluncur sebagai [[awanpanas|awan panas guguran]]. Inilah [[merapi|tipe Merapi]], dari Gunung Merapi di perbatasan Jawa Tengah dan Yogyakarta.' },
      { title: 'Danau kawah: tipe St. Vincent', view: 'jawa', highlight: ['Kelud'], lab: { v: 'sedang', gas: 2, lake: true }, tags: [
        { term: 'stvincent', label: 'Kelud: danau kawah', lon: 112.31, lat: -7.25, tone: 'volc' },
      ], text: 'Bila kawahnya berisi danau, letusan melemparkan air danau yang bercampur material panas menjadi [[lahar|lahar letusan]]. Ini [[stvincent|tipe St. Vincent]]. Contoh di Indonesia: Gunung Kelud, Jawa Timur, yang lahar letusannya pada 1919 menewaskan sekitar 5.000 orang.' },
      { title: 'Paling dahsyat: tipe Perret', view: 'indonesia', highlight: ['Krakatau', 'Tambora'], lab: { v: 'kental', gas: 4 }, tags: [
        { term: 'krakatau', label: 'Krakatau 1883', lon: 105.42, lat: -4.9, tone: 'quake' },
        { term: 'tambora', label: 'Tambora 1815', lon: 118, lat: -9.6, tone: 'quake' },
      ], text: 'Magma kental dengan gas sangat tinggi menghasilkan [[perret|tipe Perret (Plinian)]]: kolom abu menembus stratosfer lalu menyebar seperti payung. Contoh: [[krakatau|Krakatau 1883]]. Coba juga gas “tinggi” tanpa danau kawah untuk melihat [[pelee|tipe Pelée]] yang meledak ke samping.' },
    ],
    quiz: [
      { q: 'Magma yang kental dan bertekanan gas tinggi cenderung menghasilkan letusan…', options: ['Efusif', 'Eksplosif', 'Tidak meletus'], answer: 1, why: 'Gas terperangkap dalam magma kental, tekanan naik, lalu meledak.' },
      { q: 'Letusan yang kubah lavanya runtuh menjadi awan panas guguran adalah tipe…', options: ['Hawaii', 'Merapi', 'Stromboli'], answer: 1, why: 'Ciri khas Gunung Merapi.' },
      { q: 'Gunung Kelud yang memiliki danau kawah merupakan contoh tipe letusan…', options: ['St. Vincent', 'Hawaii', 'Vulkano'], answer: 0, why: 'Letusan di bawah danau kawah menghasilkan lahar letusan.' },
      { q: 'Kandungan yang paling menentukan kekentalan magma adalah…', options: ['Besi', 'Silika (SiO₂)', 'Air laut'], answer: 1, why: 'Makin tinggi silika, makin kental magma.' },
    ],
  },
  {
    key: 'bentuk', title: 'Bentuk & Pascavulkanik', short: 'Strato, perisai, kaldera, maar, mofet', diagrams: ['shapes'],
    terms: ['strato', 'perisai', 'sinder', 'maar', 'kaldera', 'kubahlava', 'linier', 'sentral', 'toba', 'tengger', 'pascavulkanik', 'solfatara', 'fumarol', 'mofet', 'geyser'],
    steps: [
      { title: 'Strato: wajah gunung Indonesia', view: 'jawa', highlight: ['Merapi', 'Semeru', 'Agung'], shape: 'strato', tags: [
        { term: 'strato', label: 'Gunung api strato', lon: 112.92, lat: -8.75, tone: 'volc' },
      ], text: 'Hampir semua gunung api Jawa berbentuk kerucut curam berlapis: gunung api [[strato|strato]]. Lapisan lava dan piroklastik bertumpuk bergantian karena letusannya kadang efusif dan kadang eksplosif. Gunakan pilihan bentuk di bawah peta untuk membandingkan bentuk-bentuk gunung api.' },
      { title: 'Perisai dan celah', view: 'dunia', highlight: ['Mauna Loa', 'Laki', 'Parícutin'], shape: 'perisai', tags: [
        { term: 'perisai', label: 'Perisai: Mauna Loa', lon: -155.6, lat: 25, tone: 'volc' },
        { term: 'linier', label: 'Erupsi celah: Laki', lon: -19, lat: 70, tone: 'div' },
      ], text: 'Lava encer mengalir jauh dan membentuk gunung api [[perisai|perisai]] yang sangat landai, seperti Mauna Loa. Menurut tempat keluarnya magma, erupsi dibedakan menjadi [[sentral|sentral]] (satu lubang), [[linier|linier]] (retakan panjang, seperti Laki di Islandia), dan areal. Ada pula [[sinder|kerucut sinder]] kecil seperti Parícutin di Meksiko.' },
      { title: 'Kaldera: gunung yang runtuh', view: 'indonesia', highlight: ['Toba (kaldera)', 'Bromo', 'Rinjani'], shape: 'kaldera', tags: [
        { term: 'toba', label: 'Kaldera Toba', lon: 98.83, lat: 4, tone: 'volc' },
        { term: 'tengger', label: 'Kaldera Tengger (Bromo)', lon: 113.5, lat: -6.5, tone: 'volc' },
        { term: 'kaldera', label: 'Segara Anak (Rinjani)', lon: 116.47, lat: -9.7, tone: 'volc' },
      ], text: 'Setelah letusan raksasa, [[dapurmagma|dapur magma]] kosong dan puncak gunung runtuh membentuk [[kaldera|kaldera]]. Contoh: [[toba|Danau Toba]], kaldera [[tengger|Tengger]] dengan Bromo di dalamnya, dan Segara Anak di Rinjani. Di dalam kaldera sering tumbuh gunung api baru.' },
      { title: 'Maar dan kubah lava', view: 'jawa', highlight: ['Merapi'], shape: 'maar', tags: [
        { term: 'maar', label: 'Maar: ranu di kaki Lamongan', lon: 113.34, lat: -7.98, tone: 'volc' },
        { term: 'kubahlava', label: 'Kubah lava Merapi', lon: 110.45, lat: -6.95, tone: 'volc' },
      ], text: '[[maar|Maar]] adalah cekungan letusan bertanggul rendah yang sering menjadi danau, seperti Ranu Klakah di kaki Gunung Lamongan. Sebaliknya, lava yang sangat kental menumpuk menjadi [[kubahlava|kubah lava]], seperti di puncak Merapi. Pilih “Kubah lava” di bawah untuk melihat bentuknya.' },
      { title: 'Saat gunung sedang tenang', view: 'jawa', tags: [
        { term: 'mofet', label: 'Dieng: mofet & solfatara', lon: 109.92, lat: -7.2, tone: 'info' },
        { term: 'geyser', label: 'Cisolok: geyser', lon: 106.45, lat: -6.95, tone: 'info' },
        { term: 'fumarol', label: 'Tangkuban Parahu: fumarol', lon: 107.6, lat: -6.4, tone: 'info' },
        { term: 'solfatara', label: 'Ijen: solfatara (belerang)', lon: 114.24, lat: -8.06, tone: 'info' },
      ], text: 'Gunung yang tidak meletus masih menunjukkan [[pascavulkanik|gejala pascavulkanik]]: [[solfatara|solfatara]] (gas belerang) di Ijen dan Dieng, [[fumarol|fumarol]] (uap air) di Tangkuban Parahu, [[mofet|mofet]] (gas CO₂) di Dieng, dan [[geyser|geyser]] di Cisolok. Mofet sangat berbahaya: pada 1979, gas CO₂ di Dieng menewaskan 149 orang.' },
    ],
    quiz: [
      { q: 'Gunung api yang tersusun dari lapisan lava dan piroklastik bergantian disebut…', options: ['Perisai', 'Strato', 'Maar'], answer: 1, why: 'Strato = berlapis. Bentuk paling umum di Indonesia.' },
      { q: 'Danau Toba terbentuk sebagai…', options: ['Danau maar', 'Danau kaldera', 'Danau tektonik akibat sesar saja'], answer: 1, why: 'Puncak gunung api purba Toba runtuh setelah letusan VEI 8 sekitar 74.000 tahun lalu.' },
      { q: 'Gejala pascavulkanik yang mengeluarkan gas CO₂ disebut…', options: ['Solfatara', 'Fumarol', 'Mofet'], answer: 2, why: 'Solfatara = belerang, fumarol = uap air, mofet = CO₂.' },
    ],
  },
  {
    key: 'bahaya', title: 'Bahaya & Mitigasi', short: 'Awan panas, lahar, abu, VEI, status', diagrams: ['vei', 'status'],
    terms: ['awanpanas', 'lahar', 'abu', 'piroklastik', 'kolomletusan', 'vei', 'status', 'krb', 'mitigasi', 'merapi2010', 'kelud2014', 'tambora', 'tanpamusimpanas', 'kesuburan', 'panasbumi'],
    steps: [
      { title: 'Merapi 2010: radius bahaya', view: 'merapi', highlight: ['Merapi'], rings: merapiRings, places: merapiPlaces, tags: [
        { term: 'merapi2010', label: 'Radius 10 → 15 → 20 km (2010)', lon: 110.446, lat: -7.33, tone: 'quake' },
        { term: 'awanpanas', label: 'Awan panas ±15 km ke selatan', lon: 110.47, lat: -7.66, tone: 'kon' },
      ], text: 'Ini wilayah sekitar Merapi. Saat [[merapi2010|letusan 2010]], status Awas ditetapkan dengan radius 10 km, lalu diperluas menjadi 15 km dan 20 km karena letusan terus membesar. [[awanpanas|Awan panas]] meluncur sekitar 15 km ke selatan. Perhatikan banyaknya kota di dalam lingkaran 20 km: ratusan ribu orang harus mengungsi.' },
      { title: 'Lahar: bahaya setelah letusan', view: 'merapi', highlight: ['Merapi'], places: merapiPlaces, tags: [
        { term: 'lahar', label: 'Kali Putih: lahar dingin 2011', lon: 110.27, lat: -7.64, tone: 'kon' },
        { term: 'krb', label: 'KRB mengikuti lembah sungai', lon: 110.6, lat: -7.4, tone: 'info' },
      ], text: 'Setelah letusan, endapan abu dan pasir di lereng terbawa hujan deras menjadi [[lahar|lahar dingin]]. Lahar mengikuti lembah sungai, sehingga bisa jauh melampaui radius letusan. Itulah sebabnya peta [[krb|Kawasan Rawan Bencana]] resmi tidak berbentuk lingkaran, melainkan mengikuti sungai-sungai yang berhulu di gunung.' },
      { title: 'Abu terbawa angin: Kelud 2014', view: 'jawa', highlight: ['Kelud'], places: javaCities, plume: { lon: 112.31, lat: -7.93, bearing: 276, km: 240, width: 110 }, tags: [
        { term: 'kelud2014', label: 'Kelud 2014: abu ke arah barat', lon: 111.3, lat: -6.6, tone: 'quake' },
        { term: 'abu', label: 'Hujan abu sampai Yogyakarta', lon: 110.1, lat: -8.6, tone: 'info' },
      ], text: 'Pada malam 13 Februari 2014, [[kelud2014|Kelud]] meletus dan kolom abunya naik lebih dari 17 km. Angin membawa [[abu|abu vulkanik]] ke barat sampai Yogyakarta dan Solo, lebih dari 200 km jauhnya, sehingga tujuh bandara ditutup. Arah sebaran abu ditentukan oleh angin, bukan oleh jarak saja.' },
      { title: 'Tambora 1815: dampak global', view: 'dunia', highlight: ['Tambora'], tags: [
        { term: 'tambora', label: 'Tambora 1815 (VEI 7)', lon: 118, lat: -18, tone: 'quake' },
        { term: 'tanpamusimpanas', label: 'Eropa 1816: tahun tanpa musim panas', lon: 12, lat: 40, tone: 'info' },
        { term: 'tanpamusimpanas', label: 'Amerika Utara 1816: salju di musim panas', lon: -78, lat: 38, tone: 'info' },
      ], text: '[[tambora|Letusan Tambora]] di Sumbawa adalah letusan terbesar dalam sejarah tertulis ([[vei|VEI]] 7). Gas belerang di stratosfer memantulkan sinar matahari, sehingga 1816 menjadi [[tanpamusimpanas|“Tahun Tanpa Musim Panas”]] di Eropa dan Amerika Utara. Lihat skala VEI di bawah peta untuk membandingkan besar letusan.' },
      { title: 'Hidup berdampingan dengan gunung api', view: 'jawa', highlight: ['Merapi', 'Ijen'], tags: [
        { term: 'status', label: 'Status: Normal → Waspada → Siaga → Awas', lon: 108.3, lat: -8.9, tone: 'info' },
        { term: 'panasbumi', label: 'Kamojang: panas bumi', lon: 107.79, lat: -7.14, tone: 'info' },
        { term: 'kesuburan', label: 'Tanah subur di lereng', lon: 110.45, lat: -6.95, tone: 'info' },
      ], text: 'PVMBG memantau gunung api setiap hari dan mengumumkan [[status|status aktivitas]] dalam 4 level. [[mitigasi|Mitigasi]] meliputi peta KRB, jalur evakuasi, dan sabo dam penahan lahar. Gunung api juga membawa [[kesuburan|manfaat]]: tanah subur, belerang, air, dan [[panasbumi|energi panas bumi]].' },
    ],
    quiz: [
      { q: 'Bahaya gunung api yang meluncur sangat cepat menuruni lereng dengan suhu ratusan °C adalah…', options: ['Lahar dingin', 'Awan panas', 'Hujan abu'], answer: 1, why: 'Awan panas (aliran piroklastik) adalah bahaya paling mematikan.' },
      { q: 'Arah sebaran abu vulkanik terutama ditentukan oleh…', options: ['Arah angin', 'Bentuk gunung', 'Kedalaman dapur magma'], answer: 0, why: 'Abu Kelud 2014 terbawa angin ke barat sampai Yogyakarta.' },
      { q: 'Urutan status gunung api dari yang terendah adalah…', options: ['Waspada, Normal, Siaga, Awas', 'Normal, Waspada, Siaga, Awas', 'Normal, Siaga, Waspada, Awas'], answer: 1, why: 'Level I Normal, II Waspada, III Siaga, IV Awas.' },
      { q: 'Letusan Indonesia dengan VEI tertinggi dalam sejarah tertulis adalah…', options: ['Krakatau 1883', 'Tambora 1815', 'Merapi 2010'], answer: 1, why: 'Tambora VEI 7; Krakatau VEI 6; Merapi 2010 VEI 4. (Toba VEI 8 terjadi ±74.000 tahun lalu, sebelum sejarah tertulis.)' },
    ],
  },
]
