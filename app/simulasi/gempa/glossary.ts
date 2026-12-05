import type { Term } from '../shared'

// Pop-up explanations for Lab Gempa & Gelombang Seismik. Every clickable label opens the term with the same name.
export const glossary = {
  // ── Dasar ───────────────────────────────────────────────
  hiposenter: {
    title: 'Hiposenter', group: 'Dasar',
    short: 'Titik asal gempa di dalam bumi, tempat batuan pertama kali patah dan bergeser.',
    why: ['Dari hiposenter, energi menjalar ke segala arah sebagai gelombang seismik.', 'Kedalaman hiposenter memengaruhi kekuatan guncangan di permukaan: gempa dangkal biasanya lebih merusak.'],
    map: 'Kedalaman hiposenter skenario diambil dari katalog USGS: Yogyakarta 2006 12 km, Palu 2018 20 km, Aceh 2004 30 km.',
    related: ['episentrum', 'gelombangseismik'],
  },
  episentrum: {
    title: 'Episentrum', group: 'Dasar',
    short: 'Titik di permukaan bumi yang tepat berada di atas hiposenter.',
    why: ['Episentrum adalah lokasi gempa yang digambar di peta.', 'Biasanya guncangan terkuat dirasakan di sekitar episentrum.'],
    map: 'Bintang merah di peta adalah episentrum menurut USGS.',
    osn: 'Soal OSN sering menanyakan cara menentukan episentrum: dengan triangulasi dari minimal tiga stasiun.',
    related: ['hiposenter', 'triangulasi'],
  },
  gelombangseismik: {
    title: 'Gelombang seismik', group: 'Dasar',
    short: 'Gelombang getaran yang menjalar melalui batuan ketika gempa terjadi.',
    analogy: 'Seperti riak air saat batu dilempar ke kolam, tetapi menjalar ke segala arah di dalam bumi.',
    why: ['Gelombang badan (P dan S) menjalar menembus bagian dalam bumi.', 'Gelombang permukaan (Love dan Rayleigh) menjalar di dekat permukaan dan paling lambat.'],
    map: 'Lingkaran yang membesar di peta adalah muka gelombang P, S, dan gelombang permukaan.',
    related: ['gelombangp', 'gelombangs', 'gelombangpermukaan'],
  },
  gelombangp: {
    title: 'Gelombang P (primer)', group: 'Gelombang',
    short: 'Gelombang badan yang paling cepat dan paling dulu tercatat. Partikel batuan bergerak maju-mundur searah rambatan (longitudinal).',
    analogy: 'Seperti pegas slinki yang didorong: rapatan dan regangan bergerak sepanjang pegas.',
    why: [
      'Kecepatannya sekitar 5,5–7 km/detik di kerak dan bisa lebih dari 13 km/detik di mantel bawah.',
      'Dapat merambat melalui zat padat, cair, dan gas.',
      'Getarannya relatif kecil, sehingga sering hanya terasa sebagai hentakan awal.',
    ],
    map: 'Di simulasi, gelombang P di kerak dianggap merambat 6 km/detik.',
    osn: 'P = primer (datang pertama), longitudinal, melewati semua wujud zat.',
    related: ['gelombangs', 'selisihsp'],
  },
  gelombangs: {
    title: 'Gelombang S (sekunder)', group: 'Gelombang',
    short: 'Gelombang badan yang datang kedua. Partikel batuan bergerak naik-turun atau ke samping, tegak lurus arah rambatan (transversal).',
    analogy: 'Seperti tali yang digoyang naik-turun: gelombang bergerak maju, tetapi tali bergerak ke atas dan ke bawah.',
    why: [
      'Kecepatannya sekitar 3–4 km/detik di kerak, kira-kira 0,6 kali kecepatan gelombang P.',
      'Tidak dapat merambat melalui zat cair, karena zat cair tidak bisa "digeser".',
      'Getarannya lebih besar daripada gelombang P.',
    ],
    map: 'Di simulasi, gelombang S di kerak dianggap merambat sekitar 3,4 km/detik.',
    osn: 'Karena gelombang S tidak muncul di sisi bumi yang jauh dari gempa, para ahli menyimpulkan inti luar bumi cair.',
    related: ['gelombangp', 'zonabayangans', 'intiluar'],
  },
  gelombangpermukaan: {
    title: 'Gelombang permukaan (L)', group: 'Gelombang',
    short: 'Gelombang yang menjalar di sepanjang permukaan bumi. Paling lambat datang, tetapi getarannya paling besar dan paling merusak.',
    why: ['Terbentuk saat gelombang badan mencapai permukaan.', 'Terdiri atas gelombang Love dan gelombang Rayleigh.', 'Pada seismogram ditandai "L" (long waves) karena periodenya panjang.'],
    map: 'Di simulasi, gelombang permukaan dianggap merambat 3 km/detik.',
    related: ['love', 'rayleigh'],
  },
  love: {
    title: 'Gelombang Love', group: 'Gelombang',
    short: 'Gelombang permukaan yang menggoyang tanah ke kiri-kanan secara mendatar, tegak lurus arah rambatan.',
    why: ['Dinamai dari A. E. H. Love yang menjelaskannya secara matematis pada 1911.', 'Sedikit lebih cepat daripada gelombang Rayleigh.', 'Gerakan menyamping ini sangat merusak fondasi bangunan.'],
    related: ['rayleigh', 'gelombangpermukaan'],
  },
  rayleigh: {
    title: 'Gelombang Rayleigh', group: 'Gelombang',
    short: 'Gelombang permukaan yang membuat tanah bergerak melingkar (elips) naik-turun, mirip gulungan ombak.',
    why: ['Dinamai dari Lord Rayleigh yang meramalkannya pada 1885.', 'Paling lambat di antara semua gelombang seismik.', 'Getarannya makin kecil ke arah dalam bumi.'],
    related: ['love', 'gelombangpermukaan'],
  },
  pembiasan: {
    title: 'Pembiasan gelombang', group: 'Di dalam bumi',
    short: 'Gelombang berbelok ketika masuk ke lapisan dengan kecepatan rambat berbeda.',
    why: [
      'Makin dalam, batuan makin padat dan gelombang makin cepat, sehingga jalurnya melengkung kembali ke permukaan.',
      'Di batas mantel–inti, gelombang P melambat tajam karena inti luar cair, sehingga berbelok tajam ke dalam.',
    ],
    related: ['zonabayanganp', 'gutenberg'],
  },

  // ── Di dalam bumi ───────────────────────────────────────
  zonabayanganp: {
    title: 'Zona bayangan gelombang P (103°–142°)', group: 'Di dalam bumi',
    short: 'Daerah di permukaan bumi, berjarak sekitar 103°–142° dari episentrum, yang hampir tidak menerima gelombang P langsung.',
    why: [
      'Gelombang P yang masuk ke inti luar cair melambat dan dibiaskan tajam.',
      'Akibatnya jalurnya "melompati" jarak 103°–142° dan muncul lagi setelah 142°.',
      '1° jarak busur di permukaan bumi ≈ 111 km, jadi 103° ≈ 11.500 km.',
    ],
    map: 'Pita arsir oranye di peta dunia adalah zona 103°–142° dari episentrum Aceh 2004, dihitung sebagai lingkaran besar pada bola bumi.',
    osn: 'Beberapa buku memakai 105°–142°. Gelombang P yang sangat lemah tetap tercatat di zona ini, dan dari situlah Lehmann menemukan inti dalam.',
    related: ['zonabayangans', 'pembiasan', 'lehmann'],
  },
  zonabayangans: {
    title: 'Zona bayangan gelombang S (> 103°)', group: 'Di dalam bumi',
    short: 'Daerah yang berjarak lebih dari sekitar 103° dari episentrum tidak menerima gelombang S langsung sama sekali.',
    why: ['Gelombang S tidak bisa merambat di zat cair.', 'Inti luar bumi cair, sehingga gelombang S terhalang dan meninggalkan "bayangan" yang sangat luas.'],
    map: 'Garis putus-putus biru di peta dunia adalah batas 103°. Di seberangnya tidak ada gelombang S langsung.',
    osn: 'Inilah bukti utama bahwa inti luar bumi berwujud cair.',
    related: ['gelombangs', 'intiluar', 'zonabayanganp'],
  },
  intiluar: {
    title: 'Inti luar', group: 'Di dalam bumi',
    short: 'Lapisan cair besi–nikel pada kedalaman sekitar 2.900–5.150 km.',
    why: ['Wujud cairnya dibuktikan oleh zona bayangan gelombang S.', 'Aliran logam cair di sini membangkitkan medan magnet bumi.'],
    related: ['zonabayangans', 'gutenberg', 'intidalam'],
  },
  intidalam: {
    title: 'Inti dalam', group: 'Di dalam bumi',
    short: 'Bola padat besi–nikel di pusat bumi, dari kedalaman sekitar 5.150 km sampai 6.371 km.',
    why: ['Tetap padat meski sangat panas karena tekanannya luar biasa tinggi.', 'Ditemukan Inge Lehmann (1936) dari gelombang P lemah yang muncul di zona bayangan.'],
    related: ['lehmann', 'intiluar'],
  },
  mantel: {
    title: 'Mantel', group: 'Di dalam bumi',
    short: 'Lapisan batuan padat (sebagian plastis) antara kerak dan inti, sampai kedalaman sekitar 2.900 km.',
    why: ['Gelombang P dan S sama-sama melewati mantel, jadi mantel berwujud padat.', 'Kecepatan gelombang makin besar ke arah bawah mantel.'],
    related: ['moho', 'gutenberg'],
  },
  moho: {
    title: 'Bidang Moho (diskontinuitas Mohorovičić)', group: 'Di dalam bumi',
    short: 'Batas antara kerak dan mantel, tempat kecepatan gelombang seismik tiba-tiba naik.',
    why: ['Ditemukan Andrija Mohorovičić pada 1909 dari rekaman gempa di Kroasia.', 'Kedalamannya sekitar 5–10 km di bawah samudra dan 30–70 km di bawah benua.'],
    related: ['mantel', 'gutenberg'],
  },
  gutenberg: {
    title: 'Diskontinuitas Gutenberg', group: 'Di dalam bumi',
    short: 'Batas antara mantel dan inti luar pada kedalaman sekitar 2.900 km.',
    why: ['Ditentukan Beno Gutenberg pada 1914 dari zona bayangan gelombang.', 'Di batas ini gelombang S berhenti dan gelombang P melambat tajam.'],
    related: ['intiluar', 'zonabayanganp'],
  },
  lehmann: {
    title: 'Diskontinuitas Lehmann', group: 'Di dalam bumi',
    short: 'Batas antara inti luar yang cair dan inti dalam yang padat, pada kedalaman sekitar 5.150 km.',
    why: ['Ditemukan seismolog Denmark Inge Lehmann pada 1936.', 'Bukti: gelombang P lemah yang terpantul dari inti dalam tercatat di zona bayangan.'],
    related: ['intidalam', 'zonabayanganp'],
  },

  // ── Mengukur gempa ──────────────────────────────────────
  seismograf: {
    title: 'Seismograf', group: 'Mengukur gempa',
    short: 'Alat pencatat getaran tanah akibat gempa. Hasil rekamannya disebut seismogram.',
    analogy: 'Prinsip lamanya: bandul berat yang diam karena kelembamannya, sementara tanah dan kertas di bawahnya ikut bergetar.',
    why: ['Seismograf modern merekam secara digital, termasuk getaran yang tidak dirasakan manusia.', 'Di Indonesia, jaringan seismograf dikelola BMKG.'],
    related: ['seismogram'],
  },
  stasiun: {
    title: 'Stasiun seismik', group: 'Mengukur gempa',
    short: 'Tempat dipasangnya seismograf untuk merekam gempa secara terus-menerus.',
    why: ['BMKG mengoperasikan ratusan stasiun seismik di seluruh Indonesia.', 'Data banyak stasiun digabung untuk menentukan episentrum, kedalaman, dan magnitudo dalam hitungan menit.'],
    map: 'Segitiga di peta adalah stasiun contoh yang diletakkan di pusat kota, bukan lokasi stasiun BMKG yang sebenarnya.',
    related: ['seismograf', 'triangulasi'],
  },
  seismogram: {
    title: 'Seismogram', group: 'Mengukur gempa',
    short: 'Grafik rekaman getaran dari seismograf. Sumbu mendatar adalah waktu, sumbu tegak adalah besar getaran.',
    why: ['Gelombang P tercatat paling dulu dengan getaran kecil.', 'Gelombang S menyusul dengan getaran lebih besar.', 'Gelombang permukaan (L) datang terakhir dengan getaran terbesar.'],
    map: 'Seismogram di simulasi bersifat sintetis (disederhanakan), tetapi waktu tiba P dan S dihitung dari jarak sebenarnya.',
    related: ['selisihsp', 'gelombangp', 'gelombangs'],
  },
  selisihsp: {
    title: 'Selisih waktu S − P', group: 'Mengukur gempa',
    short: 'Selang waktu antara datangnya gelombang P dan gelombang S di sebuah stasiun.',
    analogy: 'Seperti kilat dan guntur: makin lama jeda antara keduanya, makin jauh sumbernya.',
    why: ['Gelombang P lebih cepat, sehingga makin jauh stasiun dari gempa, makin lebar jaraknya dari gelombang S.', 'Dari selisih ini jarak stasiun ke episentrum bisa dihitung.'],
    osn: 'Kuncinya: selisih S − P sebanding dengan jarak.',
    related: ['rumusdekat', 'laska'],
  },
  rumusdekat: {
    title: 'Rumus jarak gempa dekat', group: 'Mengukur gempa',
    short: 'Untuk gempa dekat: jarak ≈ 8 × (S − P), dengan S − P dalam detik dan jarak dalam km.',
    why: [
      'Gelombang P menempuh jarak d dalam d/Vp detik, gelombang S dalam d/Vs detik.',
      'Jadi S − P = d/Vs − d/Vp, sehingga d = (S − P) × Vp × Vs / (Vp − Vs).',
      'Dengan Vp ≈ 6 km/detik dan Vs ≈ 3,4 km/detik, hasil kalinya ≈ 8 km per detik selisih.',
    ],
    map: 'Contoh: S − P = 40 detik → jarak ≈ 320 km.',
    osn: 'Angka 8 bergantung pada kecepatan gelombang yang dipakai; soal biasanya memberikan nilai Vp dan Vs.',
    related: ['selisihsp', 'laska'],
  },
  laska: {
    title: 'Rumus Laska', group: 'Mengukur gempa',
    short: 'Untuk gempa jauh: Δ = {(S − P) − 1′} × 1.000 km, dengan S − P dalam menit.',
    why: [
      'Rumus empiris (dari pengamatan) yang dipakai untuk jarak lebih dari sekitar 1.000 km.',
      '1′ berarti 1 menit, dan 1.000 km sama dengan 1 megameter.',
      'Contoh: S − P = 3 menit 30 detik = 3,5′ → Δ = (3,5 − 1) × 1.000 = 2.500 km.',
    ],
    map: 'Di bab 3, selisih S − P untuk stasiun jauh dibuat dari rumus ini, sehingga hasil hitunganmu cocok dengan peta.',
    osn: 'Rumus Laska sering keluar di soal geografi. Jangan lupa mengubah detik menjadi menit desimal.',
    related: ['rumusdekat', 'selisihsp'],
  },
  triangulasi: {
    title: 'Triangulasi episentrum', group: 'Mengukur gempa',
    short: 'Cara menentukan episentrum dari perpotongan tiga lingkaran jarak, masing-masing dari satu stasiun.',
    why: [
      'Satu stasiun hanya tahu jaraknya, sehingga episentrum bisa di mana saja di lingkaran sekelilingnya.',
      'Dua lingkaran berpotongan di dua titik.',
      'Lingkaran ketiga menentukan satu titik yang benar, yaitu episentrum.',
    ],
    map: 'Lingkaran di peta digambar sebagai lingkaran sebenarnya pada bola bumi, dengan jari-jari sama dengan jarak yang kamu pilih.',
    osn: 'Minimal tiga stasiun diperlukan untuk menentukan episentrum.',
    related: ['episentrum', 'selisihsp'],
  },
  magnitudo: {
    title: 'Magnitudo', group: 'Mengukur gempa',
    short: 'Ukuran besar energi yang dilepaskan gempa di sumbernya. Satu gempa hanya punya satu nilai magnitudo.',
    why: ['Naik 1 angka magnitudo berarti energi sekitar 32 kali lebih besar.', 'Skala Richter (1935) kini jarang dipakai untuk gempa besar; yang dipakai magnitudo momen (Mw).'],
    osn: 'Bedakan: magnitudo = energi di sumber (satu angka), intensitas = guncangan di suatu tempat (berbeda-beda).',
    related: ['intensitas', 'richter'],
  },
  richter: {
    title: 'Skala Richter dan magnitudo momen', group: 'Mengukur gempa',
    short: 'Skala Richter (Charles Richter, 1935) mengukur besar gempa dari amplitudo seismogram. Magnitudo momen (Mw) lebih tepat untuk gempa besar.',
    why: ['Skala Richter "jenuh" untuk gempa sangat besar, sehingga angkanya tidak naik lagi.', 'Mw dihitung dari luas bidang patahan dan besar pergeserannya.'],
    related: ['magnitudo'],
  },
  intensitas: {
    title: 'Intensitas gempa (MMI)', group: 'Mengukur gempa',
    short: 'Ukuran kuatnya guncangan dan kerusakan di suatu tempat. Skala Modified Mercalli Intensity (MMI) bernilai I sampai XII.',
    why: [
      'Satu gempa punya banyak nilai intensitas: tinggi di dekat episentrum, makin rendah makin jauh.',
      'Intensitas juga dipengaruhi kedalaman gempa, jenis tanah, dan kualitas bangunan.',
      'Contoh: MMI III terasa seperti truk lewat; MMI VII membuat bangunan biasa retak; MMI X merobohkan banyak bangunan.',
    ],
    map: 'Lingkaran jingga di sekitar episentrum hanya menggambarkan pola melemahnya guncangan; bukan peta guncangan resmi.',
    osn: 'BMKG juga memakai Skala Intensitas Gempabumi (SIG-BMKG) dengan lima tingkat, I sampai V.',
    related: ['magnitudo'],
  },

  // ── Skenario ────────────────────────────────────────────
  yogya2006: {
    title: 'Gempa Yogyakarta 2006 (M6,3)', group: 'Skenario',
    short: 'Gempa darat dangkal 27 Mei 2006 di selatan Yogyakarta, kedalaman sekitar 12 km, yang menewaskan lebih dari 5.700 orang.',
    why: ['Sumbernya sesar dangkal di daratan, bukan megathrust.', 'Gempa berkekuatan sedang pun sangat merusak bila dangkal dan dekat permukiman padat.'],
    map: 'Episentrum dan kedalaman dari katalog USGS.',
    related: ['hiposenter', 'intensitas'],
  },
  palu2018: {
    title: 'Gempa Palu 2018 (M7,5)', group: 'Skenario',
    short: 'Gempa 28 September 2018 di Sesar Palu–Koro, kedalaman sekitar 20 km, yang memicu tsunami dan likuefaksi.',
    why: ['Sesar Palu–Koro adalah sesar mendatar yang membelah Sulawesi Tengah.', 'Lebih dari 4.000 orang meninggal atau hilang.'],
    map: 'Episentrum dan kedalaman dari katalog USGS.',
    related: ['triangulasi'],
  },
  aceh2004: {
    title: 'Gempa Aceh 2004 (M9,1)', group: 'Skenario',
    short: 'Gempa megathrust 26 Desember 2004 di lepas pantai barat Aceh, kedalaman sekitar 30 km.',
    why: ['Gelombangnya tercatat seismograf di seluruh dunia, bahkan membuat seluruh bumi bergetar selama berhari-hari.', 'Tsunaminya melanda 14 negara dan menewaskan sekitar 230.000 orang.'],
    map: 'Episentrum dan kedalaman dari katalog USGS.',
    related: ['laska', 'zonabayanganp'],
  },
} satisfies Record<string, Term>

export type TermKey = keyof typeof glossary
