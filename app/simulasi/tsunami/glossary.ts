import type { Term } from '../shared'

// Pop-up explanations for Lab Tsunami. Every clickable label opens the term with the same name.
export const glossary = {
  // ── Dasar ───────────────────────────────────────────────
  tsunami: {
    title: 'Tsunami', group: 'Dasar',
    short: 'Rangkaian gelombang laut yang sangat panjang, terjadi karena kolom air laut tiba-tiba terdorong naik atau turun.',
    analogy: 'Seperti air di bak mandi yang bergelombang ke seluruh bak ketika dasarnya tiba-tiba diangkat.',
    why: ['Penyebab tersering adalah gempa di dasar laut yang menggeser dasar laut secara vertikal.', 'Penyebab lain: longsor bawah laut, letusan atau runtuhnya gunung api, dan (sangat jarang) jatuhnya meteor.', 'Berbeda dengan ombak biasa yang dibangkitkan angin, tsunami menggerakkan seluruh kolom air dari permukaan sampai dasar laut.'],
    osn: 'Kata “tsunami” berasal dari bahasa Jepang: tsu (pelabuhan) dan nami (gelombang).',
    related: ['megathrust', 'syarat', 'longsor'],
  },
  megathrust: {
    title: 'Megathrust (sesar naik raksasa)', group: 'Asal tsunami',
    short: 'Bidang batas antara lempeng yang menunjam dan lempeng di atasnya di zona subduksi; sumber gempa terbesar di bumi.',
    why: ['Kedua lempeng saling mengunci sehingga tegangan menumpuk selama puluhan sampai ratusan tahun.', 'Saat kuncian lepas, lempeng atas melenting naik dan dasar laut terangkat tiba-tiba.', 'Gempa M9 seperti Aceh 2004 dan Tohoku (Jepang) 2011 terjadi di megathrust.'],
    map: 'Garis merah putus-putus pada skenario Aceh 2004 adalah perkiraan bidang patahannya, sepanjang sekitar 1.300 km dari Simeulue sampai Kepulauan Andaman.',
    osn: 'Zona megathrust di Indonesia: barat Sumatra, selatan Jawa–Bali–Nusa Tenggara, Laut Banda, utara Papua, dan Laut Maluku.',
    related: ['deformasi', 'syarat', 'aceh2004'],
  },
  deformasi: {
    title: 'Deformasi dasar laut', group: 'Asal tsunami',
    short: 'Perubahan bentuk dasar laut (naik atau turun) secara tiba-tiba ketika gempa terjadi.',
    why: ['Dasar laut yang terangkat beberapa meter mendorong seluruh kolom air di atasnya ikut naik.', 'Air yang terangkat kemudian “jatuh” kembali dan menyebar sebagai gelombang ke segala arah.', 'Sesar mendatar (geser) hampir tidak menggeser dasar laut secara vertikal, sehingga jarang menimbulkan tsunami besar.'],
    related: ['megathrust', 'syarat'],
  },
  syarat: {
    title: 'Syarat gempa penyebab tsunami', group: 'Asal tsunami',
    short: 'Tidak semua gempa di laut menimbulkan tsunami. Umumnya diperlukan beberapa syarat.',
    why: ['Pusat gempa di bawah laut.', 'Gempa dangkal, kedalaman kurang dari sekitar 70 km.', 'Magnitudo besar, umumnya M 7 atau lebih.', 'Mekanisme sesar naik atau turun sehingga dasar laut bergeser vertikal.'],
    osn: 'Soal OSN sering meminta memilih gempa mana yang paling mungkin memicu tsunami dari data kedalaman, magnitudo, dan jenis sesar.',
    related: ['deformasi', 'megathrust'],
  },
  longsor: {
    title: 'Tsunami akibat longsor', group: 'Asal tsunami',
    short: 'Tsunami yang terjadi karena material longsor masuk ke laut atau longsor di lereng bawah laut.',
    why: ['Volume material yang bergerak cepat mendorong air dan membangkitkan gelombang.', 'Gelombangnya bisa sangat tinggi di dekat sumber, tetapi cepat melemah menjauh.', 'Karena tidak selalu didahului gempa kuat, tsunami jenis ini sulit diperingatkan.'],
    map: 'Contoh: Selat Sunda 2018 (runtuhnya lereng Anak Krakatau) dan sebagian tsunami di Teluk Palu 2018.',
    related: ['selatsunda2018', 'palu2018', 'vulkanik'],
  },
  vulkanik: {
    title: 'Tsunami akibat gunung api', group: 'Asal tsunami',
    short: 'Tsunami yang dipicu letusan, runtuhnya tubuh gunung api, atau aliran piroklastik yang masuk ke laut.',
    why: ['Letusan Krakatau 1883 membangkitkan tsunami yang menewaskan sekitar 36.000 orang di pesisir Banten dan Lampung.', 'Pada 2018, lereng Anak Krakatau runtuh ke laut dan memicu tsunami tanpa gempa.'],
    related: ['krakatau1883', 'selatsunda2018', 'longsor'],
  },

  // ── Kecepatan & penjalaran ──────────────────────────────
  kecepatan: {
    title: 'Kecepatan tsunami: c = √(g · d)', group: 'Penjalaran',
    short: 'Kecepatan tsunami hanya bergantung pada kedalaman laut d dan percepatan gravitasi g (9,81 m/s²).',
    why: ['Panjang gelombang tsunami jauh lebih besar dari kedalaman laut, sehingga berlaku rumus gelombang air dangkal.', 'Kedalaman 4.000 m: √(9,81 × 4.000) ≈ 198 m/s ≈ 713 km/jam, secepat pesawat jet.', 'Kedalaman 10 m: ≈ 10 m/s ≈ 36 km/jam, tetap lebih cepat dari orang berlari.'],
    map: 'Simulasi menghitung waktu tiba dengan rumus ini di setiap sel peta, memakai kedalaman laut dari data batimetri Natural Earth.',
    osn: 'Hafalkan rumusnya dan latih menghitung: kedalaman 1.000 m → ≈ 99 m/s ≈ 356 km/jam.',
    related: ['batimetri', 'shoaling', 'isokron'],
  },
  panjanggelombang: {
    title: 'Panjang gelombang dan periode', group: 'Penjalaran',
    short: 'Jarak antarpuncak tsunami di laut lepas bisa lebih dari 100 km, dan jarak waktu antarpuncak (periode) 10–60 menit.',
    why: ['Karena sangat panjang dan landai, tsunami di laut lepas hanya setinggi beberapa puluh cm dan tidak terasa oleh kapal.', 'Tsunami datang sebagai rangkaian gelombang; gelombang pertama belum tentu yang terbesar.'],
    osn: 'Jangan kembali ke pantai setelah gelombang pertama surut: gelombang berikutnya bisa datang puluhan menit kemudian.',
    related: ['kecepatan', 'shoaling'],
  },
  batimetri: {
    title: 'Batimetri', group: 'Penjalaran',
    short: 'Ukuran kedalaman laut dan bentuk dasar laut, digambarkan seperti peta kontur di bawah air.',
    why: ['Batimetri menentukan kecepatan tsunami di setiap tempat.', 'Tsunami melambat di atas paparan yang dangkal dan melaju di palung serta cekungan samudra yang dalam.'],
    map: 'Warna biru di peta adalah batimetri Natural Earth: makin gelap, makin dalam (pita 0–200 m, 200–1.000 m, lalu tiap 1.000 m).',
    related: ['kecepatan', 'paparan', 'refraksi'],
  },
  paparan: {
    title: 'Paparan benua (shelf)', group: 'Penjalaran',
    short: 'Dasar laut dangkal (kurang dari sekitar 200 m) yang merupakan lanjutan benua di bawah laut.',
    why: ['Indonesia punya dua paparan luas: Paparan Sunda (Laut Jawa, Selat Malaka, Laut Natuna) dan Paparan Sahul (Laut Arafura).', 'Di atas paparan, tsunami melambat dan tingginya bertambah.'],
    map: 'Lihat warna biru paling muda di antara Sumatra, Kalimantan, dan Jawa: itulah Paparan Sunda.',
    related: ['batimetri', 'shoaling'],
  },
  refraksi: {
    title: 'Refraksi (pembelokan) tsunami', group: 'Penjalaran',
    short: 'Muka gelombang membelok karena bagian yang berada di air dangkal berjalan lebih lambat.',
    why: ['Gelombang cenderung membelok ke arah perairan dangkal.', 'Akibatnya energi bisa terpusat di tanjung atau di atas punggungan bawah laut.'],
    map: 'Perhatikan muka gelombang yang tidak berbentuk lingkaran: ia melambat di atas paparan dan melaju di laut dalam.',
    related: ['batimetri', 'kecepatan'],
  },
  isokron: {
    title: 'Peta waktu tiba (isokron)', group: 'Penjalaran',
    short: 'Garis-garis yang menghubungkan tempat-tempat dengan waktu tiba tsunami yang sama.',
    why: ['Garis rapat berarti tsunami bergerak lambat (laut dangkal); garis renggang berarti cepat (laut dalam).', 'Peta seperti ini dipakai pusat peringatan dini untuk memperkirakan kapan tsunami tiba di setiap pantai.'],
    map: 'Garis hijau tua di peta adalah isokron tiap 1 jam (Samudra Hindia) atau tiap beberapa menit (peta Jawa dan Selat Sunda).',
    related: ['kecepatan', 'inatews'],
  },
  tsunamilokal: {
    title: 'Tsunami lokal', group: 'Penjalaran',
    short: 'Tsunami yang tiba di pantai dekat sumbernya dalam waktu kurang dari sekitar 30 menit, bahkan hanya beberapa menit.',
    why: ['Sebagian besar tsunami di Indonesia termasuk tsunami lokal karena zona subduksi dekat dengan pantai.', 'Waktunya terlalu singkat untuk menunggu peringatan resmi, sehingga guncangan gempa itu sendiri adalah peringatan.'],
    osn: 'Konsep “peringatan alami”: gempa kuat atau lama, laut surut, dan suara gemuruh dari laut.',
    related: ['tsunamijauh', 'evakuasimandiri'],
  },
  tsunamijauh: {
    title: 'Tsunami jauh', group: 'Penjalaran',
    short: 'Tsunami yang menyeberangi samudra dan tiba di pantai yang jauh dari sumbernya setelah berjam-jam.',
    why: ['Tsunami Aceh 2004 tiba di Sri Lanka sekitar 2 jam dan di Somalia sekitar 7 jam setelah gempa.', 'Ada cukup waktu untuk peringatan dini bila sistemnya tersedia; pada 2004 sistem itu belum ada di Samudra Hindia.'],
    related: ['tsunamilokal', 'aceh2004', 'inatews'],
  },

  // ── Di pantai ───────────────────────────────────────────
  shoaling: {
    title: 'Pendangkalan (shoaling)', group: 'Di pantai',
    short: 'Saat memasuki laut dangkal, tsunami melambat, panjang gelombangnya memendek, dan tingginya bertambah.',
    analogy: 'Seperti barisan orang yang berlari lalu bagian depannya melambat: barisan di belakang menumpuk dan menjadi rapat.',
    why: ['Energi gelombang yang sama dimampatkan ke dalam gelombang yang lebih pendek, sehingga tingginya naik.', 'Tsunami 1 m di laut dalam bisa menjadi beberapa meter di dekat pantai, lalu naik lebih tinggi lagi di daratan.'],
    related: ['hukumgreen', 'runup', 'kecepatan'],
  },
  hukumgreen: {
    title: 'Hukum Green', group: 'Di pantai',
    short: 'Perkiraan teori: tinggi gelombang sebanding dengan kedalaman pangkat −1/4, yaitu H₂ = H₁ × (d₁ / d₂)^¼.',
    why: ['Contoh: tsunami 1 m di kedalaman 4.000 m → (4.000 / 10)^¼ ≈ 4,5 → sekitar 4,5 m di kedalaman 10 m.', 'Ini hanya perkiraan; bentuk pantai, teluk, dan dasar laut membuat tinggi sebenarnya bisa jauh berbeda.'],
    related: ['shoaling', 'teluk'],
  },
  runup: {
    title: 'Run-up dan genangan (inundasi)', group: 'Di pantai',
    short: 'Run-up adalah ketinggian tertinggi yang dicapai air di daratan; genangan adalah sejauh mana air masuk ke darat.',
    why: ['Run-up bisa jauh lebih tinggi dari tinggi gelombang di garis pantai karena air terus terdorong naik.', 'Pada 2004, run-up di pantai barat Aceh lebih dari 30 m, dan genangan mencapai beberapa km ke daratan.'],
    related: ['shoaling', 'aceh2004'],
  },
  surut: {
    title: 'Laut surut tiba-tiba', group: 'Di pantai',
    short: 'Air laut menjauh dari pantai secara tidak wajar sebelum tsunami datang; tanda alam yang harus langsung direspons dengan lari.',
    why: ['Bila yang tiba lebih dulu adalah lembah gelombang, air laut tertarik ke tengah dan dasar laut terlihat.', 'Pada 2004, banyak orang di Thailand dan Sri Lanka justru turun ke pantai melihat laut surut, lalu tersapu gelombang.', 'Tidak semua tsunami didahului surut, jadi jangan menunggu tanda ini.'],
    osn: 'Tanda alam tsunami: gempa kuat atau lama, air laut surut tiba-tiba, dan suara gemuruh dari laut.',
    related: ['evakuasimandiri', 'smong'],
  },
  teluk: {
    title: 'Teluk memperbesar tsunami', group: 'Di pantai',
    short: 'Teluk yang menyempit dan mendangkal memusatkan energi tsunami sehingga gelombang di ujung teluk lebih tinggi.',
    why: ['Air yang masuk dari mulut teluk yang lebar dipaksa masuk ke ruang yang makin sempit.', 'Teluk Palu (2018) adalah contohnya: tsunami tiba dalam hitungan menit dan paling tinggi di bagian dalam teluk.'],
    related: ['palu2018', 'hukumgreen'],
  },
  tsunamigempa: {
    title: 'Gempa tsunami (tsunami earthquake)', group: 'Di pantai',
    short: 'Gempa yang guncangannya terasa lemah tetapi menimbulkan tsunami jauh lebih besar dari perkiraan.',
    why: ['Patahan bergerak lambat di bagian dangkal megathrust dekat palung, sehingga guncangan lemah tetapi dasar laut tetap terangkat.', 'Contoh: Pangandaran 2006 dan Mentawai 2010. Banyak warga tidak merasa perlu mengungsi karena gempanya terasa kecil.'],
    osn: 'Karena itu, peringatan resmi BMKG dan sirene tetap penting walaupun gempa terasa lemah.',
    related: ['pangandaran2006', 'mentawai2010', 'inatews'],
  },

  // ── Peringatan & mitigasi ───────────────────────────────
  inatews: {
    title: 'InaTEWS (peringatan dini tsunami)', group: 'Mitigasi',
    short: 'Sistem Peringatan Dini Tsunami Indonesia yang dioperasikan BMKG sejak 2008.',
    why: ['Seismometer mendeteksi gempa; komputer memperkirakan lokasi, magnitudo, dan potensi tsunami.', 'BMKG menargetkan peringatan dini tsunami keluar dalam sekitar 5 menit setelah gempa.', 'Peringatan disebarkan ke BPBD, televisi, radio, SMS, aplikasi, dan sirene; lalu diakhiri setelah pengamatan muka laut menunjukkan aman.'],
    related: ['buoy', 'evakuasimandiri', 'tsunamilokal'],
  },
  buoy: {
    title: 'Buoy dan tide gauge', group: 'Mitigasi',
    short: 'Alat pemantau muka laut untuk memastikan apakah tsunami benar-benar terjadi.',
    why: ['Tide gauge (stasiun pasang surut) di pelabuhan mengukur naik-turunnya muka air laut.', 'Buoy tsunami di laut lepas membaca perubahan tekanan di dasar laut dan mengirim data lewat satelit.'],
    related: ['inatews'],
  },
  evakuasimandiri: {
    title: 'Evakuasi mandiri: 20-20-20', group: 'Mitigasi',
    short: 'Pedoman di pesisir: bila gempa terasa 20 detik atau lebih, segera menyelamatkan diri dalam 20 menit ke tempat setinggi minimal 20 meter.',
    why: ['Tsunami lokal bisa tiba sebelum peringatan resmi sampai ke warga.', 'Jangan menunggu sirene atau melihat laut surut; langsung menjauhi pantai dengan berjalan kaki atau ke bangunan tinggi yang aman.', 'Bila tidak ada bukit, naik ke tempat evakuasi sementara (evakuasi vertikal).'],
    osn: 'Konsep penting: guncangan kuat atau lama = peringatan alami.',
    related: ['evakuasivertikal', 'tsunamilokal', 'surut'],
  },
  evakuasivertikal: {
    title: 'Evakuasi vertikal (TES)', group: 'Mitigasi',
    short: 'Menyelamatkan diri ke lantai atas bangunan kuat yang dirancang tahan tsunami, disebut Tempat Evakuasi Sementara (TES).',
    why: ['Dipakai di kota pesisir yang datar dan jauh dari bukit, seperti Padang dan Banda Aceh.', 'Bangunannya dirancang tahan gempa, cukup tinggi, dan punya tangga atau ram yang lebar.'],
    related: ['evakuasimandiri'],
  },
  greenbelt: {
    title: 'Sabuk hijau pantai', group: 'Mitigasi',
    short: 'Hutan mangrove, cemara laut, atau vegetasi pantai yang ditanam untuk meredam energi tsunami.',
    why: ['Vegetasi yang lebat memperlambat aliran air dan menahan puing.', 'Sabuk hijau mengurangi dampak tetapi tidak menghentikan tsunami besar, sehingga tetap perlu evakuasi.'],
    related: ['evakuasimandiri', 'tanggul'],
  },
  tanggul: {
    title: 'Tanggul dan tata ruang pantai', group: 'Mitigasi',
    short: 'Upaya struktural dan tata ruang: tanggul laut, pemecah gelombang, serta tidak membangun permukiman padat di zona genangan.',
    why: ['Tanggul bisa dilampaui tsunami yang lebih tinggi dari rancangannya, seperti di Jepang pada 2011.', 'Peta bahaya tsunami dipakai untuk menentukan zona permukiman, jalur evakuasi, dan lokasi TES.'],
    related: ['greenbelt', 'evakuasivertikal'],
  },
  smong: {
    title: 'Smong (kearifan lokal Simeulue)', group: 'Mitigasi',
    short: 'Cerita turun-temurun di Pulau Simeulue: bila gempa kuat dan laut surut, larilah ke bukit.',
    why: ['Berasal dari pengalaman tsunami tahun 1907 yang diwariskan lewat syair dan cerita.', 'Pada 2004, hanya sekitar 7 orang dari puluhan ribu penduduk Simeulue yang meninggal, walaupun pulau itu sangat dekat dengan sumber gempa.'],
    osn: 'Contoh terkenal mitigasi berbasis kearifan lokal.',
    related: ['surut', 'evakuasimandiri', 'aceh2004'],
  },

  // ── Kejadian nyata ──────────────────────────────────────
  aceh2004: {
    title: 'Tsunami Aceh, 26 Desember 2004', group: 'Kejadian nyata',
    short: 'Gempa M9,1 di barat Sumatra memicu tsunami paling mematikan dalam sejarah tercatat.',
    why: ['Patahan sepanjang sekitar 1.300 km bergeser, dari Simeulue sampai Kepulauan Andaman.', 'Sekitar 227.000 orang meninggal di 14 negara; lebih dari 160.000 di antaranya di Indonesia, terutama Aceh.', 'Tsunami tiba di Banda Aceh hanya sekitar 15–30 menit setelah gempa.'],
    map: 'Simulasi memakai garis patahan dari Simeulue ke Andaman. Bandingkan waktu tiba model dengan waktu yang tercatat di tabel.',
    related: ['megathrust', 'tsunamijauh', 'smong'],
  },
  pangandaran2006: {
    title: 'Tsunami Pangandaran, 17 Juli 2006', group: 'Kejadian nyata',
    short: 'Gempa M7,7 di selatan Jawa Barat yang guncangannya terasa lemah tetapi memicu tsunami yang menewaskan lebih dari 600 orang.',
    why: ['Termasuk gempa tsunami: patahan bergerak lambat di dekat palung.', 'Banyak warga di pantai tidak merasakan guncangan kuat sehingga tidak mengungsi.'],
    related: ['tsunamigempa', 'inatews'],
  },
  selatsunda2018: {
    title: 'Tsunami Selat Sunda, 22 Desember 2018', group: 'Kejadian nyata',
    short: 'Tsunami malam hari di pantai Banten dan Lampung akibat runtuhnya lereng Gunung Anak Krakatau.',
    why: ['Tidak didahului gempa tektonik, sehingga sistem peringatan berbasis gempa tidak mendeteksinya.', 'Sekitar 430 orang meninggal, banyak di kawasan wisata pantai seperti Tanjung Lesung.', 'Sejak itu BMKG menambah pemantauan muka laut dan gunung api di Selat Sunda.'],
    map: 'Bintang merah di Selat Sunda adalah Anak Krakatau. Perhatikan betapa cepat gelombang mencapai pantai Banten dan Lampung.',
    related: ['longsor', 'vulkanik', 'krakatau1883'],
  },
  krakatau1883: {
    title: 'Tsunami Krakatau, 1883', group: 'Kejadian nyata',
    short: 'Letusan dahsyat Krakatau (27 Agustus 1883) memicu tsunami yang menewaskan sekitar 36.000 orang.',
    why: ['Gelombangnya menyapu kota-kota pesisir di Banten dan Lampung, seperti Anyer dan Merak.', 'Anak Krakatau muncul pada 1927 di dalam kaldera yang terbentuk saat letusan itu.'],
    related: ['vulkanik', 'selatsunda2018'],
  },
  palu2018: {
    title: 'Tsunami Palu, 28 September 2018', group: 'Kejadian nyata',
    short: 'Gempa M7,5 (sesar geser Palu–Koro) diikuti tsunami yang tiba di Teluk Palu hanya beberapa menit setelah gempa.',
    why: ['Gempanya bersesar geser, yang biasanya tidak memicu tsunami besar. Para ahli menduga longsor bawah laut di teluk ikut membangkitkannya.', 'Bentuk Teluk Palu yang sempit memusatkan gelombang.', 'Bersama likuefaksi dan guncangan, bencana ini menewaskan lebih dari 4.000 orang.'],
    map: 'Teluk Palu terlalu sempit untuk resolusi peta batimetri ini, sehingga tidak disimulasikan; lihat lokasinya pada label.',
    related: ['teluk', 'longsor'],
  },
  flores1992: {
    title: 'Tsunami Flores, 12 Desember 1992', group: 'Kejadian nyata',
    short: 'Gempa M7,8 di utara Flores memicu tsunami yang menewaskan lebih dari 2.000 orang.',
    why: ['Pulau Babi di dekat Maumere tersapu hampir seluruhnya.', 'Gempanya terjadi di zona sesar naik belakang busur (back-arc thrust) Flores, bukan di zona subduksi selatan.'],
    related: ['syarat'],
  },
  mentawai2010: {
    title: 'Tsunami Mentawai, 25 Oktober 2010', group: 'Kejadian nyata',
    short: 'Gempa M7,8 di barat Kepulauan Mentawai memicu tsunami yang menewaskan lebih dari 400 orang.',
    why: ['Termasuk gempa tsunami: guncangan terasa relatif lemah, tetapi tsunami setinggi beberapa meter tiba dalam 10 menit.'],
    related: ['tsunamigempa', 'tsunamilokal'],
  },
} satisfies Record<string, Term>

export type TermKey = keyof typeof glossary
