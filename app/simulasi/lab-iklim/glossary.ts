// Pop-up explanations for every term in Lab Iklim Bumi, written for self-study.

export type Term = {
  title: string
  group: 'Sirkulasi global' | 'Monsun' | 'El Niño & La Niña' | 'IOD' | 'Konsep dasar'
  short: string            // one plain sentence
  analogy?: string         // "Bayangkan…"
  why: string[]            // the mechanism, step by step
  map?: string             // what to look at in the simulation
  osn?: string             // what tends to come up in OSN questions
  related?: TermKey[]
}

export type TermKey =
  | 'sirkulasi' | 'itcz' | 'hadley' | 'ferrel' | 'polar' | 'pasat' | 'westerlies' | 'timuran' | 'subtropis' | 'subpolar' | 'kutub'
  | 'coriolis' | 'buysballot' | 'monsun' | 'monsunbarat' | 'monsuntimur' | 'pancaroba'
  | 'tekananasia' | 'tekananaustralia' | 'monsunindia'
  | 'walker' | 'pasatpasifik' | 'kolamhangat' | 'nino34' | 'ensonetral' | 'elnino' | 'lanina' | 'termoklin' | 'upwelling'
  | 'iod' | 'iodbarat' | 'iodtimur' | 'iodpositif' | 'iodnegatif'

export const glossary: Record<TermKey, Term> = {
  sirkulasi: {
    title: 'Sirkulasi global atmosfer', group: 'Sirkulasi global',
    short: 'Pola pergerakan udara skala bumi yang memindahkan panas dari khatulistiwa ke kutub.',
    analogy: 'Bayangkan rumah dengan satu ruangan sangat panas dan satu sangat dingin. Udara akan terus mengalir di antara keduanya sampai suhunya merata.',
    why: [
      'Khatulistiwa menerima sinar matahari paling banyak, kutub paling sedikit.',
      'Udara mengalir untuk "meratakan" perbedaan panas ini.',
      'Karena bumi berputar, aliran itu pecah menjadi 3 sel di tiap belahan bumi: Hadley (0–30°), Ferrel (30–60°), dan Polar (60–90°).',
    ],
    map: 'Lihat pita warna di peta dunia dan diagram sel di sebelah kiri peta.',
    osn: 'Hafalkan urutannya dari khatulistiwa: ITCZ (R) → pasat → tinggi subtropis 30° (T) → angin barat → rendah subpolar 60° (R) → timuran kutub → tinggi kutub (T).',
    related: ['hadley', 'ferrel', 'polar', 'coriolis'],
  },
  itcz: {
    title: 'ITCZ (Zona Konvergensi Intertropis / DKAT)', group: 'Sirkulasi global',
    short: 'Sabuk dekat khatulistiwa tempat angin pasat dari utara dan selatan bertemu, lalu udara naik.',
    analogy: 'Seperti air di panci yang dipanaskan: di bagian paling panas, air bergolak naik.',
    why: [
      'Matahari paling terik → udara panas, memuai, ringan → naik → tekanan rendah.',
      'Udara yang naik mendingin, uap airnya mengembun → awan tebal (cumulonimbus) dan hujan deras.',
      'ITCZ mengikuti posisi matahari: ke utara saat Juli, ke selatan saat Januari.',
    ],
    map: 'Garis merah putus-putus. Geser bulan: di atas Indonesia–Australia pergeserannya besar karena ada daratan luas Asia dan Australia.',
    osn: 'ITCZ = tekanan rendah ekuator = daerah doldrum (angin lemah). Saat ITCZ berada di atas suatu wilayah, wilayah itu sedang musim hujan.',
    related: ['pasat', 'hadley', 'monsun'],
  },
  hadley: {
    title: 'Sel Hadley (0°–30°)', group: 'Sirkulasi global',
    short: 'Lingkaran udara raksasa: naik di khatulistiwa, bergerak ke arah kutub di ketinggian, turun di sekitar 30°, lalu kembali ke khatulistiwa sebagai angin pasat.',
    analogy: 'Seperti udara di dekat kompor: naik di atas api, menyebar di langit-langit, turun di sudut ruangan yang jauh, lalu kembali ke kompor lewat lantai.',
    why: [
      'Naik di ITCZ karena dipanaskan matahari (sel ini digerakkan langsung oleh panas = sel termal langsung).',
      'Di ketinggian, udara bergerak ke arah kutub dan makin dingin dan berat.',
      'Sekitar 30° udara turun → memanas dan mengering → tekanan tinggi subtropis.',
      'Di permukaan, udara kembali ke khatulistiwa = angin pasat.',
    ],
    map: 'Pita oranye di peta (0–30° utara dan selatan) dan lingkaran merah pada diagram.',
    osn: 'Sel Hadley menjelaskan dua hal: hujan lebat di khatulistiwa dan gurun besar di sekitar 20–30° (Sahara, Arab, Australia, Kalahari, Atacama).',
    related: ['itcz', 'pasat', 'subtropis'],
  },
  ferrel: {
    title: 'Sel Ferrel (30°–60°)', group: 'Sirkulasi global',
    short: 'Sel di lintang tengah yang berputar berlawanan arah dengan sel Hadley; di permukaan udaranya bergerak ke arah kutub sebagai angin barat.',
    analogy: 'Seperti roda gigi kecil yang terjepit di antara dua roda gigi besar: ia ikut berputar karena didorong keduanya, bukan karena punya mesin sendiri.',
    why: [
      'Tidak digerakkan langsung oleh panas (sel termal tidak langsung), tetapi oleh sel Hadley dan sel Polar di kiri-kanannya.',
      'Udara turun di 30° dan naik di 60°.',
      'Di permukaan, udara mengalir dari 30° ke 60° dan dibelokkan Coriolis menjadi angin barat.',
    ],
    map: 'Pita hijau di peta (30–60°) dan lingkaran hijau di diagram.',
    osn: 'Wilayah sel Ferrel cuacanya paling berubah-ubah (Eropa, Jepang, selatan Australia) karena banyak front dan siklon ekstratropis.',
    related: ['westerlies', 'subpolar', 'subtropis'],
  },
  polar: {
    title: 'Sel Polar (60°–90°)', group: 'Sirkulasi global',
    short: 'Udara sangat dingin turun di kutub, mengalir ke lintang 60° sebagai angin timuran kutub, lalu naik di sana.',
    why: [
      'Kutub sangat dingin → udara berat → turun → tekanan tinggi kutub.',
      'Di permukaan udara bergerak ke lintang 60° dan dibelokkan menjadi angin dari timur.',
      'Di lintang 60° bertemu angin barat yang lebih hangat → udara hangat terangkat → tekanan rendah subpolar.',
    ],
    map: 'Pita biru di dekat kutub dan lingkaran biru di diagram.',
    related: ['timuran', 'kutub', 'subpolar'],
  },
  pasat: {
    title: 'Angin pasat (trade winds)', group: 'Sirkulasi global',
    short: 'Angin tetap yang bertiup dari tekanan tinggi subtropis (±30°) menuju ITCZ di khatulistiwa.',
    why: [
      'Udara bergerak dari tekanan tinggi (30°) ke tekanan rendah (khatulistiwa).',
      'Gaya Coriolis membelokkan arahnya: di belahan bumi utara datang dari timur laut, di belahan bumi selatan dari tenggara.',
      'Pasat timur laut dan pasat tenggara bertemu di ITCZ.',
    ],
    map: 'Partikel angin di antara 0°–30° yang bergerak ke arah barat.',
    osn: 'Dalam bahasa Inggris disebut trade winds. Karena arahnya tetap, angin ini dimanfaatkan kapal layar untuk menyeberangi samudra. Pasat di Pasifik yang mendorong air hangat ke barat adalah kunci El Niño–La Niña.',
    related: ['coriolis', 'itcz', 'hadley', 'walker'],
  },
  westerlies: {
    title: 'Angin barat (westerlies)', group: 'Sirkulasi global',
    short: 'Angin di lintang tengah (30°–60°) yang bertiup dari tekanan tinggi subtropis menuju tekanan rendah subpolar.',
    why: [
      'Bergerak dari 30° ke arah kutub.',
      'Dibelokkan Coriolis → datang dari barat daya (belahan bumi utara) atau barat laut (belahan bumi selatan).',
      'Di belahan bumi selatan hampir tidak ada daratan yang menghalangi, sehingga sangat kencang.',
    ],
    map: 'Partikel di 30°–60° yang bergerak ke timur.',
    osn: 'Julukan pelaut untuk angin barat di belahan bumi selatan: Roaring Forties (40°), Furious Fifties (50°), Screaming Sixties (60°).',
    related: ['ferrel', 'coriolis'],
  },
  timuran: {
    title: 'Angin timuran kutub (polar easterlies)', group: 'Sirkulasi global',
    short: 'Angin dingin dan kering yang bertiup dari tekanan tinggi kutub menuju lintang 60°.',
    why: ['Udara kutub yang berat mengalir ke arah khatulistiwa.', 'Coriolis membelokkannya sehingga datang dari arah timur.'],
    map: 'Partikel di atas 60° yang bergerak ke barat.',
    related: ['polar', 'subpolar'],
  },
  subtropis: {
    title: 'Tekanan tinggi subtropis (±30°)', group: 'Sirkulasi global',
    short: 'Sabuk tekanan tinggi tempat udara dari sel Hadley dan Ferrel turun.',
    why: [
      'Udara yang turun memanas dan menjadi kering → awan sulit terbentuk.',
      'Hasilnya langit cerah dan sedikit hujan → banyak gurun besar dunia ada di sini.',
      'Anginnya lemah; dalam kisah pelaut disebut "horse latitudes" (lintang kuda).',
    ],
    map: 'Garis biru T di lintang ±30°.',
    osn: 'Contoh gurun karena tekanan tinggi subtropis: Sahara, Arab, Thar, Australia, Kalahari. Atacama dan Namib juga dibantu arus laut dingin.',
    related: ['hadley', 'pasat', 'westerlies'],
  },
  subpolar: {
    title: 'Tekanan rendah subpolar (±60°)', group: 'Sirkulasi global',
    short: 'Sabuk tempat angin barat yang hangat bertemu angin timuran kutub yang dingin (front kutub).',
    why: ['Udara hangat lebih ringan sehingga terangkat di atas udara dingin.', 'Udara terangkat → tekanan rendah, awan, hujan/salju, dan siklon ekstratropis.'],
    map: 'Garis merah R di lintang ±60°.',
    related: ['ferrel', 'polar'],
  },
  kutub: {
    title: 'Tekanan tinggi kutub', group: 'Sirkulasi global',
    short: 'Udara di atas kutub sangat dingin dan berat sehingga turun dan membentuk tekanan tinggi.',
    why: ['Udara dingin dan kering → hampir tidak ada hujan. Antarktika sebenarnya termasuk gurun.'],
    related: ['polar', 'timuran'],
  },
  coriolis: {
    title: 'Gaya Coriolis', group: 'Konsep dasar',
    short: 'Efek rotasi bumi yang membuat angin (dan arus laut) tampak berbelok: ke kanan di belahan bumi utara, ke kiri di belahan bumi selatan.',
    analogy: 'Coba lempar bola ke teman di atas komidi putar yang sedang berputar. Bolanya tampak melengkung, padahal kamu melemparnya lurus.',
    why: [
      'Bumi berputar dari barat ke timur, sementara udara bergerak di atasnya.',
      'Pengaruhnya nol di khatulistiwa dan paling besar di kutub.',
      'Karena itu pasat tidak bertiup lurus utara–selatan, tetapi dari timur laut/tenggara.',
    ],
    map: 'Perhatikan angin monsun di atas Jawa: arahnya berbelok setelah menyeberangi khatulistiwa.',
    osn: 'Siklon tropis hampir tidak terbentuk di 0°–5° karena Coriolis terlalu lemah, sehingga sebagian besar wilayah Indonesia jarang dilewati siklon. Wilayah selatan tetap bisa terdampak, misalnya Siklon Seroja (2021) di NTT.',
    related: ['buysballot', 'pasat', 'monsunbarat'],
  },
  buysballot: {
    title: 'Hukum Buys Ballot', group: 'Konsep dasar',
    short: 'Angin bertiup dari tekanan tinggi (T) ke tekanan rendah (R), lalu dibelokkan ke kanan di belahan bumi utara dan ke kiri di belahan bumi selatan.',
    why: ['Langkah 1: cari T dan R. Langkah 2: tarik panah dari T ke R. Langkah 3: belokkan sesuai belahan bumi.'],
    related: ['coriolis', 'monsun'],
  },
  monsun: {
    title: 'Angin monsun (angin musim)', group: 'Monsun',
    short: 'Angin yang arahnya berbalik kira-kira setiap 6 bulan karena daratan dan lautan memanas secara berbeda.',
    analogy: 'Pasir di pantai cepat panas di siang hari dan cepat dingin di malam hari, sedangkan air laut lambat berubah. Monsun adalah versi raksasanya, berskala benua dan musim.',
    why: [
      'Daratan cepat panas dan cepat dingin; lautan lambat.',
      'Benua yang sedang musim panas → udara panas naik → tekanan rendah (R).',
      'Benua yang sedang musim dingin → udara dingin turun → tekanan tinggi (T).',
      'Angin bertiup dari benua T ke benua R. Indonesia berada di antara Asia dan Australia, sehingga dilewati keduanya bergantian.',
    ],
    map: 'Bab Monsun: geser bulan Januari ↔ Juli dan lihat partikel angin di atas Jawa berbalik arah.',
    related: ['monsunbarat', 'monsuntimur', 'pancaroba', 'buysballot'],
  },
  monsunbarat: {
    title: 'Monsun Barat (puncak Desember–Februari)', group: 'Monsun',
    short: 'Angin dari Asia yang tiba di Indonesia dari arah barat/barat laut dan membawa banyak uap air → musim hujan.',
    why: [
      'Desember: matahari di belahan bumi selatan. Asia dingin (T), Australia panas (R).',
      'Angin bertiup dari Asia ke Australia (dari timur laut).',
      'Setelah menyeberangi khatulistiwa, Coriolis membelokkannya ke kiri → menjadi angin barat.',
      'Sepanjang perjalanannya angin melintasi perairan luas (Laut Cina Selatan dan Samudra Hindia bagian timur) → membawa banyak uap air → hujan.',
    ],
    map: 'Pilih Januari, lalu lihat partikel di atas Jawa–Nusa Tenggara yang bergerak ke timur.',
    osn: 'Monsun Barat = musim hujan (umumnya Oktober–Maret). Ingat dengan "Barat = Basah".',
    related: ['monsuntimur', 'coriolis', 'itcz'],
  },
  monsuntimur: {
    title: 'Monsun Timur (puncak Juni–Agustus)', group: 'Monsun',
    short: 'Angin dari Australia yang tiba di Indonesia dari arah timur/tenggara dan bersifat kering → musim kemarau.',
    why: [
      'Juni: matahari di belahan bumi utara. Australia dingin (T), Asia panas (R).',
      'Angin bertiup dari Australia ke Asia (dari tenggara).',
      'Angin melewati gurun Australia dan laut yang sempit → sedikit uap air → kemarau.',
      'Setelah melewati khatulistiwa, angin dibelokkan ke kanan → angin barat daya → membawa hujan monsun ke India.',
    ],
    map: 'Pilih Juli dan lihat partikel di atas Jawa bergerak ke barat laut.',
    osn: 'Monsun Timur = musim kemarau (umumnya April–September). Nusa Tenggara paling kering karena paling dekat dengan Australia.',
    related: ['monsunbarat', 'upwelling'],
  },
  pancaroba: {
    title: 'Pancaroba (musim peralihan)', group: 'Monsun',
    short: 'Masa transisi di antara dua monsun, sekitar Maret–April dan Oktober–November.',
    why: ['Angin lemah dan arahnya berubah-ubah karena ITCZ sedang melintas.', 'Sering terjadi hujan lebat sesaat, petir, dan angin puting beliung.'],
    related: ['monsun', 'itcz'],
  },
  tekananasia: {
    title: 'Pusat tekanan di daratan Asia', group: 'Monsun',
    short: 'Daratan Asia berganti-ganti menjadi pusat tekanan tinggi (Desember–Februari) dan tekanan rendah (Juni–Agustus).',
    why: [
      'Desember–Februari: Asia mengalami musim dingin. Daratan cepat dingin → udara dingin berat → tekanan tinggi (T), terkuat di Siberia–Mongolia.',
      'Juni–Agustus: Asia mengalami musim panas. Daratan cepat panas → udara memuai dan naik → tekanan rendah (R).',
      'Angin selalu bergerak dari T ke R, sehingga Asia "mengirim" angin pada Desember dan "menarik" angin pada Juli.',
    ],
    map: 'Label Asia berganti T ↔ R saat bulan digeser. Pusat tekanan sebenarnya berada lebih ke utara (Siberia), di luar bingkai peta.',
    related: ['tekananaustralia', 'monsun', 'buysballot'],
  },
  tekananaustralia: {
    title: 'Pusat tekanan di daratan Australia', group: 'Monsun',
    short: 'Australia selalu berkebalikan dengan Asia: tekanan rendah pada Desember–Februari, tekanan tinggi pada Juni–Agustus.',
    why: [
      'Desember–Februari: Australia mengalami musim panas → tekanan rendah (R) → menarik angin dari Asia (Monsun Barat).',
      'Juni–Agustus: Australia mengalami musim dingin → tekanan tinggi (T) → mengirim angin kering ke Indonesia (Monsun Timur).',
    ],
    map: 'Label Australia berganti R ↔ T saat bulan digeser.',
    related: ['tekananasia', 'monsunbarat', 'monsuntimur'],
  },
  monsunindia: {
    title: 'Monsun India (monsun barat daya)', group: 'Monsun',
    short: 'Angin barat daya yang membawa hujan lebat ke India pada Juni–September.',
    why: [
      'Juni–Agustus: daratan Asia Selatan sangat panas → tekanan rendah.',
      'Angin dari belahan bumi selatan (termasuk dari arah Australia) menyeberangi khatulistiwa.',
      'Di belahan bumi utara angin dibelokkan ke kanan oleh Coriolis → menjadi angin barat daya.',
      'Angin melewati Samudra Hindia yang luas → membawa banyak uap air → hujan lebat di India.',
    ],
    map: 'Pilih Juli, lalu lihat partikel di Laut Arab yang bergerak ke timur laut menuju India.',
    osn: 'Pada bulan yang sama, Indonesia (Jawa–Nusa Tenggara) justru kemarau. Satu sistem angin bisa menghasilkan dua musim yang berbeda.',
    related: ['monsuntimur', 'coriolis', 'tekananasia'],
  },
  pasatpasifik: {
    title: 'Angin pasat di Pasifik ekuator', group: 'El Niño & La Niña',
    short: 'Angin timur yang bertiup di sepanjang khatulistiwa Pasifik dan menjadi "kipas" yang menentukan El Niño atau La Niña.',
    why: [
      'Normal: pasat bertiup dari timur ke barat dan mendorong air laut hangat menumpuk di dekat Indonesia.',
      'El Niño: pasat melemah (kadang berbalik) → air hangat mengalir kembali ke Pasifik tengah–timur.',
      'La Niña: pasat menguat → air hangat makin menumpuk di barat dan Pasifik timur makin dingin.',
    ],
    map: 'Lihat partikel angin di Pasifik tengah: gerakannya melambat saat El Niño dan makin rapat saat La Niña.',
    related: ['pasat', 'elnino', 'lanina', 'walker'],
  },
  kolamhangat: {
    title: 'Kolam air hangat Pasifik barat (Warm Pool)', group: 'El Niño & La Niña',
    short: 'Wilayah laut terluas dengan suhu permukaan paling hangat di bumi (umumnya di atas 28 °C), terletak di Pasifik barat dan perairan Indonesia.',
    why: [
      'Angin pasat terus mendorong air permukaan yang dipanaskan matahari ke arah barat, sehingga air hangat menumpuk di sini.',
      'Laut yang hangat → penguapan besar → udara naik → awan dan hujan lebat (cabang naik Sirkulasi Walker).',
      'Saat El Niño kolam ini bergeser ke Pasifik tengah; saat La Niña makin terkonsentrasi di dekat Indonesia.',
    ],
    map: 'Warna merah tua di sekitar Indonesia–Papua pada lapisan Suhu laut.',
    osn: 'Kolam air hangat inilah yang membuat Indonesia menjadi salah satu pusat konveksi (pembentukan awan hujan) terbesar di dunia.',
    related: ['walker', 'pasatpasifik', 'elnino'],
  },
  nino34: {
    title: 'Wilayah Niño 3.4', group: 'El Niño & La Niña',
    short: 'Kotak di Pasifik tengah (5° LU–5° LS, 170° BB–120° BB) yang suhu lautnya dipakai sebagai patokan utama El Niño dan La Niña.',
    why: [
      'Para ahli menghitung anomali suhu muka laut di kotak ini, yaitu selisihnya dari suhu rata-rata normal.',
      'Anomali ≥ +0,5 °C yang bertahan beberapa bulan → El Niño.',
      'Anomali ≤ −0,5 °C yang bertahan beberapa bulan → La Niña.',
      'Di antara keduanya → kondisi netral (normal).',
    ],
    map: 'Kotak bergaris "Niño 3.4" muncul saat lapisan Anomali dinyalakan. Pilih El Niño (memerah) atau La Niña (membiru).',
    osn: 'Indeks ini dipakai NOAA dan BMKG. Indikator lain yang sering ditanyakan adalah SOI (selisih tekanan Tahiti–Darwin): negatif saat El Niño, positif saat La Niña.',
    related: ['elnino', 'lanina', 'ensonetral'],
  },
  ensonetral: {
    title: 'Pasifik normal (ENSO netral)', group: 'El Niño & La Niña',
    short: 'Kondisi ketika suhu laut di Pasifik tengah mendekati rata-rata, yaitu bukan El Niño dan bukan La Niña.',
    why: [
      'Anomali di wilayah Niño 3.4 berada di antara −0,5 °C dan +0,5 °C.',
      'Pasat bertiup normal, air hangat berkumpul di dekat Indonesia, dan Sirkulasi Walker berjalan biasa.',
      'Musim hujan dan kemarau di Indonesia terutama diatur oleh monsun.',
    ],
    related: ['nino34', 'walker', 'elnino', 'lanina'],
  },
  iodbarat: {
    title: 'Kutub barat IOD', group: 'IOD',
    short: 'Wilayah Samudra Hindia bagian barat (50°–70° BT, 10° LU–10° LS), dekat pantai Afrika Timur.',
    why: [
      'IOD positif: kutub barat lebih hangat dari normal → awan hujan berkumpul di sini → Afrika Timur lebih basah.',
      'IOD negatif: kutub barat lebih dingin dari normal → Afrika Timur cenderung kering.',
      'Nilai IOD (DMI) dihitung sebagai anomali suhu kutub barat dikurangi kutub timur.',
    ],
    map: 'Kotak bergaris di Samudra Hindia barat (lapisan Anomali).',
    related: ['iodtimur', 'iodpositif', 'iodnegatif'],
  },
  iodtimur: {
    title: 'Kutub timur IOD', group: 'IOD',
    short: 'Wilayah Samudra Hindia bagian timur (90°–110° BT, 0°–10° LS), di barat Sumatra dan selatan Jawa.',
    why: [
      'IOD positif: kutub timur lebih dingin dari normal (angin tenggara menguat → upwelling) → Indonesia bagian barat lebih kering.',
      'IOD negatif: kutub timur lebih hangat dari normal → penguapan meningkat → Indonesia bagian barat lebih basah.',
    ],
    map: 'Kotak bergaris di barat Sumatra–selatan Jawa (lapisan Anomali).',
    related: ['iodbarat', 'iodpositif', 'iodnegatif', 'upwelling'],
  },
  walker: {
    title: 'Sirkulasi Walker', group: 'El Niño & La Niña',
    short: 'Sirkulasi udara arah timur–barat di sepanjang khatulistiwa Samudra Pasifik.',
    why: [
      'Normal: laut di dekat Indonesia hangat → udara naik → banyak hujan.',
      'Di Pasifik timur (Peru) laut dingin → udara turun → kering.',
      'Di permukaan, udara kembali ke barat sebagai angin pasat, lalu lingkaran ini berulang.',
    ],
    map: 'Penampang khatulistiwa di bawah peta: awan menandai udara naik, matahari menandai udara turun.',
    osn: 'Saat El Niño, cabang naik Sirkulasi Walker bergeser ke Pasifik tengah, sehingga di atas Indonesia udara justru turun.',
    related: ['elnino', 'lanina', 'pasat'],
  },
  elnino: {
    title: 'El Niño', group: 'El Niño & La Niña',
    short: 'Memanasnya laut di Pasifik tengah–timur karena angin pasat melemah. Dampaknya bagi Indonesia: lebih kering.',
    analogy: 'Pasat itu seperti kipas yang meniup air hangat di bak ke ujung barat. Saat kipasnya melemah, air hangat mengalir kembali ke timur.',
    why: [
      'Angin pasat melemah.',
      'Air hangat yang biasanya menumpuk di dekat Indonesia mengalir ke Pasifik tengah–timur.',
      'Awan hujan ikut pindah → Indonesia dan Australia kering, Peru–Ekuador banjir.',
      'Upwelling di Peru melemah → ikan berkurang.',
    ],
    map: 'Pilih El Niño dan nyalakan lapisan Anomali: kotak Niño 3.4 di Pasifik tengah memerah, perairan Indonesia membiru.',
    osn: 'Terjadi tiap 2–7 tahun dan memuncak sekitar Desember (nama "El Niño" = anak laki-laki, merujuk Natal). Indikatornya anomali Niño 3.4 > +0,5 °C dan SOI negatif. Tahun kuat: 1997, 2015, 2023.',
    related: ['nino34', 'lanina', 'walker', 'termoklin'],
  },
  lanina: {
    title: 'La Niña', group: 'El Niño & La Niña',
    short: 'Kebalikan El Niño: angin pasat menguat sehingga Pasifik timur makin dingin dan perairan Indonesia makin hangat → Indonesia lebih basah.',
    why: [
      'Angin pasat lebih kencang dari biasanya.',
      'Air hangat makin menumpuk di Pasifik barat dan perairan Indonesia.',
      'Penguapan dan awan bertambah → curah hujan di atas normal, kemarau basah, dan risiko banjir.',
    ],
    map: 'Pilih La Niña: Pasifik tengah–timur membiru.',
    osn: 'Indikatornya anomali Niño 3.4 < −0,5 °C dan SOI positif. Contoh: 2010–2011, 2020–2022.',
    related: ['elnino', 'walker'],
  },
  termoklin: {
    title: 'Termoklin', group: 'El Niño & La Niña',
    short: 'Lapisan di dalam laut tempat suhu turun drastis: di atasnya air hangat, di bawahnya air dingin.',
    why: [
      'Pasat menumpuk air hangat di barat → termoklin dalam di dekat Indonesia dan dangkal di dekat Peru.',
      'Saat El Niño termoklin menjadi lebih datar; saat La Niña lebih miring.',
    ],
    map: 'Garis putus-putus hitam pada penampang khatulistiwa.',
    related: ['upwelling', 'elnino'],
  },
  upwelling: {
    title: 'Upwelling', group: 'El Niño & La Niña',
    short: 'Naiknya air laut dingin yang kaya nutrien dari bawah ke permukaan.',
    why: ['Angin mendorong air permukaan menjauh dari pantai.', 'Air dingin dari bawah naik menggantikannya.', 'Nutrien → plankton → ikan melimpah.'],
    osn: 'Contoh: Peru (ikan anchovy), Laut Banda dan selatan Jawa saat Monsun Timur. El Niño melemahkan upwelling Peru.',
    related: ['termoklin', 'elnino', 'monsuntimur'],
  },
  iod: {
    title: 'IOD (Indian Ocean Dipole)', group: 'IOD',
    short: 'Selisih suhu laut antara Samudra Hindia bagian barat (dekat Afrika) dan bagian timur (dekat Sumatra).',
    analogy: 'Bisa disebut "El Niño-nya Samudra Hindia": sisi mana yang lebih hangat, ke sanalah awan hujan berkumpul.',
    why: ['Fase positif: timur dingin, barat hangat.', 'Fase negatif: timur hangat, barat dingin.', 'Biasanya muncul Juni dan memuncak September–November.'],
    map: 'Bab IOD: lihat dua kotak bergaris di Samudra Hindia (kutub barat dan kutub timur).',
    related: ['iodpositif', 'iodnegatif', 'elnino'],
  },
  iodpositif: {
    title: 'IOD positif', group: 'IOD',
    short: 'Laut di barat Sumatra dan selatan Jawa lebih dingin dari biasanya → Indonesia bagian barat lebih kering.',
    why: ['Angin tenggara di sepanjang Sumatra–Jawa menguat → upwelling → laut mendingin.', 'Penguapan berkurang → awan hujan pindah ke Afrika Timur (banjir di sana).'],
    osn: 'El Niño ditambah IOD positif (contoh: 1997, 2006, 2015, 2023) = kemarau panjang dan kebakaran hutan besar di Sumatra–Kalimantan.',
    related: ['iod', 'iodnegatif', 'elnino'],
  },
  iodnegatif: {
    title: 'IOD negatif', group: 'IOD',
    short: 'Laut di barat Sumatra lebih hangat dari biasanya → Indonesia bagian barat lebih basah.',
    why: ['Penguapan dan konveksi meningkat di dekat Sumatra.', 'Afrika Timur cenderung lebih kering.'],
    osn: 'La Niña ditambah IOD negatif (contoh: 2010, 2016, 2022) = kemarau basah di Indonesia.',
    related: ['iod', 'iodpositif', 'lanina'],
  },
}
