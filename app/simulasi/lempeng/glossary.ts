import type { Term } from '../shared'

// Pop-up explanations for Lab Lempeng Tektonik. Every clickable label opens the term with the same name.
export const glossary = {
  // ── Dasar ───────────────────────────────────────────────
  lempeng: {
    title: 'Lempeng tektonik', group: 'Dasar',
    short: 'Potongan besar kulit luar bumi (litosfer) yang bergerak perlahan di atas lapisan yang lebih lunak.',
    analogy: 'Seperti kulit telur rebus yang retak: kulitnya terbagi menjadi kepingan-kepingan yang bisa sedikit bergeser.',
    why: [
      'Litosfer tidak utuh, tetapi terpecah menjadi sekitar 15 lempeng besar dan puluhan lempeng kecil.',
      'Lempeng "mengapung" di atas astenosfer yang plastis (bisa mengalir sangat lambat).',
      'Kecepatannya hanya beberapa sentimeter per tahun, kira-kira secepat kuku tumbuh.',
    ],
    map: 'Setiap warna di peta adalah satu lempeng menurut model PB2002 (Bird, 2003), yang memetakan 52 lempeng.',
    osn: 'Hampir semua gempa, gunung api, palung, dan pegunungan lipatan muda berada di batas lempeng.',
    related: ['litosfer', 'astenosfer', 'gayapenggerak'],
  },
  litosfer: {
    title: 'Litosfer', group: 'Dasar',
    short: 'Lapisan terluar bumi yang kaku: kerak ditambah bagian paling atas mantel, tebalnya sekitar 100 km.',
    why: ['Litosfer kaku dan mudah patah, sehingga terpecah menjadi lempeng.', 'Litosfer samudra lebih tipis dan lebih berat (padat) daripada litosfer benua.'],
    related: ['kerak', 'astenosfer', 'lempeng'],
  },
  astenosfer: {
    title: 'Astenosfer', group: 'Dasar',
    short: 'Lapisan mantel atas (kira-kira 100–350 km) yang panas dan plastis, tempat lempeng bergerak di atasnya.',
    analogy: 'Seperti aspal yang panas: padat, tetapi bisa mengalir sangat pelan bila ditekan terus-menerus.',
    why: ['Suhunya mendekati titik leleh batuan, sehingga batuannya lunak dan bisa mengalir perlahan.', 'Aliran lambat inilah yang ikut menggerakkan lempeng di atasnya.'],
    related: ['mantel', 'konveksi', 'litosfer'],
  },
  kerak: {
    title: 'Kerak bumi', group: 'Struktur bumi',
    short: 'Lapisan paling luar dan paling tipis. Kerak samudra 5–10 km, kerak benua rata-rata 35 km (bisa sampai 70 km di bawah pegunungan).',
    why: ['Kerak samudra tersusun dari batuan basa (basalt), lebih berat → bisa menunjam (subduksi).', 'Kerak benua tersusun dari batuan asam (granit), lebih ringan → sulit menunjam.'],
    osn: 'Kerak benua disebut sial (silikon–aluminium), kerak samudra disebut sima (silikon–magnesium).',
    related: ['mantel', 'litosfer', 'subduksi'],
  },
  mantel: {
    title: 'Mantel bumi', group: 'Struktur bumi',
    short: 'Lapisan tebal di bawah kerak sampai kedalaman sekitar 2.900 km, menyusun sebagian besar volume bumi.',
    why: ['Batuan mantel padat tetapi sangat panas, sehingga bisa mengalir sangat lambat dalam jutaan tahun.', 'Panas dari inti membuat mantel bersirkulasi (arus konveksi).'],
    related: ['astenosfer', 'konveksi', 'inti'],
  },
  inti: {
    title: 'Inti bumi', group: 'Struktur bumi',
    short: 'Pusat bumi dari besi–nikel: inti luar cair (2.900–5.150 km) dan inti dalam padat (5.150–6.371 km).',
    why: [
      'Inti dalam bersuhu sekitar 5.000–6.000 °C, tetapi tetap padat karena tekanannya sangat besar.',
      'Aliran besi cair di inti luar menghasilkan medan magnet bumi.',
    ],
    osn: 'Gelombang S (sekunder) tidak bisa merambat melalui inti luar yang cair. Dari sinilah ilmuwan tahu inti luar berwujud cair.',
    related: ['intiluar', 'intidalam', 'mantel'],
  },
  intiluar: {
    title: 'Inti luar (cair)', group: 'Struktur bumi',
    short: 'Lapisan besi–nikel cair pada kedalaman sekitar 2.900–5.150 km.',
    why: ['Suhunya sangat tinggi, dan tekanannya belum cukup untuk membuat besi memadat.', 'Aliran besi cair di sini menghasilkan medan magnet bumi (efek dinamo).'],
    osn: 'Gelombang S tidak bisa merambat melalui zat cair, sehingga muncul "zona bayangan" gelombang S. Inilah bukti bahwa inti luar cair.',
    related: ['intidalam', 'inti', 'mantel'],
  },
  intidalam: {
    title: 'Inti dalam (padat)', group: 'Struktur bumi',
    short: 'Bola besi–nikel padat di pusat bumi (kedalaman sekitar 5.150–6.371 km).',
    why: ['Suhunya sekitar 5.000–6.000 °C, kira-kira sepanas permukaan matahari.', 'Tetap padat karena tekanan di pusat bumi sangat besar.'],
    related: ['intiluar', 'inti'],
  },
  konveksi: {
    title: 'Arus konveksi mantel', group: 'Penggerak lempeng',
    short: 'Perputaran lambat batuan mantel: bagian panas naik, bagian dingin turun, dan lempeng di atasnya ikut terseret.',
    analogy: 'Seperti air yang dipanaskan di panci: air panas naik di tengah, menyebar ke pinggir, mendingin, lalu turun lagi.',
    why: ['Panas dari inti memanaskan mantel bagian bawah.', 'Mantel panas naik (misalnya di bawah punggung tengah samudra), mendingin, lalu turun di zona subduksi.'],
    map: 'Lihat panah melingkar pada diagram lapisan bumi.',
    related: ['gayapenggerak', 'mor', 'subduksi'],
  },
  gayapenggerak: {
    title: 'Gaya penggerak lempeng', group: 'Penggerak lempeng',
    short: 'Tiga penyebab utama lempeng bergerak: arus konveksi, dorongan punggungan (ridge push), dan tarikan lempeng (slab pull).',
    why: [
      'Arus konveksi: mantel yang bersirkulasi menyeret lempeng.',
      'Dorongan punggungan (ridge push): lempeng meluncur menjauh dari punggung tengah samudra yang lebih tinggi.',
      'Tarikan lempeng (slab pull): ujung lempeng yang menunjam dingin dan berat, sehingga menarik sisa lempeng. Gaya ini dianggap paling besar.',
    ],
    osn: 'Lempeng yang punya zona subduksi panjang (Pasifik, Nazca) bergerak paling cepat, sehingga mendukung pentingnya slab pull.',
    related: ['konveksi', 'subduksi', 'mor'],
  },
  wegener: {
    title: 'Teori apungan benua (Alfred Wegener)', group: 'Sejarah teori',
    short: 'Pada 1912 Alfred Wegener mengusulkan bahwa benua-benua dulu menyatu lalu bergerak saling menjauh.',
    why: [
      'Bukti: garis pantai Amerika Selatan dan Afrika cocok seperti potongan puzzle.',
      'Fosil yang sama (misalnya Mesosaurus dan Glossopteris) ditemukan di benua yang kini terpisah samudra.',
      'Batuan, pegunungan, dan jejak glasiasi purba di benua berbeda saling bersambung.',
      'Wegener belum bisa menjelaskan gaya penggeraknya, sehingga teorinya baru diterima setelah ditemukan pemekaran dasar laut (1960-an) dan menjadi teori tektonik lempeng.',
    ],
    related: ['pangea', 'mor'],
  },
  pangea: {
    title: 'Pangea', group: 'Sejarah teori',
    short: 'Superbenua yang menyatukan hampir semua daratan, mulai pecah sekitar 200 juta tahun lalu.',
    why: ['Pangea pecah menjadi Laurasia (utara) dan Gondwana (selatan).', 'Keduanya terus pecah menjadi benua-benua sekarang. Samudra Atlantik terbentuk dari pemekaran ini.'],
    related: ['wegener', 'atlantik'],
  },

  // ── Batas lempeng ──────────────────────────────────────
  divergen: {
    title: 'Batas divergen (saling menjauh)', group: 'Batas lempeng',
    short: 'Dua lempeng bergerak saling menjauh; magma naik mengisi celah dan membentuk kerak baru.',
    why: [
      'Lempeng tertarik menjauh → tekanan di bawahnya turun → mantel melebur sebagian menjadi magma.',
      'Magma naik dan membeku menjadi kerak samudra baru.',
      'Di samudra terbentuk punggung tengah samudra; di benua terbentuk lembah retakan (rift valley).',
    ],
    map: 'Garis oranye di peta.',
    osn: 'Gempa di batas divergen umumnya dangkal dan magnitudonya relatif kecil. Gunung apinya bersifat efusif (lava encer basalt), contohnya di Islandia.',
    related: ['mor', 'rift', 'atlantik', 'afrikatimur'],
  },
  mor: {
    title: 'Punggung tengah samudra (mid-ocean ridge)', group: 'Batas lempeng',
    short: 'Pegunungan bawah laut di batas divergen, tempat kerak samudra baru terbentuk.',
    why: [
      'Magma terus keluar di tengah punggungan, sehingga dasar laut "memekar" ke dua arah (sea-floor spreading).',
      'Makin jauh dari punggungan, batuan dasar laut makin tua.',
      'Saat batuan membeku, mineral magnetiknya merekam arah medan magnet bumi. Akibatnya terbentuk pola "pita magnet" yang simetris di kiri–kanan punggungan.',
    ],
    map: 'Lihat diagram penampang divergen: pita warna bergerak menjauh dari tengah.',
    osn: 'Pita magnet simetris dan umur batuan dasar laut adalah bukti utama pemekaran dasar laut (Hess dan Vine–Matthews, 1960-an).',
    related: ['divergen', 'atlantik', 'epr'],
  },
  rift: {
    title: 'Lembah retakan (rift valley)', group: 'Batas lempeng',
    short: 'Lembah memanjang di daratan yang terbentuk ketika benua mulai terbelah oleh batas divergen.',
    why: ['Kerak benua meregang dan menipis.', 'Blok di tengah turun di antara dua sesar (graben), sehingga membentuk lembah panjang dan danau-danau dalam.', 'Bila terus berlanjut, laut bisa masuk dan terbentuk samudra baru (contohnya Laut Merah).'],
    related: ['afrikatimur', 'divergen'],
  },
  konvergen: {
    title: 'Batas konvergen (saling mendekat)', group: 'Batas lempeng',
    short: 'Dua lempeng bergerak saling mendekat dan bertumbukan.',
    why: [
      'Samudra–benua atau samudra–samudra: lempeng samudra yang lebih berat menunjam (subduksi) → palung, gempa, dan busur gunung api.',
      'Benua–benua: keduanya sama ringan sehingga tidak ada yang menunjam → kerak terlipat dan menebal → pegunungan lipatan tinggi.',
    ],
    map: 'Garis merah di peta (data PB2002 mencakup zona subduksi dan zona tumbukan).',
    related: ['subduksi', 'kolisi', 'palung'],
  },
  subduksi: {
    title: 'Subduksi (penunjaman)', group: 'Batas lempeng',
    short: 'Lempeng samudra yang berat menyusup ke bawah lempeng lain dan tenggelam ke mantel.',
    why: [
      'Di tempat lempeng mulai menunjam terbentuk palung laut yang dalam.',
      'Gesekan antarlempeng menimbulkan gempa, dari yang dangkal di dekat palung sampai yang dalam di bawah daratan.',
      'Sekitar kedalaman 100 km, air dari lempeng yang menunjam membuat mantel di atasnya melebur → magma naik → busur gunung api.',
    ],
    map: 'Lihat diagram penampang subduksi dan titik-titik gempa yang makin dalam ke arah daratan.',
    osn: 'Urutan dari laut ke darat di zona subduksi: palung → prisma akresi → cekungan muka busur → busur gunung api → cekungan belakang busur.',
    related: ['palung', 'busurvulkanik', 'benioff', 'megathrust'],
  },
  palung: {
    title: 'Palung laut', group: 'Batas lempeng',
    short: 'Cekungan dasar laut yang sangat dalam, memanjang di tempat lempeng menunjam.',
    why: ['Lempeng samudra melengkung ke bawah saat mulai menunjam, sehingga dasar laut di situ menjadi sangat dalam.'],
    osn: 'Palung Mariana (Challenger Deep, sekitar 10.900 m) adalah titik terdalam di bumi. Palung Sunda/Jawa (sekitar 7.000 m) adalah yang terdalam di Samudra Hindia.',
    related: ['subduksi', 'palungjawa', 'mariana'],
  },
  busurvulkanik: {
    title: 'Busur gunung api (busur vulkanik)', group: 'Batas lempeng',
    short: 'Deretan gunung api yang sejajar dengan palung, terbentuk di atas lempeng yang menunjam.',
    why: [
      'Lempeng yang menunjam membawa air laut di dalam mineralnya.',
      'Sekitar kedalaman 100 km air dilepaskan, sehingga titik leleh mantel di atasnya turun → terbentuk magma.',
      'Magma naik ke permukaan dan membentuk deretan gunung api yang berjarak sekitar 100–300 km dari palung.',
    ],
    map: 'Segitiga merah di peta Indonesia: deretan gunung api Sumatra–Jawa–Bali–Nusa Tenggara sejajar dengan Palung Sunda.',
    osn: 'Gunung api di zona subduksi umumnya eksplosif (magma andesit yang kental dan kaya gas), contohnya Merapi, Krakatau, dan Tambora.',
    related: ['subduksi', 'gunungapiindonesia', 'krakatau'],
  },
  kolisi: {
    title: 'Tumbukan benua (kolisi)', group: 'Batas lempeng',
    short: 'Dua lempeng benua bertabrakan. Karena sama-sama ringan, keduanya tidak menunjam tetapi terlipat dan terangkat.',
    why: ['Kerak benua terlipat, tersesar naik, dan menebal.', 'Hasilnya pegunungan lipatan yang sangat tinggi dan dataran tinggi yang luas.', 'Gempa sering terjadi, tetapi gunung api jarang.'],
    map: 'Lihat diagram penampang tumbukan benua dan batas lempeng di Himalaya.',
    related: ['himalaya', 'konvergen'],
  },
  transform: {
    title: 'Batas transform (berpapasan)', group: 'Batas lempeng',
    short: 'Dua lempeng bergeser mendatar saling berpapasan; kerak tidak dibuat dan tidak dihancurkan.',
    why: [
      'Lempeng tersangkut, tegangan menumpuk, lalu tiba-tiba lepas → gempa dangkal yang bisa merusak.',
      'Jalan, pagar, atau sungai yang melintasi sesar bisa terlihat bergeser.',
      'Banyak sesar transform memotong punggung tengah samudra, sehingga punggungan terlihat "patah-patah".',
    ],
    map: 'Garis hijau di peta.',
    related: ['sanandreas', 'palukoro', 'sesarsumatra'],
  },

  // ── Gempa ──────────────────────────────────────────────
  cincinapi: {
    title: 'Cincin Api Pasifik (Ring of Fire)', group: 'Gempa bumi',
    short: 'Sabuk berbentuk tapal kuda di sekeliling Samudra Pasifik yang dipenuhi zona subduksi, gunung api, dan gempa.',
    why: [
      'Lempeng Pasifik dan lempeng-lempeng kecil di sekitarnya menunjam di hampir seluruh tepinya.',
      'Sekitar 90% gempa dunia dan sekitar 75% gunung api aktif berada di sabuk ini.',
    ],
    map: 'Nyalakan lapisan Gempa: titik-titik membentuk cincin di tepi Pasifik, dari Chili, Amerika, Alaska, Jepang, Filipina, sampai Indonesia dan Selandia Baru.',
    osn: 'Indonesia dilalui dua jalur: Cincin Api Pasifik dan Sabuk Alpide (Mediterania), yang bertemu di sekitar Laut Banda.',
    related: ['subduksi', 'busurvulkanik'],
  },
  hiposenter: {
    title: 'Hiposenter dan episentrum', group: 'Gempa bumi',
    short: 'Hiposenter adalah titik asal gempa di dalam bumi. Episentrum adalah titik di permukaan tepat di atas hiposenter.',
    why: ['Peta gempa menggambar episentrum. Kedalaman hiposenter ditunjukkan dengan warna.'],
    osn: 'Jarak episentrum dihitung dari selisih waktu tiba gelombang P dan S (rumus Laska untuk jarak kurang dari 10.000 km).',
    related: ['kedalaman', 'magnitudo'],
  },
  kedalaman: {
    title: 'Gempa dangkal, menengah, dan dalam', group: 'Gempa bumi',
    short: 'Berdasarkan kedalaman hiposenter: dangkal < 70 km, menengah 70–300 km, dalam 300–700 km.',
    why: [
      'Gempa dangkal terjadi di semua jenis batas lempeng dan paling merusak.',
      'Gempa menengah dan dalam hanya terjadi di zona subduksi, di dalam lempeng yang sedang menunjam.',
      'Di bawah sekitar 700 km tidak ada gempa karena batuan terlalu panas untuk patah.',
    ],
    map: 'Warna titik gempa: merah = dangkal, kuning = menengah, biru = dalam.',
    related: ['benioff', 'subduksi'],
  },
  benioff: {
    title: 'Zona Wadati–Benioff', group: 'Gempa bumi',
    short: 'Bidang miring berisi hiposenter gempa yang makin dalam ke arah daratan, menandai lempeng yang menunjam.',
    why: [
      'Gempa terjadi di dalam lempeng samudra yang dingin dan kaku saat lempeng itu tenggelam.',
      'Bila hiposenter digambar pada penampang, titik-titiknya membentuk garis miring, yaitu jejak lempeng yang menunjam.',
    ],
    map: 'Lihat diagram "Penampang gempa di bawah Jawa": data gempa asli USGS membentuk garis miring dari palung ke utara.',
    osn: 'Kemiringan zona Benioff menunjukkan sudut penunjaman, dan arah kemiringannya menunjukkan arah lempeng menunjam.',
    related: ['subduksi', 'kedalaman', 'palungjawa'],
  },
  magnitudo: {
    title: 'Magnitudo gempa', group: 'Gempa bumi',
    short: 'Ukuran energi yang dilepaskan gempa. Kini umumnya memakai magnitudo momen (Mw).',
    why: ['Naik 1 angka berarti amplitudo gelombang 10× lebih besar dan energi sekitar 32× lebih besar.', 'Jadi gempa M9 melepaskan energi sekitar 1.000× lebih besar daripada gempa M7.'],
    osn: 'Magnitudo (energi, satu angka per gempa) berbeda dengan intensitas (skala MMI: tingkat guncangan dan kerusakan di suatu tempat, berbeda-beda per lokasi).',
    related: ['hiposenter'],
  },
  megathrust: {
    title: 'Gempa megathrust', group: 'Gempa bumi',
    short: 'Gempa besar di bidang pertemuan dua lempeng pada zona subduksi; bisa mencapai M9 dan memicu tsunami.',
    why: [
      'Lempeng atas tersangkut pada lempeng yang menunjam dan perlahan tertekan selama ratusan tahun.',
      'Saat tiba-tiba lepas, dasar laut terangkat → air laut terdorong → tsunami.',
    ],
    osn: 'Semua gempa dengan magnitudo 9 dalam sejarah modern adalah gempa megathrust, misalnya Chili 1960 (M9,5), Aceh 2004, dan Tohoku 2011.',
    related: ['tsunami', 'aceh2004', 'subduksi'],
  },
  tsunami: {
    title: 'Tsunami', group: 'Gempa bumi',
    short: 'Rangkaian gelombang laut sangat panjang akibat dasar laut tiba-tiba berubah, biasanya karena gempa dangkal besar di bawah laut.',
    why: [
      'Gempa naik/turun (bukan mendatar) memindahkan kolom air laut di atasnya.',
      'Di laut dalam gelombangnya rendah tetapi sangat cepat (bisa lebih dari 700 km/jam).',
      'Mendekati pantai gelombang melambat dan meninggi drastis.',
      'Longsor bawah laut dan letusan gunung api juga bisa memicu tsunami.',
    ],
    osn: 'Tanda alam tsunami: guncangan kuat atau lama, air laut surut tiba-tiba, dan suara gemuruh dari laut. Segera evakuasi ke tempat tinggi.',
    related: ['megathrust', 'aceh2004', 'palu2018', 'krakatau'],
  },

  // ── Lempeng ────────────────────────────────────────────
  pasifik: {
    title: 'Lempeng Pasifik', group: 'Nama lempeng',
    short: 'Lempeng terbesar di bumi, hampir seluruhnya lempeng samudra, bergerak ke arah barat laut sekitar 7–10 cm/tahun.',
    why: ['Di tepi baratnya lempeng ini menunjam (Jepang, Mariana, Tonga) → palung terdalam dan gempa dalam.', 'Di tepi timurnya terdapat Punggungan Pasifik Timur (divergen) dan Sesar San Andreas (transform).'],
    related: ['cincinapi', 'mariana', 'epr'],
  },
  eurasia: {
    title: 'Lempeng Eurasia', group: 'Nama lempeng',
    short: 'Lempeng benua yang luas, mencakup sebagian besar Eropa dan Asia.',
    why: ['Di selatan bertumbukan dengan Lempeng India (Himalaya) dan Arab.', 'Dalam buku pelajaran Indonesia, wilayah Sumatra, Jawa, dan Kalimantan disebut berada di Lempeng Eurasia.'],
    map: 'Pada data PB2002, bagian Asia Tenggara dipisahkan sebagai Lempeng Sunda.',
    related: ['sunda', 'himalaya'],
  },
  sunda: {
    title: 'Lempeng Sunda', group: 'Nama lempeng',
    short: 'Lempeng di Asia Tenggara (Sumatra, Jawa, Kalimantan, Semenanjung Malaya, Laut Cina Selatan) yang dalam model modern dipisahkan dari Eurasia.',
    why: [
      'Pengukuran GPS menunjukkan blok ini bergerak sedikit berbeda dari Eurasia.',
      'Dalam buku pelajaran, blok ini biasanya masih disebut bagian dari Lempeng Eurasia.',
      'Kalimantan berada di tengah lempeng ini, jauh dari batas lempeng, sehingga relatif paling aman dari gempa besar dan tidak punya gunung api aktif.',
    ],
    related: ['eurasia', 'indoaustralia', 'paparan'],
  },
  indoaustralia: {
    title: 'Lempeng Indo-Australia', group: 'Nama lempeng',
    short: 'Lempeng yang membawa India dan Australia, bergerak ke arah utara sekitar 5–7 cm/tahun.',
    why: [
      'Di selatan Sumatra–Jawa–Nusa Tenggara lempeng ini menunjam di Palung Sunda → gempa dan busur gunung api Indonesia.',
      'Di utara bagian India bertumbukan dengan Eurasia → Himalaya.',
      'Model PB2002 membaginya menjadi Lempeng India dan Lempeng Australia karena keduanya bergerak sedikit berbeda.',
    ],
    related: ['palungjawa', 'himalaya', 'busurbanda'],
  },
  filipina: {
    title: 'Lempeng Laut Filipina', group: 'Nama lempeng',
    short: 'Lempeng samudra kecil di antara Pasifik dan Eurasia, menunjam di bawah Filipina dan Jepang selatan.',
    why: ['Ikut membentuk kerumitan tektonik Sulawesi Utara–Maluku Utara (misalnya Laut Maluku dengan dua arah subduksi).'],
    related: ['pasifik', 'cincinapi'],
  },
  nazca: {
    title: 'Lempeng Nazca', group: 'Nama lempeng',
    short: 'Lempeng samudra di Pasifik timur yang menunjam di bawah Amerika Selatan.',
    why: ['Penunjaman ini membentuk Palung Peru–Chili dan Pegunungan Andes, lengkap dengan gunung api dan gempa besar.'],
    related: ['andes', 'chile2010'],
  },
  amerikautara: { title: 'Lempeng Amerika Utara', group: 'Nama lempeng', short: 'Lempeng yang membawa Amerika Utara, Greenland, dan separuh barat Samudra Atlantik utara.', why: ['Di timur menjauh dari Eurasia di Punggungan Tengah Atlantik.', 'Di barat bergesekan dengan Lempeng Pasifik di Sesar San Andreas.'], related: ['atlantik', 'sanandreas'] },
  amerikaselatan: { title: 'Lempeng Amerika Selatan', group: 'Nama lempeng', short: 'Lempeng yang membawa Amerika Selatan dan separuh barat Atlantik selatan.', why: ['Di barat ditunjam oleh Lempeng Nazca → Andes.', 'Di timur menjauh dari Afrika di Punggungan Tengah Atlantik.'], related: ['andes', 'atlantik'] },
  afrika: { title: 'Lempeng Afrika', group: 'Nama lempeng', short: 'Lempeng yang membawa sebagian besar Afrika; bagian timurnya sedang terbelah.', why: ['Lembah Retakan Afrika Timur memisahkan bagian Nubia (barat) dan Somalia (timur). Dalam data PB2002 keduanya sudah dipisah menjadi Lempeng Afrika dan Lempeng Somalia.'], related: ['afrikatimur', 'atlantik'] },
  antarktika: { title: 'Lempeng Antarktika', group: 'Nama lempeng', short: 'Lempeng yang membawa benua Antarktika dan dasar laut di sekitarnya.', why: ['Hampir seluruh tepinya berupa punggungan divergen, sehingga lempeng ini relatif diam dan "dikelilingi" kerak samudra baru.'], related: ['divergen'] },
  arab: { title: 'Lempeng Arab', group: 'Nama lempeng', short: 'Lempeng yang terpisah dari Afrika oleh Laut Merah dan bergerak ke utara menumbuk Eurasia.', why: ['Laut Merah adalah contoh samudra muda yang terbentuk dari batas divergen.', 'Tumbukannya dengan Eurasia membentuk Pegunungan Zagros di Iran.'], related: ['rift', 'kolisi'] },

  // ── Contoh di dunia ────────────────────────────────────
  atlantik: {
    title: 'Punggungan Tengah Atlantik', group: 'Contoh batas lempeng',
    short: 'Punggung tengah samudra yang membelah Samudra Atlantik dari utara ke selatan; Amerika dan Eropa–Afrika menjauh sekitar 2–5 cm/tahun.',
    why: ['Samudra Atlantik terus melebar sejak Pangea pecah.', 'Islandia adalah bagian punggungan ini yang muncul di atas laut, sehingga di sana batas divergen bisa dilihat di darat.'],
    related: ['mor', 'divergen', 'pangea'],
  },
  epr: {
    title: 'Punggungan Pasifik Timur (East Pacific Rise)', group: 'Contoh batas lempeng',
    short: 'Punggung tengah samudra di Pasifik timur, salah satu yang paling cepat memekar di bumi (bisa lebih dari 15 cm/tahun).',
    why: ['Karena pemekarannya cepat, punggungan ini lebih landai daripada Punggungan Tengah Atlantik yang lambat.'],
    related: ['mor', 'pasifik', 'nazca'],
  },
  afrikatimur: {
    title: 'Lembah Retakan Afrika Timur', group: 'Contoh batas lempeng',
    short: 'Rangkaian lembah retakan dari Ethiopia sampai Mozambik, tempat benua Afrika sedang terbelah.',
    why: ['Di lembah ini terdapat danau-danau panjang dan dalam (Tanganyika, Malawi) serta gunung api (Kilimanjaro).', 'Jutaan tahun lagi Afrika timur bisa terpisah dan laut masuk.'],
    related: ['rift', 'divergen', 'afrika'],
  },
  andes: {
    title: 'Pegunungan Andes dan Palung Peru–Chili', group: 'Contoh batas lempeng',
    short: 'Contoh klasik subduksi samudra–benua: Lempeng Nazca menunjam di bawah Amerika Selatan.',
    why: ['Terbentuk palung di lepas pantai, pegunungan lipatan tinggi, dan deretan gunung api di daratan.', 'Gempa terbesar yang pernah tercatat, Chili 1960 (M9,5), terjadi di sini.'],
    related: ['subduksi', 'nazca', 'chile2010'],
  },
  himalaya: {
    title: 'Pegunungan Himalaya', group: 'Contoh batas lempeng',
    short: 'Hasil tumbukan benua India dengan Eurasia yang dimulai sekitar 50 juta tahun lalu dan masih berlangsung.',
    why: [
      'India terus bergerak ke utara sekitar 4–5 cm/tahun, sehingga Himalaya masih terus naik.',
      'Batuan laut berisi fosil ditemukan di puncak Everest (8.849 m), sisa dasar laut purba yang terangkat.',
    ],
    related: ['kolisi', 'indoaustralia', 'eurasia'],
  },
  sanandreas: {
    title: 'Sesar San Andreas', group: 'Contoh batas lempeng',
    short: 'Batas transform di California tempat Lempeng Pasifik bergeser ke barat laut terhadap Lempeng Amerika Utara.',
    why: ['Panjangnya sekitar 1.200 km.', 'Pergeserannya menyebabkan gempa besar, misalnya San Francisco 1906.'],
    related: ['transform', 'pasifik'],
  },
  mariana: {
    title: 'Palung Mariana', group: 'Contoh batas lempeng',
    short: 'Palung terdalam di bumi (sekitar 10.900 m) tempat Lempeng Pasifik yang tua dan berat menunjam di bawah Lempeng Laut Filipina.',
    why: ['Lempeng yang menunjam sangat tua dan dingin, sehingga tenggelam curam dan menghasilkan gempa sampai kedalaman sekitar 700 km.'],
    related: ['palung', 'pasifik', 'filipina'],
  },
  chile2010: {
    title: 'Gempa Chili 2010 (M8,8)', group: 'Gempa bersejarah',
    short: 'Gempa megathrust 27 Februari 2010 di lepas pantai Maule, Chili, akibat Lempeng Nazca menunjam di bawah Amerika Selatan.',
    why: ['Memicu tsunami di pesisir Chili dan menelan ratusan korban jiwa.'],
    related: ['megathrust', 'andes'],
  },
  tohoku2011: {
    title: 'Gempa Tohoku, Jepang 2011 (M9,1)', group: 'Gempa bersejarah',
    short: 'Gempa megathrust 11 Maret 2011 akibat Lempeng Pasifik menunjam di bawah Jepang timur laut.',
    why: ['Tsunami setinggi lebih dari 30 m di beberapa tempat.', 'Sekitar 18.000 orang meninggal atau hilang, dan memicu bencana nuklir Fukushima.'],
    related: ['megathrust', 'tsunami', 'pasifik'],
  },

  // ── Indonesia ──────────────────────────────────────────
  palungjawa: {
    title: 'Palung Sunda (Palung Jawa)', group: 'Tektonik Indonesia',
    short: 'Palung sepanjang barat Sumatra sampai selatan Nusa Tenggara, tempat Lempeng Indo-Australia menunjam di bawah Lempeng Sunda/Eurasia.',
    why: [
      'Kedalamannya sekitar 7.000 m, palung terdalam di Samudra Hindia.',
      'Laju penunjaman sekitar 5–7 cm/tahun.',
      'Penunjaman ini menghasilkan gempa megathrust (Aceh 2004), busur gunung api, dan pulau-pulau busur luar seperti Simeulue, Nias, dan Mentawai.',
    ],
    map: 'Garis merah di selatan dan barat Indonesia. Gempa di dekatnya dangkal, makin ke utara makin dalam.',
    related: ['subduksi', 'busurvulkanik', 'benioff', 'aceh2004'],
  },
  busurbanda: {
    title: 'Busur Banda', group: 'Tektonik Indonesia',
    short: 'Busur pulau yang melengkung tajam di Indonesia timur (Timor–Tanimbar–Seram–Banda), tempat benua Australia mulai bertumbukan dengan busur kepulauan.',
    why: [
      'Ujung timur penunjaman Sunda bertemu tepi benua Australia yang ringan dan sulit menunjam.',
      'Lempeng yang menunjam melengkung seperti sendok, sehingga terjadi gempa sangat dalam di Laut Banda (lebih dari 500 km).',
    ],
    map: 'Lihat titik-titik biru (gempa dalam) di Laut Banda.',
    osn: 'Busur dalam (vulkanik): Banda Api, Gunung Api Wetar. Busur luar (non-vulkanik): Timor, Tanimbar, Seram. Pola busur ganda ini sering ditanyakan.',
    related: ['indoaustralia', 'kedalaman', 'busurvulkanik'],
  },
  sesarsumatra: {
    title: 'Sesar Sumatra (Semangko)', group: 'Tektonik Indonesia',
    short: 'Sesar mendatar menganan sepanjang sekitar 1.900 km di sepanjang Bukit Barisan, dari Aceh sampai Selat Sunda.',
    why: [
      'Lempeng Indo-Australia menunjam miring (tidak tegak lurus) di bawah Sumatra.',
      'Komponen gerak yang menyamping "dilepaskan" lewat sesar mendatar di daratan ini.',
      'Sesar ini sering memicu gempa darat dangkal yang merusak, dan membentuk lembah serta danau memanjang (misalnya Danau Singkarak).',
    ],
    map: 'Label di sepanjang Bukit Barisan. Sesar ini tidak termasuk batas lempeng dalam data PB2002, sehingga garisnya tidak digambar.',
    related: ['transform', 'subduksi', 'palungjawa'],
  },
  palukoro: {
    title: 'Sesar Palu–Koro', group: 'Tektonik Indonesia',
    short: 'Sesar mendatar mengiri di Sulawesi Tengah yang membelah Kota Palu, salah satu sesar paling aktif di Indonesia (sekitar 4 cm/tahun).',
    why: ['Sesar inilah yang bergerak saat gempa Palu 2018.', 'Lembah Palu dan Teluk Palu memanjang mengikuti jalur sesar.'],
    map: 'Label di Sulawesi Tengah. Sesar ini tidak termasuk batas lempeng dalam data PB2002, sehingga garisnya tidak digambar.',
    related: ['palu2018', 'transform'],
  },
  paparan: {
    title: 'Paparan Sunda dan Paparan Sahul', group: 'Tektonik Indonesia',
    short: 'Laut dangkal di atas tepi benua: Paparan Sunda (Sumatra, Jawa, Kalimantan) di Lempeng Sunda/Eurasia, Paparan Sahul (Papua, Aru) di Lempeng Australia.',
    why: ['Saat zaman es muka laut turun sekitar 120 m, sehingga paparan ini menjadi daratan yang menghubungkan pulau-pulau dengan Asia dan Australia.', 'Di antara keduanya terdapat zona peralihan yang dalam (Sulawesi, Maluku, Nusa Tenggara).'],
    osn: 'Ini terkait dengan garis Wallace dan Weber dalam persebaran flora–fauna.',
    related: ['sunda', 'indoaustralia'],
  },
  gunungapiindonesia: {
    title: 'Gunung api Indonesia', group: 'Tektonik Indonesia',
    short: 'Indonesia memiliki sekitar 127 gunung api aktif, terbanyak di dunia, hampir semuanya di busur gunung api zona subduksi.',
    why: ['Busur Sunda: Sumatra–Jawa–Bali–Nusa Tenggara.', 'Busur Banda dan Sulawesi Utara–Halmahera (bagian dari Cincin Api Pasifik).', 'Kalimantan tidak memiliki gunung api aktif karena jauh dari zona subduksi.'],
    map: 'Segitiga merah menunjukkan gunung api utama (posisi dibulatkan).',
    related: ['busurvulkanik', 'krakatau', 'tambora', 'toba', 'merapi'],
  },
  krakatau: {
    title: 'Krakatau (1883)', group: 'Gunung api Indonesia',
    short: 'Letusan dahsyat 26–27 Agustus 1883 di Selat Sunda yang memicu tsunami dan menewaskan lebih dari 36.000 orang.',
    why: [
      'Gunungnya runtuh membentuk kaldera bawah laut.',
      'Suara letusannya terdengar sampai ribuan kilometer, dan abunya membuat langit dunia memerah berbulan-bulan.',
      'Anak Krakatau muncul pada 1927. Longsoran lerengnya pada 22 Desember 2018 memicu tsunami Selat Sunda.',
    ],
    related: ['tsunami', 'busurvulkanik'],
  },
  tambora: {
    title: 'Tambora (1815)', group: 'Gunung api Indonesia',
    short: 'Letusan terbesar dalam sejarah tercatat (VEI 7), April 1815 di Sumbawa.',
    why: ['Puluhan ribu orang meninggal akibat letusan, kelaparan, dan wabah.', 'Abu dan aerosol sulfat mendinginkan iklim dunia, sehingga 1816 dikenal sebagai "tahun tanpa musim panas" di Eropa dan Amerika Utara.'],
    related: ['gunungapiindonesia', 'busurvulkanik'],
  },
  toba: {
    title: 'Toba (sekitar 74.000 tahun lalu)', group: 'Gunung api Indonesia',
    short: 'Letusan supervolcano (VEI 8), salah satu terbesar dalam 2 juta tahun terakhir, yang meninggalkan kaldera raksasa, kini Danau Toba.',
    why: ['Danau Toba adalah danau vulkano-tektonik terbesar di dunia (sekitar 100 × 30 km).', 'Pulau Samosir terangkat dari dasar kaldera setelah letusan (resurgent dome).'],
    related: ['gunungapiindonesia'],
  },
  merapi: {
    title: 'Merapi', group: 'Gunung api Indonesia',
    short: 'Salah satu gunung api paling aktif di Indonesia, di perbatasan Jawa Tengah–DIY.',
    why: ['Sering membentuk kubah lava yang runtuh menjadi awan panas (wedus gembel).', 'Letusan besar 2010 menewaskan lebih dari 300 orang.'],
    osn: 'Merapi menjadi contoh "tipe Merapi": awan panas guguran dari runtuhnya kubah lava.',
    related: ['gunungapiindonesia', 'busurvulkanik'],
  },
  aceh2004: {
    title: 'Gempa dan tsunami Aceh 2004 (M9,1)', group: 'Gempa bersejarah',
    short: 'Gempa megathrust 26 Desember 2004 di lepas pantai barat Aceh, salah satu gempa terbesar sejak pencatatan modern.',
    why: [
      'Bidang patahan sepanjang sekitar 1.300 km di Palung Sunda bergeser sampai belasan meter.',
      'Tsunaminya melanda 14 negara di sekitar Samudra Hindia dan menewaskan sekitar 230.000 orang, lebih dari separuhnya di Aceh.',
    ],
    osn: 'Peristiwa ini mendorong dibangunnya Sistem Peringatan Dini Tsunami Indonesia (InaTEWS).',
    related: ['megathrust', 'tsunami', 'palungjawa'],
  },
  nias2005: { title: 'Gempa Nias 2005 (M8,6)', group: 'Gempa bersejarah', short: 'Gempa megathrust 28 Maret 2005 di selatan bidang patahan Aceh 2004, menewaskan sekitar 900 orang di Nias dan Simeulue.', why: ['Gempa ini melanjutkan robekan zona subduksi ke arah selatan setelah gempa 2004.'], related: ['megathrust', 'aceh2004'] },
  yogya2006: { title: 'Gempa Yogyakarta 2006 (M6,3)', group: 'Gempa bersejarah', short: 'Gempa darat dangkal 27 Mei 2006 di selatan Yogyakarta yang menewaskan lebih dari 5.700 orang.', why: ['Bukan gempa megathrust, tetapi gempa sesar dangkal di daratan (dekat Sungai Opak).', 'Gempa yang tidak terlalu besar pun sangat merusak bila dangkal dan dekat permukiman padat.'], related: ['kedalaman', 'magnitudo'] },
  padang2009: { title: 'Gempa Padang 2009 (M7,6)', group: 'Gempa bersejarah', short: 'Gempa 30 September 2009 dengan kedalaman sekitar 80 km, di dalam lempeng yang menunjam di bawah Sumatra Barat, menewaskan lebih dari 1.100 orang.', why: ['Termasuk gempa menengah (intraslab), bukan gempa di bidang pertemuan lempeng.'], related: ['kedalaman', 'benioff'] },
  mentawai2010: { title: 'Gempa dan tsunami Mentawai 2010 (M7,8)', group: 'Gempa bersejarah', short: 'Gempa 25 Oktober 2010 di dekat palung yang memicu tsunami jauh lebih besar dari perkiraan magnitudonya ("tsunami earthquake"), menewaskan sekitar 500 orang.', why: ['Patahan bergeser perlahan di dekat palung, sehingga guncangan terasa lemah tetapi dasar laut terangkat besar.'], related: ['tsunami', 'megathrust'] },
  palu2018: {
    title: 'Gempa Palu 2018 (M7,5)', group: 'Gempa bersejarah',
    short: 'Gempa 28 September 2018 di Sesar Palu–Koro yang memicu tsunami di Teluk Palu dan likuefaksi (tanah "mencair") di Petobo dan Balaroa.',
    why: [
      'Gempanya dari sesar mendatar, tetapi tetap memicu tsunami, kemungkinan karena longsor bawah laut di teluk yang sempit.',
      'Lebih dari 4.000 orang meninggal atau hilang.',
    ],
    osn: 'Contoh bencana berantai (multi-hazard): gempa → tsunami → likuefaksi → longsor.',
    related: ['palukoro', 'tsunami', 'transform'],
  },
  lombok2018: { title: 'Gempa Lombok 2018 (M6,9)', group: 'Gempa bersejarah', short: 'Rangkaian gempa Juli–Agustus 2018 di Lombok yang menewaskan lebih dari 500 orang.', why: ['Bersumber dari sesar naik di belakang busur (Sesar Naik Flores), bukan dari Palung Sunda di selatan.'], related: ['busurbanda', 'kedalaman'] },
} satisfies Record<string, Term>

export type TermKey = keyof typeof glossary
