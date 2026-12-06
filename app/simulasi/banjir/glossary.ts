import type { Term } from '../shared'

// Pop-up explanations for Lab Banjir. Every clickable label opens the term with the same name.
export const glossary = {
  // ── DAS dan siklus air ──────────────────────────────────
  siklus: {
    title: 'Siklus hidrologi', group: 'DAS dan siklus air',
    short: 'Perputaran air tanpa henti: menguap dari laut dan darat, mengembun menjadi awan, turun sebagai hujan, lalu mengalir kembali ke laut.',
    why: ['Air hujan yang jatuh ke darat terbagi tiga: diserap tanah (infiltrasi), menguap kembali, dan mengalir di permukaan (limpasan).', 'Banjir terjadi ketika air yang mengalir di permukaan lebih banyak daripada yang bisa ditampung sungai dan saluran.', 'Tata guna lahan mengubah pembagian itu: hutan menyerap banyak air, aspal dan atap hampir tidak menyerap.'],
    related: ['infiltrasi', 'limpasan', 'das'],
  },
  infiltrasi: {
    title: 'Infiltrasi', group: 'DAS dan siklus air',
    short: 'Meresapnya air hujan dari permukaan ke dalam tanah.',
    analogy: 'Seperti spons: tanah berhutan yang gembur menyerap air, lantai keramik tidak.',
    why: ['Tanah hutan gembur karena akar dan serasah, sehingga air mudah meresap dan disimpan sebagai air tanah.', 'Permukaan kedap air (aspal, beton, atap) hampir tidak memungkinkan infiltrasi.', 'Air yang meresap keluar perlahan sebagai mata air dan aliran dasar sungai, sehingga sungai tetap berair di musim kemarau.'],
    related: ['limpasan', 'koefisien', 'resapan'],
  },
  limpasan: {
    title: 'Limpasan permukaan (run-off)', group: 'DAS dan siklus air',
    short: 'Bagian air hujan yang tidak meresap dan mengalir di atas permukaan tanah menuju selokan dan sungai.',
    why: ['Limpasan besar bila hujan deras, tanah sudah jenuh, lereng curam, atau permukaan kedap air.', 'Limpasan dari lahan terbangun juga lebih cepat sampai ke sungai karena lewat atap, jalan, dan got.', 'Makin besar dan makin cepat limpasan, makin tinggi puncak banjir.'],
    map: 'Di simulasi, setiap sel peta menghasilkan limpasan sebesar C × intensitas hujan × luas sel, lalu dialirkan ke hilir mengikuti arah aliran dari data ketinggian.',
    related: ['koefisien', 'rasional', 'hidrograf'],
  },
  das: {
    title: 'Daerah Aliran Sungai (DAS)', group: 'DAS dan siklus air',
    short: 'Wilayah daratan yang semua air hujannya mengalir ke satu sungai dan keluar lewat satu titik (muara atau titik pengamatan).',
    analogy: 'Seperti corong raksasa: hujan di mana pun di dalam corong akhirnya keluar dari satu lubang.',
    why: ['Batas DAS adalah punggung bukit atau igir yang memisahkan arah aliran air.', 'DAS dibagi menjadi hulu, tengah, dan hilir dengan fungsi berbeda.', 'Karena itu banjir harus diatasi satu DAS utuh: hutan di Puncak ikut menentukan banjir di Jakarta.'],
    map: 'Wilayah yang tidak digelapkan adalah DAS Ciliwung sampai Manggarai, dihitung dari data ketinggian: setiap sel yang airnya akhirnya melewati Manggarai.',
    osn: 'Dalam UU Sumber Daya Air, DAS adalah satu kesatuan dengan sungai dan anak-anak sungainya yang berfungsi menampung, menyimpan, dan mengalirkan air hujan ke danau atau laut.',
    related: ['igir', 'hulu', 'ciliwung'],
  },
  igir: {
    title: 'Igir (batas DAS)', group: 'DAS dan siklus air',
    short: 'Punggung bukit atau garis tertinggi yang memisahkan dua DAS. Hujan di sisi kiri dan kanan igir mengalir ke sungai yang berbeda.',
    why: ['Batas DAS disebut juga garis pemisah air (water divide).', 'Batas DAS tidak sama dengan batas kota atau provinsi, sehingga DAS Ciliwung melintasi Kabupaten Bogor, Kota Bogor, Depok, dan Jakarta.'],
    map: 'Garis hijau tua di peta adalah batas DAS Ciliwung hasil analisis ketinggian.',
    related: ['das', 'polaaliran'],
  },
  hulu: {
    title: 'Hulu, tengah, dan hilir', group: 'DAS dan siklus air',
    short: 'Tiga bagian DAS: hulu (pegunungan, sumber air), tengah (perbukitan dan dataran tinggi), dan hilir (dataran rendah dan pantai).',
    why: ['Hulu berlereng curam dan berfungsi sebagai daerah tangkapan dan resapan air; idealnya tetap berhutan.', 'Bagian tengah menyalurkan air; di DAS Ciliwung ini wilayah Bogor dan Depok.', 'Hilir datar dan rendah, tempat air melambat dan meluap; di DAS Ciliwung ini Jakarta.'],
    map: 'Di simulasi, hulu adalah sel di atas 250 m, tengah 25–250 m, dan hilir di bawah 25 m.',
    related: ['das', 'banjirkiriman', 'alihfungsi'],
  },
  polaaliran: {
    title: 'Pola aliran sungai', group: 'DAS dan siklus air',
    short: 'Bentuk susunan sungai dan anak sungai jika dilihat dari atas; dipengaruhi lereng dan batuan.',
    why: ['Radial sentrifugal: sungai menyebar ke segala arah dari puncak gunung, seperti di Gede–Pangrango dan Salak.', 'Paralel: sungai-sungai sejajar mengikuti lereng yang seragam, seperti di dataran Bogor–Jakarta yang miring ke utara.', 'Dendritik: bercabang seperti pohon di batuan yang seragam.'],
    map: 'Lihat sungai-sungai yang memancar dari Gede–Pangrango dan Salak, lalu berjajar sejajar ke utara menuju Teluk Jakarta.',
    osn: 'Pola lain yang sering ditanyakan: trellis (lipatan), rektangular (patahan), annular (kubah), dan radial sentripetal (ke cekungan).',
    related: ['das', 'gedepangrango'],
  },
  ciliwung: {
    title: 'Sungai Ciliwung', group: 'DAS dan siklus air',
    short: 'Sungai sepanjang sekitar 120 km yang berhulu di lereng Gunung Gede–Pangrango (kawasan Puncak) dan bermuara di Teluk Jakarta.',
    why: ['Ciliwung mengalir melewati Bogor, Depok, lalu membelah Jakarta.', 'Ketinggian airnya dipantau di Bendung Katulampa (Bogor), pos Depok, dan Pintu Air Manggarai (Jakarta).', 'Ciliwung adalah salah satu dari 13 sungai yang mengalir melalui Jakarta.'],
    map: 'Alur Ciliwung di peta dihitung dari data ketinggian: Katulampa → Bogor → Depok → Manggarai → Teluk Jakarta.',
    related: ['katulampa', 'manggarai', 'das'],
  },
  gedepangrango: {
    title: 'Gunung Gede–Pangrango dan Salak', group: 'DAS dan siklus air',
    short: 'Gunung api di selatan Bogor yang menjadi hulu Ciliwung (Gede–Pangrango) dan Cisadane (Salak). Pangrango tingginya ±3.019 m.',
    why: ['Lereng atasnya dilindungi sebagai taman nasional (TN Gede Pangrango dan TN Gunung Halimun Salak), sehingga hutannya masih lebat.', 'Curah hujan di kawasan ini termasuk yang tertinggi di Jawa; Bogor dijuluki Kota Hujan.'],
    map: 'Segitiga di peta menandai puncak; sungai memancar dari sana (pola radial).',
    related: ['polaaliran', 'hulu'],
  },
  dem: {
    title: 'Data ketinggian (DEM)', group: 'DAS dan siklus air',
    short: 'Model Elevasi Digital: peta yang menyimpan ketinggian tanah di setiap titik; dari sini arah aliran air, sungai, dan batas DAS bisa dihitung.',
    why: ['Peta ini memakai data SRTM (radar dari pesawat ulang-alik, tahun 2000) dengan kotak ±280 m.', 'Setiap kotak mengalirkan air ke tetangga yang paling rendah (metode D8). Kotak yang menampung aliran dari banyak kotak adalah sungai.', 'Kelokan sungai yang lebih kecil dari kotak peta tidak terekam, sehingga panjang Ciliwung hasil DEM (±100 km) lebih pendek dari panjang sebenarnya (±120 km).', 'Di dataran pantai yang sangat datar, alur hasil DEM bisa berbeda dari alur sungai sebenarnya, apalagi di Jakarta yang sungainya banyak diatur kanal dan pintu air.'],
    related: ['das', 'igir'],
  },

  // ── Tata guna lahan ─────────────────────────────────────
  alihfungsi: {
    title: 'Alih fungsi lahan', group: 'Tata guna lahan',
    short: 'Perubahan penggunaan lahan, misalnya hutan atau sawah menjadi permukiman, jalan, atau vila.',
    why: ['Lahan terbangun menaikkan koefisien limpasan: lebih banyak air hujan langsung mengalir ke sungai.', 'Air juga tiba lebih cepat, sehingga puncak banjir lebih tinggi dan datang lebih awal.', 'Di hulu Ciliwung, berkembangnya permukiman dan vila di kawasan Puncak sering disebut memperparah banjir di hilir.'],
    map: 'Warna merah di lapisan tata guna lahan adalah permukiman. Ubah persentasenya di hulu, tengah, dan hilir, lalu bandingkan hidrografnya.',
    related: ['koefisien', 'hidrograf', 'rth'],
  },
  koefisien: {
    title: 'Koefisien limpasan (C)', group: 'Tata guna lahan',
    short: 'Perbandingan air yang menjadi limpasan terhadap air hujan yang jatuh. Nilainya 0 (semua meresap) sampai 1 (semua mengalir).',
    why: ['Nilai umum di buku teks: hutan ±0,1–0,3; kebun, sawah, dan tegalan ±0,3–0,5; permukiman padat dan jalan ±0,7–0,95.', 'Simulasi ini memakai hutan 0,15; kebun dan sawah 0,40; permukiman 0,85 (0,65 bila dilengkapi sumur resapan dan biopori).', 'Lereng curam dan tanah yang sudah jenuh juga menaikkan C.'],
    osn: 'Soal hitungan sering memakai rata-rata tertimbang: C DAS = Σ(Cᵢ × Aᵢ) ÷ ΣAᵢ.',
    related: ['rasional', 'limpasan', 'alihfungsi'],
  },
  rasional: {
    title: 'Metode rasional: Q = 0,278 · C · I · A', group: 'Tata guna lahan',
    short: 'Rumus perkiraan debit puncak banjir. Q dalam m³/detik, C koefisien limpasan, I intensitas hujan (mm/jam), A luas DAS (km²).',
    why: ['Angka 0,278 adalah faktor konversi satuan: 1 mm/jam di atas 1 km² sama dengan 0,278 m³/detik.', 'Contoh: DAS 100 km², C = 0,5, hujan 20 mm/jam → Q = 0,278 × 0,5 × 20 × 100 = 278 m³/detik.', 'Metode ini cocok untuk DAS kecil; untuk DAS besar, simulasi ini menjumlahkan sel demi sel sesuai waktu tempuh airnya.'],
    osn: 'Jika C naik dari 0,3 ke 0,6 dan hal lain tetap, debit puncak menjadi dua kali lipat.',
    related: ['koefisien', 'intensitas', 'hidrograf'],
  },
  intensitas: {
    title: 'Intensitas dan kategori hujan', group: 'Tata guna lahan',
    short: 'Intensitas hujan adalah banyaknya hujan per satuan waktu (mm/jam). 1 mm hujan berarti 1 liter air di setiap meter persegi.',
    why: ['Kategori BMKG per hari: ringan 0,5–20 mm, sedang 20–50 mm, lebat 50–100 mm, sangat lebat 100–150 mm, ekstrem > 150 mm.', 'Hujan 20 mm/jam selama 3 jam (60 mm) sudah termasuk lebat.', 'Pada 1 Januari 2020, BMKG mencatat 377 mm dalam sehari di Halim Perdanakusuma, Jakarta.'],
    related: ['rasional', 'jakarta2020'],
  },
  hidrograf: {
    title: 'Hidrograf', group: 'Tata guna lahan',
    short: 'Grafik debit sungai (m³/detik) terhadap waktu di satu titik. Bentuknya naik, mencapai puncak, lalu turun.',
    why: ['Bagian naik disebut sisi naik, titik tertinggi debit puncak, bagian turun sisi resesi.', 'DAS yang banyak lahan terbangunnya menghasilkan hidrograf runcing: puncak tinggi dan datang cepat.', 'DAS berhutan menghasilkan hidrograf landai: puncak rendah dan datang lebih lambat.'],
    map: 'Grafik di bawah peta adalah hidrograf hasil simulasi di Katulampa, Depok, dan Manggarai. Batang biru di atasnya adalah hujan.',
    osn: 'Soal sering meminta membandingkan dua hidrograf sebelum dan sesudah urbanisasi: setelah urbanisasi, puncaknya lebih tinggi dan waktu tundanya lebih pendek.',
    related: ['waktutunda', 'debitpuncak', 'koefisien'],
  },
  waktutunda: {
    title: 'Waktu tunda (lag time)', group: 'Tata guna lahan',
    short: 'Selang waktu antara puncak hujan dan puncak debit sungai.',
    why: ['Air butuh waktu untuk mengalir di lereng, lalu di sungai, sampai titik pengamatan.', 'Makin jauh titiknya dari hulu, makin panjang waktu tundanya.', 'Lahan terbangun dan saluran beton mempercepat aliran sehingga waktu tunda memendek.'],
    map: 'Di simulasi, air dari Katulampa butuh sekitar 9 jam untuk sampai ke Manggarai. Waktu tempuh yang sering disebut di berita bervariasi, dari beberapa jam sampai belasan jam, tergantung besarnya debit.',
    related: ['hidrograf', 'katulampa', 'peringatandini'],
  },
  debitpuncak: {
    title: 'Debit dan debit puncak', group: 'Tata guna lahan',
    short: 'Debit adalah volume air yang melewati penampang sungai per detik (m³/detik). Debit puncak adalah nilai tertingginya selama banjir.',
    why: ['Debit = luas penampang basah × kecepatan aliran.', 'Banjir terjadi bila debit melebihi kapasitas alur sungai.'],
    related: ['kapasitas', 'hidrograf'],
  },
  kapasitas: {
    title: 'Kapasitas alur sungai', group: 'Tata guna lahan',
    short: 'Debit terbesar yang masih bisa dialirkan sungai tanpa meluap ke bantaran.',
    why: ['Kapasitas berkurang bila sungai menyempit karena bangunan di bantaran, sampah, dan sedimen.', 'Normalisasi, pengerukan, kanal, dan sodetan menambah kapasitas.', 'Di simulasi, kapasitas setiap sungai diperkirakan dari luas DAS di atasnya (sungai besar menampung lebih banyak). Itu angka model, bukan data resmi.'],
    map: 'Warna sungai: biru muda = sepi, biru = normal, oranye = mendekati penuh (≥ 75%), merah = meluap.',
    related: ['debitpuncak', 'banjirluapan', 'kanal'],
  },

  // ── Jenis banjir ────────────────────────────────────────
  banjirluapan: {
    title: 'Banjir luapan sungai', group: 'Jenis banjir',
    short: 'Banjir karena debit sungai melebihi kapasitasnya, sehingga air meluap ke bantaran dan permukiman di sekitarnya.',
    why: ['Wilayah yang paling cepat tergenang adalah dataran banjir: tanah rendah yang tingginya hanya sedikit di atas muka sungai.', 'Di Jakarta, permukiman di bantaran Ciliwung seperti Kampung Melayu dan Bidara Cina termasuk yang sering tergenang.'],
    map: 'Warna biru di daratan adalah perkiraan genangan: tanah yang lebih rendah dari muka air sungai yang meluap.',
    related: ['kapasitas', 'banjirkiriman', 'banjirlokal'],
  },
  banjirkiriman: {
    title: 'Banjir kiriman', group: 'Jenis banjir',
    short: 'Banjir di hilir yang airnya berasal dari hujan lebat di hulu, walaupun di hilir sendiri tidak hujan.',
    why: ['Warga Jakarta bisa kebanjiran di hari yang cerah karena hujan lebat di Bogor dan Puncak beberapa jam sebelumnya.', 'Karena ada waktu tunda, banjir kiriman bisa diperingatkan lebih dulu dari pos pantau di hulu.'],
    map: 'Pilih “hujan di hulu” lalu putar waktu: gelombang banjir terlihat bergerak dari Katulampa ke Depok lalu Manggarai.',
    related: ['waktutunda', 'katulampa', 'peringatandini'],
  },
  banjirlokal: {
    title: 'Banjir lokal (genangan)', group: 'Jenis banjir',
    short: 'Banjir karena hujan lebat di tempat itu sendiri yang tidak tertampung saluran drainase dan anak sungai setempat.',
    why: ['Sering terjadi di kota karena permukaan kedap air dan got yang tersumbat atau terlalu kecil.', 'Datangnya cepat, biasanya saat atau segera setelah hujan deras.'],
    map: 'Pilih “hujan di hilir”: yang meluap adalah sungai-sungai kecil di sekitar Jakarta, sementara Katulampa tetap kering.',
    related: ['banjirkiriman', 'resapan', 'rth'],
  },
  banjirbandang: {
    title: 'Banjir bandang', group: 'Jenis banjir',
    short: 'Banjir besar yang datang tiba-tiba dengan arus deras, sering membawa lumpur, batu, dan batang kayu.',
    why: ['Biasanya terjadi di daerah berlereng curam setelah hujan sangat lebat, kadang karena bendungan alami dari longsoran jebol.', 'Waktu peringatannya sangat singkat, sehingga sangat mematikan.', 'Contoh: banjir bandang Sentani, Papua (Maret 2019) dari Pegunungan Cycloop.'],
    related: ['sentani2019', 'banjirluapan'],
  },
  rob: {
    title: 'Banjir rob', group: 'Jenis banjir',
    short: 'Banjir di daratan pesisir karena pasang air laut, bukan karena hujan.',
    why: ['Rob makin parah ketika pasang tinggi (purnama atau bulan baru) bersamaan dengan angin dan gelombang dari laut.', 'Penurunan tanah membuat daratan pesisir makin rendah, sehingga makin sering tergenang rob.', 'Rob juga menghambat sungai mengalir ke laut, sehingga banjir dari hulu sulit surut.'],
    map: 'Di bab Rob, biru tua di pesisir adalah daratan yang lebih rendah dari muka air pasang dan terhubung ke laut.',
    related: ['penurunantanah', 'tanggullaut'],
  },

  // ── Pemantauan dan kejadian nyata ───────────────────────
  katulampa: {
    title: 'Bendung Katulampa', group: 'Pemantauan',
    short: 'Bendung di Ciliwung, Kota Bogor, dibangun tahun 1911. Tinggi muka airnya menjadi tanda awal banjir kiriman ke Jakarta.',
    why: ['Status siaga Katulampa: Siaga 4 di bawah 80 cm, Siaga 3 80–150 cm, Siaga 2 150–200 cm, Siaga 1 di atas 200 cm.', 'Bila Katulampa naik, warga di bantaran Ciliwung hilir diperingatkan beberapa jam sebelum air tiba.'],
    map: 'Kotak di peta adalah pos pengamatan. Angkanya debit hasil simulasi, bukan tinggi muka air sebenarnya.',
    related: ['manggarai', 'posduga', 'peringatandini'],
  },
  manggarai: {
    title: 'Pintu Air Manggarai', group: 'Pemantauan',
    short: 'Pintu air di Jakarta Selatan yang membagi aliran Ciliwung: sebagian dialirkan ke Banjir Kanal Barat, sebagian ke Ciliwung lama di tengah kota.',
    why: ['Status siaga Manggarai: Siaga 4 di bawah 750 cm, Siaga 3 750–850 cm, Siaga 2 850–950 cm, Siaga 1 di atas 950 cm.', 'Manggarai menjadi titik akhir pengamatan banjir kiriman Ciliwung sebelum masuk pusat Jakarta.'],
    related: ['katulampa', 'kanal', 'posduga'],
  },
  posduga: {
    title: 'Pos duga air', group: 'Pemantauan',
    short: 'Tempat mengukur tinggi muka air sungai secara rutin, sebagai dasar status siaga dan peringatan banjir.',
    why: ['Di Ciliwung ada pos di Katulampa, Depok, dan Manggarai, sehingga gelombang banjir bisa diikuti dari hulu ke hilir.', 'Data dibagikan BPBD kepada warga, misalnya lewat media sosial dan aplikasi.'],
    map: 'Di simulasi, pos Depok terletak di antara Katulampa dan Manggarai. Puncak banjir lewat di sana lebih dulu daripada di Manggarai.',
    related: ['katulampa', 'manggarai', 'peringatandini'],
  },
  jakarta2007: {
    title: 'Banjir Jakarta, Februari 2007', group: 'Pemantauan',
    short: 'Salah satu banjir terbesar Jakarta: hujan lebat berhari-hari di hulu dan di Jakarta sendiri menggenangi sebagian besar kota.',
    why: ['Banjir kiriman dari Ciliwung bertemu dengan hujan lokal dan pasang laut.', 'Puluhan orang meninggal dan ratusan ribu orang mengungsi.', 'Banjir ini mendorong percepatan pembangunan Banjir Kanal Timur.'],
    related: ['banjirkiriman', 'kanal', 'jakarta2020'],
  },
  jakarta2020: {
    title: 'Banjir Jakarta, 1 Januari 2020', group: 'Pemantauan',
    short: 'Banjir di awal tahun 2020 setelah hujan ekstrem di malam pergantian tahun: 377 mm dalam sehari di Halim Perdanakusuma, tertinggi sejak pencatatan dimulai.',
    why: ['Penyebab utamanya hujan lokal ekstrem di Jakarta dan sekitarnya, bukan hanya kiriman dari Bogor.', 'Banjir juga melanda Bekasi, Tangerang, dan Bogor.'],
    related: ['intensitas', 'banjirlokal', 'jakarta2007'],
  },
  sentani2019: {
    title: 'Banjir bandang Sentani, Maret 2019', group: 'Pemantauan',
    short: 'Banjir bandang di Kabupaten Jayapura, Papua, setelah hujan sangat lebat di Pegunungan Cycloop. Lebih dari 100 orang meninggal.',
    why: ['Air bercampur lumpur, batu, dan kayu meluncur dari lereng curam ke permukiman di kaki gunung.', 'Kerusakan hutan di lereng Cycloop disebut sebagai salah satu faktor yang memperparah.'],
    related: ['banjirbandang', 'alihfungsi'],
  },
  peringatandini: {
    title: 'Peringatan dini banjir', group: 'Pemantauan',
    short: 'Sistem yang memantau hujan dan muka air sungai, lalu memberi tahu warga sebelum banjir tiba.',
    why: ['Memanfaatkan waktu tunda: kenaikan air di Katulampa memberi waktu beberapa jam bagi warga hilir.', 'Ditambah prakiraan cuaca BMKG dan radar hujan.', 'Peringatan hanya berguna bila warga tahu ke mana dan kapan harus mengungsi.'],
    related: ['katulampa', 'waktutunda', 'posduga'],
  },

  // ── Mitigasi ────────────────────────────────────────────
  resapan: {
    title: 'Sumur resapan dan biopori', group: 'Mitigasi',
    short: 'Lubang atau sumur yang dibuat agar air hujan dari atap dan halaman masuk ke dalam tanah, bukan langsung ke got.',
    why: ['Lubang resapan biopori berdiameter ±10 cm dan dalam ±1 m, diisi sampah organik agar cacing dan akar membuat pori-pori tanah.', 'Sumur resapan menampung air dari atap lalu meresapkannya perlahan.', 'Keduanya mengurangi limpasan sekaligus menambah cadangan air tanah.'],
    map: 'Di simulasi, tombol “sumur resapan & biopori” menurunkan C permukiman dari 0,85 menjadi 0,65.',
    related: ['infiltrasi', 'koefisien', 'rth'],
  },
  rth: {
    title: 'Ruang terbuka hijau (RTH)', group: 'Mitigasi',
    short: 'Area di kota yang dibiarkan bervegetasi: taman, hutan kota, jalur hijau, dan pemakaman.',
    why: ['UU No. 26 Tahun 2007 tentang Penataan Ruang mewajibkan RTH minimal 30% luas kota: 20% publik dan 10% privat.', 'RTH menyerap air hujan, menurunkan suhu kota, dan menjadi tempat evakuasi.'],
    related: ['resapan', 'alihfungsi', 'situ'],
  },
  situ: {
    title: 'Situ, waduk, dan embung', group: 'Mitigasi',
    short: 'Danau kecil (situ) dan tampungan buatan (waduk, embung) yang menahan air sementara sehingga puncak banjir berkurang.',
    why: ['Jabodetabek punya ratusan situ peninggalan alam dan zaman kolonial; banyak yang menyusut karena diuruk dan dibangun.', 'Menjaga dan mengeruk situ menambah daya tampung air hujan.'],
    related: ['bendungan', 'rth'],
  },
  bendungan: {
    title: 'Bendungan kering Ciawi dan Sukamahi', group: 'Mitigasi',
    short: 'Dua bendungan di hulu Ciliwung (Kabupaten Bogor) yang selesai tahun 2022. Biasanya kosong, hanya menampung air saat banjir.',
    why: ['Daya tampung Bendungan Ciawi sekitar 6,05 juta m³ dan Sukamahi sekitar 1,68 juta m³.', 'Disebut bendungan kering (dry dam) karena tidak menyimpan air sepanjang tahun.', 'Tujuannya memangkas puncak banjir kiriman ke Jakarta.'],
    map: 'Di simulasi, bendungan meloloskan paling banyak 30 m³/detik (angka model) dan menyimpan sisanya sampai penuh.',
    related: ['situ', 'banjirkiriman', 'hidrograf'],
  },
  kanal: {
    title: 'Banjir kanal dan sodetan', group: 'Mitigasi',
    short: 'Saluran buatan yang membelokkan air banjir agar tidak melewati pusat kota.',
    why: ['Banjir Kanal Barat dibangun mulai 1919 berdasarkan rencana Herman van Breen setelah banjir besar 1918.', 'Banjir Kanal Timur selesai sekitar 2010 dan menampung sungai-sungai di Jakarta timur.', 'Sodetan Ciliwung adalah terowongan yang mengalirkan sebagian air Ciliwung ke Banjir Kanal Timur (selesai 2023).'],
    map: 'Di simulasi, tombol “kanal & normalisasi” menambah kapasitas sungai di hilir (di bawah 25 m) sebesar 60%.',
    related: ['normalisasi', 'manggarai', 'kapasitas'],
  },
  normalisasi: {
    title: 'Normalisasi dan naturalisasi sungai', group: 'Mitigasi',
    short: 'Dua cara memperbesar daya tampung sungai: normalisasi melebarkan dan memperdalam alur (sering dengan dinding beton), naturalisasi memulihkan bantaran alami yang hijau.',
    why: ['Normalisasi cepat menambah kapasitas, tetapi sering harus merelokasi permukiman di bantaran.', 'Naturalisasi menjaga ekosistem dan resapan, tetapi butuh lahan bantaran yang luas.', 'Keduanya sering digabung dengan larangan membangun di sempadan sungai.'],
    related: ['kanal', 'kapasitas'],
  },
  penurunantanah: {
    title: 'Penurunan tanah (land subsidence)', group: 'Mitigasi',
    short: 'Turunnya permukaan tanah secara perlahan, terutama karena air tanah disedot terus-menerus dari bawahnya.',
    why: ['Penyebab: pengambilan air tanah berlebihan, beban bangunan, dan pemadatan alami endapan muda.', 'Di beberapa titik Jakarta Utara pernah tercatat penurunan lebih dari 10 cm per tahun, dan sebagian wilayahnya sudah di bawah muka laut.', 'Solusi utama: berhenti menyedot air tanah dan beralih ke air perpipaan.'],
    map: 'Geser tahun di simulasi: daratan pesisir diturunkan sesuai laju yang dipilih (paling besar di dekat pantai), lalu dicek mana yang lebih rendah dari pasang.',
    related: ['rob', 'tanggullaut'],
  },
  tanggullaut: {
    title: 'Tanggul laut', group: 'Mitigasi',
    short: 'Tanggul di sepanjang pantai yang menahan air pasang agar tidak masuk ke daratan yang lebih rendah dari laut.',
    why: ['Jakarta membangun tanggul pantai sebagai bagian program pengamanan pesisir (NCICD).', 'Tanggul harus disertai pompa dan waduk, karena air sungai dan hujan dari darat tidak bisa lagi mengalir ke laut dengan sendirinya.', 'Tanggul hanya menunda masalah bila penurunan tanah tidak dihentikan.'],
    map: 'Tombol “tanggul laut” menambahkan tanggul setinggi 4 m di garis pantai simulasi.',
    related: ['rob', 'penurunantanah'],
  },
} satisfies Record<string, Term>

export type TermKey = keyof typeof glossary
