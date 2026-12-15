-- Materi per bab untuk bab 2–13, from table A.1 "Materi yang Sering Muncul" in each module (page 5).
-- Materi listed in the table with no question in the bank are left out; subbab taught in the module but
-- missing from the table are added as 'pendukung' when questions cover them.

-- ------------------------------------------------------------------ Bab 2: Kebencanaan dan Manajemen Bencana
insert into public.materi_pendalaman (topik_id, urutan, nama, frekuensi, bentuk, subbab, halaman_modul) values
  (2, 1, 'Konsep risiko: bahaya, kerentanan, keterpaparan, kapasitas', 'sangat_sering', 'Jenis kerentanan, hitungan skor risiko, membandingkan dua desa', 'B1', 6),
  (2, 2, 'Tahapan manajemen bencana', 'sangat_sering', 'Mengelompokkan kegiatan prabencana, tanggap darurat, pascabencana', 'B12', 28),
  (2, 3, 'Mitigasi struktural dan nonstruktural', 'sangat_sering', 'Membedakan contoh kegiatan, pentahelix', 'B12', 28),
  (2, 4, 'Gempa bumi dan tsunami', 'sering', 'Gelombang seismik, magnitudo vs intensitas, Laska, waktu tiba tsunami', 'B4, B5', 12),
  (2, 5, 'Gerakan massa dan likuifaksi', 'sering', 'Jenis gerakan tanah menurut kecepatan dan air; Petobo–Balaroa', 'B6, B8', 18),
  (2, 6, 'Banjir, rob, dan amblesan tanah', 'sering', 'Hidrograf, alih fungsi lahan, Pantura', 'B9', 24),
  (2, 7, 'Kekeringan, karst, karhutla, desertifikasi', 'sering', 'Gambut, karst Gunungkidul, Sahel', 'B10', 25),
  (2, 8, 'Sistem peringatan dini', 'sering', 'Empat unsur EWS, status gunung api, kegagalan last mile', 'B13', 32),
  (2, 9, 'Gunung api', 'sering', 'Tipe erupsi, bahaya primer–sekunder, KRB', 'B7', 19),
  (2, 10, 'Kearifan lokal dan dimensi sosial', 'sering', 'Smong, rumah adat tahan gempa, kelompok rentan', 'B16', 39),
  (2, 11, 'Peta dan SIG kebencanaan', 'sering', 'Overlay, skoring, citra radar, jalur evakuasi', 'B15', 35),
  (2, 12, 'Kerangka global PRB', 'kadang', 'Hyogo, Sendai, data EM-DAT', 'B14', 33),
  (2, 13, 'Jenis bencana dan data kebencanaan', 'pendukung', 'Penggolongan bencana menurut UU 24/2007, membaca data kejadian dan korban', 'B2', 8),
  (2, 14, 'Cuaca ekstrem dan bencana pesisir', 'pendukung', 'Puting beliung, abrasi, mundurnya garis pantai', 'B11', 27);
update public.soal_pendalaman s set materi_id = m.id
from public.materi_pendalaman m, (values
  (1, array[18, 228, 230]),
  (2, array[212, 221, 229]),
  (3, array[23, 190, 200, 213]),
  (4, array[19, 20, 21, 25, 182, 183, 184, 185, 187, 189]),
  (5, array[26, 188, 196, 197, 198, 199, 201]),
  (6, array[24, 27, 202, 203, 204, 210, 211]),
  (7, array[205, 206, 207, 208, 209, 217]),
  (8, array[186, 191, 193, 214]),
  (9, array[22, 192, 194, 195]),
  (10, array[224, 226, 227, 231]),
  (11, array[222, 223, 225]),
  (12, array[215]),
  (13, array[216, 219]),
  (14, array[218, 220])
) as v(urutan, ids)
where m.topik_id = 2 and m.urutan = v.urutan and s.id = any (v.ids);

-- ------------------------------------------------------------------ Bab 3: Sumber Daya dan Manajemen Sumber Daya
insert into public.materi_pendalaman (topik_id, urutan, nama, frekuensi, bentuk, subbab, halaman_modul) values
  (3, 1, 'Klasifikasi sumber daya', 'sangat_sering', 'Terbarukan vs tidak terbarukan, sumber daya vs cadangan, umur cadangan', 'B1', 6),
  (3, 2, 'Bauran energi dan transisi energi', 'sangat_sering', 'Data bauran energi, target EBT, rasio elektrifikasi, subsidi energi', 'B4', 14),
  (3, 3, 'Pembangkit listrik dan dampaknya', 'sangat_sering', 'PLTU, PLTA, PLTS, PLTB, PLTN, OTEC; daya dan faktor kapasitas', 'B5–B7', 17),
  (3, 4, 'Panas bumi dan cincin api', 'sering', 'Sistem panas bumi, sebaran wilayah kerja', 'B6', 19),
  (3, 5, 'Sumber daya air', 'sering', 'Akuifer, indeks Falkenmark, Laut Aral, air virtual, konservasi', 'B8, B9', 24),
  (3, 6, 'Hutan dan deforestasi', 'sering', 'Laju kehilangan hutan, SVLK, perhutanan sosial', 'B10', 28),
  (3, 7, 'Perikanan dan kelautan', 'sering', 'MSY, ZEE, tingkat pemanfaatan WPP, konflik nelayan', 'B11', 31),
  (3, 8, 'Mineral dan hilirisasi', 'sering', 'Nikel laterit, timah aluvial, hilirisasi, resource curse', 'B12, B13', 33),
  (3, 9, 'Tata kelola dan konflik', 'sering', 'Tragedi kepemilikan bersama, hak ulayat, dana bagi hasil', 'B2, B14', 9),
  (3, 10, 'Nexus dan valuasi', 'kadang', 'Air–energi–pangan, jasa ekosistem, eksternalitas', 'B15, B16', 39),
  (3, 11, 'Energi fosil: pembentukan dan sebaran', 'pendukung', 'Pembatubaraan, perangkap antiklin, CBM, impor minyak dan LPG', 'B3', 12);
update public.soal_pendalaman s set materi_id = m.id
from public.materi_pendalaman m, (values
  (1, array[28]),
  (2, array[234, 235, 237, 239, 251]),
  (3, array[31, 33, 236, 241, 242, 244, 245, 246, 247, 248, 249, 250, 276]),
  (4, array[32, 243]),
  (5, array[34, 252, 253, 254, 255, 256, 257, 258, 259, 260, 261]),
  (6, array[36, 262, 263, 271]),
  (7, array[35, 264, 265, 266, 267, 268, 269, 270]),
  (8, array[37, 272, 273, 280, 281]),
  (9, array[29, 277, 279]),
  (10, array[274, 275, 278]),
  (11, array[30, 232, 233, 238, 240])
) as v(urutan, ids)
where m.topik_id = 3 and m.urutan = v.urutan and s.id = any (v.ids);

-- ------------------------------------------------------------------ Bab 4: Geografi Lingkungan dan Pembangunan Berkelanjutan
insert into public.materi_pendalaman (topik_id, urutan, nama, frekuensi, bentuk, subbab, halaman_modul) values
  (4, 1, 'Pencemaran dan remediasi', 'sangat_sering', 'ppm, BOD/DO, ISPU, biomagnifikasi, hujan asam, fitoremediasi, plume', 'B7–B9', 19),
  (4, 2, 'Ekosistem dan aliran energi', 'sering', 'Aturan 10%, rantai dan jaring makanan, produktivitas, jasa ekosistem', 'B1', 6),
  (4, 3, 'Bioma', 'sering', 'Diagram Whittaker, ciri tundra, taiga, sabana, hutan hujan', 'B2', 8),
  (4, 4, 'Siklus biogeokimia', 'sering', 'Siklus karbon, fiksasi nitrogen, hujan asam', 'B3', 10),
  (4, 5, 'Siklus hara Gersmehl dan tanah', 'sering', 'Simpanan hara per bioma, pelapukan Peltier, horizon tanah, erosi USLE', 'B4', 13),
  (4, 6, 'Sampah dan mikroplastik', 'sering', 'Gyre, alur mikroplastik, ekonomi sirkular', 'B10', 25),
  (4, 7, 'Ekosistem pesisir', 'sering', 'Reklamasi, mangrove, pemutihan karang', 'B11', 28),
  (4, 8, 'Perubahan lingkungan global', 'sering', 'Lubang ozon, batas planet, Antroposen', 'B13', 33),
  (4, 9, 'Teori pembangunan berkelanjutan', 'sering', 'Malthus, Boserup, IPAT, kurva Kuznets lingkungan', 'B14', 34),
  (4, 10, 'SDGs dan kebijakan lingkungan', 'sering', 'SDGs, jejak ekologis, AMDAL, UU 32/2009, perjanjian internasional', 'B15, B16', 37),
  (4, 11, 'Suksesi dan keanekaragaman hayati', 'kadang', 'Suksesi primer, garis Wallace–Weber, endemisme, IUCN, konservasi', 'B5, B6', 15),
  (4, 12, 'Lingkungan kota', 'kadang', 'RTH 30%, limpasan, kolam retensi dan rain garden', 'B12', 31);
update public.soal_pendalaman s set materi_id = m.id
from public.materi_pendalaman m, (values
  (1, array[41, 43, 44, 302, 303, 304, 305, 306, 307, 308, 309, 310, 311]),
  (2, array[38, 283, 297]),
  (3, array[282]),
  (4, array[284, 285, 291]),
  (5, array[286, 287, 288, 289]),
  (6, array[312, 313, 314, 315]),
  (7, array[316, 317, 318, 319]),
  (8, array[47, 322, 328]),
  (9, array[40, 46, 323, 324]),
  (10, array[325, 326, 327, 329, 330, 331]),
  (11, array[39, 42, 290, 292, 293, 294, 295, 296, 298, 299, 300, 301]),
  (12, array[45, 320, 321])
) as v(urutan, ids)
where m.topik_id = 4 and m.urutan = v.urutan and s.id = any (v.ids);

-- ------------------------------------------------------------------ Bab 5: Geologi, Geomorfologi, dan Penggunaan Lahan
insert into public.materi_pendalaman (topik_id, urutan, nama, frekuensi, bentuk, subbab, halaman_modul) values
  (5, 1, 'Tektonik lempeng', 'sangat_sering', 'Jenis batas lempeng, palung, hotspot Hawaii, siklus Wilson, tektonik Indonesia', 'B3', 10),
  (5, 2, 'Mineral dan batuan', 'sangat_sering', 'Tekstur batuan beku, metamorfisme kontak, deret Bowen, skala Mohs', 'B4, B5', 13),
  (5, 3, 'Geomorfologi fluvial', 'sangat_sering', 'Hjulström, pola aliran, meander, delta, orde sungai, kerapatan aliran', 'B10, B11', 25),
  (5, 4, 'Struktur Bumi dan apungan benua', 'sering', 'Gelombang S dan inti luar cair, pita magnetik, isostasi', 'B1, B2', 6),
  (5, 5, 'Vulkanisme', 'sering', 'Jenis magma dan tipe erupsi, gejala pascavulkanik', 'B7', 19),
  (5, 6, 'Struktur geologi dan gempa', 'sering', 'Lipatan, sesar normal, naik, dan geser; horst dan graben', 'B8', 21),
  (5, 7, 'Pelapukan dan tanah', 'sering', 'Jenis pelapukan, jenis dan tekstur tanah', 'B9', 23),
  (5, 8, 'Karst', 'sering', 'Dolina, bukit kerucut karst, Gunung Sewu', 'B12', 31),
  (5, 9, 'Pesisir', 'sering', 'Spit, tombolo, groin, abrasi tebing', 'B13', 33),
  (5, 10, 'Bentuk lahan Indonesia dan penggunaan lahan', 'sering', 'Satuan bentuk lahan, kemiringan lereng dari kontur, kemampuan lahan, perubahan penggunaan lahan, NDVI', 'B15, B16', 37),
  (5, 11, 'Stratigrafi dan waktu geologi', 'kadang', 'Urutan lapisan, waktu paruh isotop, skala waktu geologi', 'B6', 17),
  (5, 12, 'Glasial dan eolian', 'kadang', 'Lembah U, sirkus, barkhan, gumuk pasir Parangtritis', 'B14', 35);
update public.soal_pendalaman s set materi_id = m.id
from public.materi_pendalaman m, (values
  (1, array[10, 332, 333, 334, 340, 341, 371]),
  (2, array[48, 49, 342, 343, 344, 345]),
  (3, array[53, 352, 353, 354, 355, 356, 357, 360, 361]),
  (4, array[8, 9, 335]),
  (5, array[336, 337]),
  (6, array[52, 338, 339, 364]),
  (7, array[349, 350, 351]),
  (8, array[358, 359]),
  (9, array[362, 363, 370]),
  (10, array[54, 368, 369, 372, 373, 374, 375, 376, 377, 378, 379, 380, 381]),
  (11, array[50, 51, 346, 347, 348]),
  (12, array[365, 366, 367])
) as v(urutan, ids)
where m.topik_id = 5 and m.urutan = v.urutan and s.id = any (v.ids);

-- ------------------------------------------------------------------ Bab 6: Geografi Pertanian dan Permasalahan Pangan
insert into public.materi_pendalaman (topik_id, urutan, nama, frekuensi, bentuk, subbab, halaman_modul) values
  (6, 1, 'Revolusi pertanian', 'sangat_sering', 'Irigasi Mesopotamia, Revolusi Hijau, pertanian 4.0', 'B2, B3', 7),
  (6, 2, 'Ketahanan pangan', 'sangat_sering', 'Empat pilar, stunting, hidden hunger, diversifikasi pangan lokal', 'B12', 27),
  (6, 3, 'Sistem pertanian dunia', 'sering', 'Ladang berpindah, padi sawah, perkebunan, pertanian Mediterania', 'B4', 11),
  (6, 4, 'Pertanian Indonesia', 'sering', 'Produktivitas, indeks pertanaman, NTP, petani gurem, sentra komoditas, reforma agraria', 'B5', 14),
  (6, 5, 'Teori von Thünen', 'sering', 'Cincin penggunaan lahan, sewa lokasi', 'B6', 16),
  (6, 6, 'Iklim dan pertanian', 'sering', 'Pola tanam, El Niño dan produksi padi, suhu saat pembungaan', 'B7', 18),
  (6, 7, 'Tanah untuk pertanian', 'sering', 'Tekstur tanah, pH, sulfat masam, gambut, kelas kesesuaian lahan', 'B8', 20),
  (6, 8, 'Penduduk dan daya dukung', 'sering', 'Daya dukung σ, rasio swasembada, ketersediaan per kapita', 'B13', 29),
  (6, 9, 'Masalah dan kebijakan pangan', 'sering', 'Alih fungsi sawah, food loss, Food Estate, emisi pangan, HPP–HET, urban farming', 'B14–B16', 32),
  (6, 10, 'Air dan irigasi', 'kadang', 'Kebutuhan air tanaman, efisiensi irigasi, salinitas', 'B9', 22),
  (6, 11, 'Pertanian berkelanjutan, ternak, perikanan', 'kadang', 'Teras dan konservasi tanah, mina padi, rasio konversi pakan, tambak', 'B10, B11', 24);
update public.soal_pendalaman s set materi_id = m.id
from public.materi_pendalaman m, (values
  (1, array[58]),
  (2, array[62, 412, 415, 419, 421]),
  (3, array[382, 383, 391]),
  (4, array[59, 60, 61, 384, 385, 387, 388, 389]),
  (5, array[55, 56, 57]),
  (6, array[386, 390, 397, 398]),
  (7, array[392, 393, 394, 399, 400]),
  (8, array[63, 413, 414, 416, 420]),
  (9, array[417, 418, 422, 423, 424, 425, 426, 427, 428, 429, 430, 431]),
  (10, array[64, 395, 396, 401, 410]),
  (11, array[402, 403, 404, 405, 406, 407, 408, 409, 411])
) as v(urutan, ids)
where m.topik_id = 6 and m.urutan = v.urutan and s.id = any (v.ids);

-- ------------------------------------------------------------------ Bab 7: Kependudukan dan Dinamika Penduduk
insert into public.materi_pendalaman (topik_id, urutan, nama, frekuensi, bentuk, subbab, halaman_modul) values
  (7, 1, 'Fertilitas dan mortalitas', 'sangat_sering', 'CBR, GFR, ASFR, TFR, AKB, AKI, harapan hidup', 'B2, B3', 8),
  (7, 2, 'Transisi demografi', 'sangat_sering', 'Ciri setiap tahap, negara contoh, tahap II paling berbahaya', 'B5', 15),
  (7, 3, 'Struktur penduduk dan piramida', 'sangat_sering', 'Jenis piramida, rasio jenis kelamin, piramida migran', 'B7', 20),
  (7, 4, 'Rasio ketergantungan dan bonus demografi', 'sangat_sering', 'Hitungan RK, syarat bonus demografi', 'B8', 23),
  (7, 5, 'Teori migrasi', 'sangat_sering', 'Lee, Ravenstein, peluruhan jarak, gravitasi', 'B11', 29),
  (7, 6, 'Jenis migrasi dan mobilitas', 'sangat_sering', 'Migrasi neto, transmigrasi, ulang-alik, remitansi, brain drain, diaspora', 'B12, B13', 32),
  (7, 7, 'Pertumbuhan dan proyeksi', 'sering', 'Aritmatik, geometrik, persamaan berimbang, waktu penggandaan', 'B4', 13),
  (7, 8, 'Kesehatan dan transisi epidemiologi', 'sering', 'Pergeseran penyebab kematian, pendidikan ibu dan kematian bayi', 'B6', 17),
  (7, 9, 'Fertilitas rendah dan penuaan', 'sering', 'Indeks penuaan, Jepang, Korea Selatan, kebijakan pronatalis', 'B9', 25),
  (7, 10, 'Persebaran dan kepadatan', 'sering', 'Kepadatan aritmatik, fisiologis, agraris', 'B10', 27),
  (7, 11, 'Kualitas penduduk dan kebijakan', 'sering', 'TPAK, TPT, IPM, KB, proyeksi struktur umur', 'B15, B16', 39),
  (7, 12, 'Sumber data kependudukan', 'kadang', 'Sensus, survei, registrasi', 'B1', 6),
  (7, 13, 'Urbanisasi dan klasifikasi kota', 'kadang', 'Penduduk perkotaan, rank-size, primasi, urban sprawl', 'B14', 37);
update public.soal_pendalaman s set materi_id = m.id
from public.materi_pendalaman m, (values
  (1, array[66, 432, 433, 434, 435, 436, 437, 439, 440, 441, 477]),
  (2, array[67, 450]),
  (3, array[65, 444, 446, 476, 478]),
  (4, array[68, 448, 449]),
  (5, array[71, 72, 453, 456, 460]),
  (6, array[454, 455, 457, 458, 459, 461, 481]),
  (7, array[70, 442, 443, 445]),
  (8, array[438, 469]),
  (9, array[69, 447, 451, 475, 480]),
  (10, array[73, 452]),
  (11, array[466, 467, 468, 470, 471, 472, 473, 474]),
  (12, array[479]),
  (13, array[74, 462, 463, 464, 465])
) as v(urutan, ids)
where m.topik_id = 7 and m.urutan = v.urutan and s.id = any (v.ids);

-- ------------------------------------------------------------------ Bab 8: Geografi Ekonomi dan Globalisasi
insert into public.materi_pendalaman (topik_id, urutan, nama, frekuensi, bentuk, subbab, halaman_modul) values
  (8, 1, 'Teori lokasi industri', 'sangat_sering', 'Weber, indeks material, isodapan, Lösch, Hotelling, Smith, footloose', 'B3, B4', 9),
  (8, 2, 'Globalisasi dan perusahaan transnasional', 'sangat_sering', 'PMA, dampak TNC, glokalisasi, race to the bottom, pembagian kerja internasional baru', 'B11, B12', 28),
  (8, 3, 'Rantai nilai dan perang dagang', 'sangat_sering', 'Kurva senyum, outsourcing, rantai pasok, chokepoint, nearshoring', 'B13, B14', 32),
  (8, 4, 'Sektor ekonomi dan struktur ekonomi', 'sering', 'Primer–kuarter, transformasi struktural', 'B1', 6),
  (8, 5, 'Faktor dan klasifikasi industri', 'sering', 'Bahan baku, modal, tenaga kerja, biaya per unit', 'B2', 8),
  (8, 6, 'Aglomerasi dan kawasan industri', 'sering', 'Klaster, KEK, disekonomi aglomerasi', 'B5', 15),
  (8, 7, 'Basis ekonomi wilayah', 'sering', 'LQ, sektor basis, pengganda, shift-share', 'B7', 19),
  (8, 8, 'Teori perdagangan', 'sering', 'Keunggulan absolut dan komparatif, Heckscher–Ohlin', 'B8', 21),
  (8, 9, 'Neraca dan kebijakan perdagangan', 'sering', 'Neraca perdagangan, terms of trade, tarif, dumping', 'B9', 23),
  (8, 10, 'Organisasi dan integrasi ekonomi', 'sering', 'WTO, RCEP, tahapan Balassa, trade diversion', 'B10', 25),
  (8, 11, 'Ekonomi digital dan hilirisasi', 'sering', 'Industri 4.0, ekonomi gig, kesenjangan digital, hilirisasi nikel', 'B15, B16', 36),
  (8, 12, 'Sistem ekonomi Indonesia', 'kadang', 'PDRB, pertumbuhan riil, ADHB–ADHK, UMKM', 'B6', 17);
update public.soal_pendalaman s set materi_id = m.id
from public.materi_pendalaman m, (values
  (1, array[75, 78, 79, 482, 483, 484, 488, 489, 490]),
  (2, array[501, 512, 513, 517, 519, 520, 521]),
  (3, array[83, 84, 514, 515, 516, 518, 522, 523, 524]),
  (4, array[76, 492]),
  (5, array[487]),
  (6, array[485, 486, 491]),
  (7, array[77, 493, 494, 498]),
  (8, array[80, 502, 503]),
  (9, array[81, 82, 500, 504, 505, 507, 508]),
  (10, array[506, 509, 510, 511]),
  (11, array[525, 526, 527, 528, 529, 530, 531]),
  (12, array[495, 496, 497, 499])
) as v(urutan, ids)
where m.topik_id = 8 and m.urutan = v.urutan and s.id = any (v.ids);

-- ------------------------------------------------------------------ Bab 9: Geografi Pembangunan dan Ketimpangan Spasial
insert into public.materi_pendalaman (topik_id, urutan, nama, frekuensi, bentuk, subbab, halaman_modul) values
  (9, 1, 'IPM', 'sangat_sering', 'Hitung IPM dan indeks komponennya, sebaran IPM, kelemahan IPM', 'B3', 11),
  (9, 2, 'Kurva Lorenz dan Gini', 'sangat_sering', 'Membaca kurva, menghitung dan mengategorikan Gini', 'B5', 17),
  (9, 3, 'Indikator ekonomi', 'sering', 'GDP, GNI, PPP, PDRB per kapita', 'B2', 8),
  (9, 4, 'Kemiskinan dan indeks turunan', 'sering', 'Garis kemiskinan, P0–P1, MPI, pertumbuhan pro-poor, ketepatan sasaran bansos', 'B4', 14),
  (9, 5, 'Palma dan ukuran ketimpangan lain', 'sering', 'Rasio Palma, rasio S80/S20', 'B6', 20),
  (9, 6, 'Ketimpangan antarwilayah', 'sering', 'Indeks Williamson, porsi penduduk vs porsi PDB', 'B7', 22),
  (9, 7, 'Kurva Kuznets', 'sering', 'Model kuadrat, puncak ketimpangan', 'B8', 25),
  (9, 8, 'Teori pembangunan', 'sering', 'Rostow, Harrod–Domar, ketergantungan, sistem dunia, Sen', 'B9, B10', 27),
  (9, 9, 'Teori keruangan', 'sering', 'Myrdal, Hirschman, Christaller, tipologi Klassen', 'B11, B12', 32),
  (9, 10, 'Ketimpangan dunia', 'sering', 'Garis Brandt, GNI per kawasan', 'B13', 37),
  (9, 11, 'Ketimpangan dan kebijakan Indonesia', 'sering', 'KBI–KTI, daerah tertinggal, Dana Desa, BBM Satu Harga, IKN, otonomi khusus', 'B14, B15', 40),
  (9, 12, 'Konsep dan paradigma pembangunan', 'kadang', 'Pertumbuhan inklusif, SDG 10, Indonesia Emas 2045', 'B1, B16', 6);
update public.soal_pendalaman s set materi_id = m.id
from public.materi_pendalaman m, (values
  (1, array[88, 91, 532, 533, 539, 564]),
  (2, array[85, 87, 542, 544, 551, 570]),
  (3, array[86, 537, 548]),
  (4, array[534, 535, 536, 538, 540, 541, 576, 578]),
  (5, array[89, 543, 547]),
  (6, array[545, 546, 550]),
  (7, array[94, 549]),
  (8, array[90, 92, 552, 553, 554, 555, 561]),
  (9, array[93, 556, 557, 558, 559, 560]),
  (10, array[562, 563]),
  (11, array[565, 566, 567, 568, 569, 571, 572, 573, 574, 580, 581]),
  (12, array[575, 577, 579])
) as v(urutan, ids)
where m.topik_id = 9 and m.urutan = v.urutan and s.id = any (v.ids);

-- ------------------------------------------------------------------ Bab 10: Geografi Kota, Peremajaan Kota, dan Perencanaan Kota
insert into public.materi_pendalaman (topik_id, urutan, nama, frekuensi, bentuk, subbab, halaman_modul) values
  (10, 1, 'Model struktur kota', 'sangat_sering', 'Burgess, Hoyt, Harris–Ullman', 'B6', 16),
  (10, 2, 'Urbanisasi', 'sering', 'Tingkat dan laju urbanisasi, pertumbuhan penduduk kota', 'B2', 8),
  (10, 3, 'Siklus urbanisasi', 'sering', 'Suburbanisasi, kontraurbanisasi, reurbanisasi, gradien kepadatan', 'B3', 10),
  (10, 4, 'Teori bid-rent', 'sering', 'Titik potong kurva sewa, guna lahan per jarak', 'B5', 14),
  (10, 5, 'Kota Asia Tenggara dan Amerika Latin', 'sering', 'McGee, desakota, kampung kota', 'B7', 18),
  (10, 6, 'Sistem kota dan interaksi', 'sering', 'Titik henti, potensi penduduk, kawasan metropolitan', 'B8', 20),
  (10, 7, 'Masalah kota', 'sering', 'Sprawl, kemacetan, kumuh, informalitas, banjir, polusi, backlog rumah', 'B9, B10', 23),
  (10, 8, 'Segregasi dan peremajaan kota', 'sering', 'Indeks disimilaritas, gentrifikasi, revitalisasi, brownfield, gated community', 'B11, B12', 28),
  (10, 9, 'Perencanaan kota modern', 'sering', 'Kota taman, TOD, kota kompak, kota cerdas, kota tangguh, kota spons', 'B13, B14', 33),
  (10, 10, 'Tata ruang dan hubungan desa–kota', 'sering', 'RTRW, RDTR, KDB–KLB, PKN, interaksi desa–kota, SDG 11, IKN', 'B15, B16', 37),
  (10, 11, 'Konsep dan kriteria kota', 'kadang', 'Definisi BPS, klasifikasi kota menurut penduduk', 'B1', 6),
  (10, 12, 'Morfologi kota', 'kadang', 'Bentuk kota, zona peralihan desa–kota, konurbasi', 'B4', 13);
update public.soal_pendalaman s set materi_id = m.id
from public.materi_pendalaman m, (values
  (1, array[95, 99, 101]),
  (2, array[96, 582, 584]),
  (3, array[98, 103, 627]),
  (4, array[97]),
  (5, array[590]),
  (6, array[102, 589, 624]),
  (7, array[587, 591, 592, 593, 594, 595, 596, 597, 598, 599, 600, 601]),
  (8, array[104, 602, 603, 604, 605, 606, 607, 608, 609, 610, 611]),
  (9, array[612, 613, 614, 615, 616, 617, 619, 620]),
  (10, array[100, 618, 621, 622, 623, 625, 626, 628, 629, 630, 631]),
  (11, array[588]),
  (12, array[583, 585, 586])
) as v(urutan, ids)
where m.topik_id = 10 and m.urutan = v.urutan and s.id = any (v.ids);

-- ------------------------------------------------------------------ Bab 11: Pariwisata dan Manajemen Pariwisata
insert into public.materi_pendalaman (topik_id, urutan, nama, frekuensi, bentuk, subbab, halaman_modul) values
  (11, 1, 'Siklus hidup destinasi (TALC)', 'sangat_sering', 'Tahap destinasi dari data atau kasus', 'B6', 16),
  (11, 2, 'Dampak ekonomi', 'sangat_sering', 'Kebocoran, pengganda, manfaat bersih, devisa', 'B8', 20),
  (11, 3, 'Komponen destinasi (4A)', 'sering', 'Atraksi, aksesibilitas, amenitas, kelembagaan', 'B3', 10),
  (11, 4, 'Tipologi wisatawan', 'sering', 'Plog, Cohen', 'B4', 12),
  (11, 5, 'Statistik pariwisata', 'sering', 'TPK, RLM, indeks musiman, pertumbuhan, neraca satelit', 'B7', 18),
  (11, 6, 'Dampak sosial dan overtourism', 'sering', 'Doxey, komodifikasi, efek demonstrasi, tekanan wisatawan per penduduk', 'B9', 22),
  (11, 7, 'Daya dukung', 'sering', 'Cifuentes PCC–RCC–ECC, LAC, air dan sampah di pulau kecil', 'B10', 24),
  (11, 8, 'Jenis pariwisata', 'sering', 'Ekowisata, geopark, minat khusus, wisata halal, dark tourism', 'B11, B12', 26),
  (11, 9, 'Keberlanjutan, CBT, tata kelola, ketahanan', 'sering', 'Desa wisata, GSTC, DMO, KSPN, zonasi taman nasional, krisis dan pemulihan', 'B13–B16', 30),
  (11, 10, 'Motivasi dan permintaan', 'kadang', 'Push–pull, peluruhan jarak, kepekaan harga, pengeluaran per segmen', 'B2', 8),
  (11, 11, 'Model keruangan pariwisata', 'kadang', 'Model Gunn, resor enklave', 'B5', 14);
update public.soal_pendalaman s set materi_id = m.id
from public.materi_pendalaman m, (values
  (1, array[105, 642]),
  (2, array[109, 110, 643, 644, 645, 646, 647]),
  (3, array[108]),
  (4, array[111, 112]),
  (5, array[106, 107, 636, 637, 638, 648, 649, 650]),
  (6, array[651, 652, 653, 655]),
  (7, array[113, 654, 656, 657, 658, 659, 660, 661]),
  (8, array[641, 662, 663, 664, 669, 671]),
  (9, array[114, 665, 666, 667, 668, 670, 672, 673, 674, 675, 676, 677, 678, 679, 680, 681]),
  (10, array[632, 633, 639, 640]),
  (11, array[634, 635])
) as v(urutan, ids)
where m.topik_id = 11 and m.urutan = v.urutan and s.id = any (v.ids);

-- ------------------------------------------------------------------ Bab 12: Geografi Budaya dan Identitas Regional
insert into public.materi_pendalaman (topik_id, urutan, nama, frekuensi, bentuk, subbab, halaman_modul) values
  (12, 1, 'Difusi budaya', 'sangat_sering', 'Relokasi, menular, hierarki, stimulus', 'B2', 8),
  (12, 2, 'Perubahan budaya', 'sangat_sering', 'Akulturasi, asimilasi, sinkretisme, etnosentrisme', 'B3', 10),
  (12, 3, 'Bentuk dan batas negara', 'sangat_sering', 'Kompak–memanjang–menjorok–berlubang, anteseden–superimposed, eksklave', 'B15', 31),
  (12, 4, 'Globalisasi budaya', 'sering', 'Hallyu, placelessness, glokalisasi, diplomasi budaya', 'B4', 11),
  (12, 5, 'Geografi bahasa', 'sering', 'Rumpun, Austronesia, pidgin–kreol, pergeseran bahasa, toponimi', 'B5', 13),
  (12, 6, 'Indeks keragaman', 'sering', 'IKL, fraksionalisasi etnis, indeks disimilaritas', 'B6', 15),
  (12, 7, 'Agama dan lanskap religius', 'sering', 'Agama universal–etnis, ruang suci, tata kota kerajaan Islam', 'B8, B9', 19),
  (12, 8, 'Etnis dan kekerabatan', 'sering', 'Matrilineal, geografi gender', 'B10, B11', 23),
  (12, 9, 'Bangsa, negara, dan kekuatan sentrifugal', 'sering', 'Bangsa tanpa negara, negara-bangsa, devolusi, iredentisme, sentripetal–sentrifugal', 'B13, B14', 28),
  (12, 10, 'Identitas regional Indonesia', 'sering', 'Keistimewaan daerah, warisan budaya UNESCO', 'B16', 33),
  (12, 11, 'Konsep budaya dan wilayah budaya', 'kadang', 'Determinisme–posibilisme, hearth, sekuen okupansi, wilayah formal–fungsional–vernakular', 'B1', 6),
  (12, 12, 'Aksara', 'kadang', 'Abjad, abugida, alfabet, logogram', 'B7', 17),
  (12, 13, 'Arsitektur vernakular', 'kadang', 'Rumah adat dan adaptasi lingkungan', 'B12', 26);
update public.soal_pendalaman s set materi_id = m.id
from public.materi_pendalaman m, (values
  (1, array[115, 682, 683, 695, 728]),
  (2, array[118, 699, 724]),
  (3, array[117, 121, 707, 709, 711]),
  (4, array[123, 691, 700, 701, 730]),
  (5, array[119, 120, 685, 686, 689, 690, 725]),
  (6, array[116, 122, 688, 704, 715, 723]),
  (7, array[692, 693, 694, 696, 698, 712]),
  (8, array[697, 716, 717]),
  (9, array[124, 702, 703, 705, 706, 708, 710, 727]),
  (10, array[722, 729, 731]),
  (11, array[684, 719, 720, 721, 726]),
  (12, array[713, 714]),
  (13, array[687, 718])
) as v(urutan, ids)
where m.topik_id = 12 and m.urutan = v.urutan and s.id = any (v.ids);

-- ------------------------------------------------------------------ Bab 13: Perpetaan dan Interpretasi Informasi Geospasial
insert into public.materi_pendalaman (topik_id, urutan, nama, frekuensi, bentuk, subbab, halaman_modul) values
  (13, 1, 'Skala peta', 'sangat_sering', 'Jarak, luas, perbesaran, skala grafis', 'B2', 8),
  (13, 2, 'Azimut', 'sangat_sering', 'Azimut dari koordinat, azimut balik', 'B6', 17),
  (13, 3, 'Kontur dan profil', 'sangat_sering', 'Bentuk lahan, interpolasi, interval, lereng, penampang, keterlihatan', 'B9, B10', 22),
  (13, 4, 'Koordinat dan bentuk Bumi', 'sering', 'Membaca koordinat geografis, datum', 'B3', 10),
  (13, 5, 'Proyeksi peta', 'sering', 'Mercator, gnomonik, proyeksi untuk kutub', 'B4', 12),
  (13, 6, 'UTM dan zona waktu', 'sering', 'Zona UTM, selisih waktu', 'B5', 15),
  (13, 7, 'Koreksi azimut dan navigasi', 'sering', 'Deklinasi, konvergensi, reseksi', 'B7', 19),
  (13, 8, 'Peta tematik', 'sering', 'Koroplet, simbol proporsional, pembagian kelas', 'B8', 20),
  (13, 9, 'Penginderaan jauh', 'sering', 'Interpretasi citra Sentinel-2, pantulan spektral, komposit, skala foto udara, drone', 'B11, B12', 26),
  (13, 10, 'Indeks spektral dan aplikasi', 'sering', 'NDVI, suhu permukaan, perubahan tutupan lahan', 'B13', 30),
  (13, 11, 'SIG dan analisis spasial', 'sering', 'Vektor–raster, overlay, buffer, skoring, analisis jaringan, VGI', 'B14, B15', 32),
  (13, 12, 'Morfometri DAS dan terapan', 'sering', 'Faktor bentuk, kerapatan aliran, poligon Thiessen', 'B16', 36),
  (13, 13, 'Komponen dan jenis peta', 'kadang', 'Legenda, inset, tata letak peta', 'B1', 6);
update public.soal_pendalaman s set materi_id = m.id
from public.materi_pendalaman m, (values
  (1, array[5, 732, 764, 768]),
  (2, array[128, 753, 762]),
  (3, array[7, 125, 733, 738, 746, 754, 765, 770, 778]),
  (4, array[741, 749]),
  (5, array[126, 767]),
  (6, array[127, 734, 760]),
  (7, array[752, 763, 776]),
  (8, array[131, 759]),
  (9, array[6, 735, 736, 737, 740, 750, 751, 755, 757, 761, 769, 771, 774, 777, 779]),
  (10, array[129, 130, 756, 766, 775]),
  (11, array[739, 742, 747, 748, 758, 772, 773, 781]),
  (12, array[743, 744, 745]),
  (13, array[780])
) as v(urutan, ids)
where m.topik_id = 13 and m.urutan = v.urutan and s.id = any (v.ids);
