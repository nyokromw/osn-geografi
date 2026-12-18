# Bab 2 thumbnails v4 (B02-05+): plain, informative text (topic title + what the video covers) over a hero render
# that shows the actual phenomenon (eruption, landslide, tidal flood, peat fire). No riddles.
import sys, os, shutil, json
V = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SVG = open(f"{V}/b01v00/assets/logo.svg").read().replace("\n", " ")
CFG = {
 "b02n05": dict(code="B02-05", acc="#D2442A", dark="#3A1A12", t=["GUNUNG", "API"],
   pts=["Letusan efusif vs eksplosif", "Awan panas & lahar", "Peta KRB I · II · III", "Status Normal → Awas"],
   line="Cara gunung api meletus dan zona bahayanya", img=(2, 0, 2)),
 "b02n06": dict(code="B02-06", acc="#C9822A", dark="#33220F", t=["LONGSOR &", "LIKUIFAKSI"],
   pts=["Faktor keamanan lereng", "4 jenis gerakan massa", "Likuifaksi Palu 2018", "Syarat likuifaksi"],
   line="Mengapa lereng longsor dan tanah bisa mengalir", img=(0, 2, 1)),
 "b02n07": dict(code="B02-07", acc="#1F86B8", dark="#0F2633", t=["BANJIR", "& ROB"],
   pts=["DAS & limpasan", "Koefisien limpasan C", "Debit Q = 0,278 · C · I · A", "Rob & amblesan tanah"],
   line="Mengapa pesisir utara Jawa tergenang air laut", img=(1, 1, 1)),
 "b02n08": dict(code="B02-08", acc="#E2622A", dark="#35180C", t=["KEKERINGAN", "& KARHUTLA"],
   pts=["4 jenis kekeringan", "Segitiga api", "Kebakaran lahan gambut", "Titik panas & mitigasi"],
   line="Mengapa kebakaran gambut sulit dipadamkan", img=(1, 0, 0)),
 "b02n09": dict(code="B02-09", acc="#1F7FA8", dark="#0E2230", t=["SIKLUS", "MANAJEMEN"],
   pts=["Prabencana · tanggap · pasca", "Risiko R = H × V / C", "Mitigasi struktural & non", "BNPB, BPBD & Sendai"],
   line="Siklus manajemen bencana dari mitigasi sampai rekonstruksi", img=(0, 1, 2)),
 "b02n10": dict(code="B02-10", acc="#D2442A", dark="#3A1A12", t=["PERINGATAN", "DINI"],
   pts=["4 unsur peringatan dini", "InaTEWS & BMKG", "Awas · Siaga · Waspada", "Peta jalur evakuasi"],
   line="Cara peringatan tsunami sampai ke warga", img=(0, 1, 2)),
 "b02n11": dict(code="B02-11", acc="#6A55C9", dark="#1E1838", t=["PETA RISIKO", "SIG"],
   pts=["Vektor vs raster", "Buffer & overlay", "Skoring & pembobotan", "Klasifikasi risiko"],
   line="Membuat peta risiko bencana dengan SIG", img=(2, 2, 2)),
 "b02n12": dict(code="B02-12", acc="#2E8A5C", dark="#10291C", t=["KELOMPOK", "RENTAN"],
   pts=["Siapa kelompok rentan", "Gender & inklusif", "Desa Tangguh Bencana", "Smong Simeulue"],
   line="Kapasitas, kelompok rentan, dan kearifan lokal", img=(0, 1, 2)),
 "b03n01": dict(code="B03-01", acc="#C9821B", dark="#33220A", t=["SUMBER DAYA", "VS CADANGAN"],
   pts=["Terbarukan vs tidak terbarukan", "Resources vs reserves", "Kotak McKelvey", "Harga & teknologi"],
   line="Beda sumber daya dan cadangan untuk soal OSN", img=(0, 1, 2)),
 "b03n02": dict(code="B03-02", acc="#9A4B2A", dark="#2E160C", t=["UMUR", "CADANGAN"],
   pts=["Rasio R/P", "Hitung satuan per tahun", "Kurva Hubbert", "Indonesia jadi pengimpor"],
   line="Menghitung umur cadangan dan membaca kurva Hubbert", img=(0, 1, 2)),
 "b03n03": dict(code="B03-03", acc="#2F8F83", dark="#0E2A27", t=["BAHAN", "TAMBANG"],
   pts=["Magmatik & hidrotermal", "Laterit: nikel & bauksit", "Plaser: timah Bangka", "Hilirisasi"],
   line="Cara bahan tambang mineral Indonesia terbentuk", img=(0, 1, 2)),
 "b03n04": dict(code="B03-04", acc="#8A5A2B", dark="#2A1A0C", t=["MINYAK &", "BATU BARA"],
   pts=["Pembatubaraan", "Peringkat batu bara", "Sistem minyak bumi", "Perangkap antiklin"],
   line="Asal batu bara, minyak, dan gas bumi", img=(0, 1, 2)),
 "b03n05": dict(code="B03-05", acc="#C9821A", dark="#2E1D06", t=["CARA KERJA", "PEMBANGKIT"],
   pts=["Turbin & generator", "PLTU di pesisir", "Rumus daya PLTA", "PLTS tanpa turbin"],
   line="Dari turbin sampai rumus P = ρgQhη", img=(0, 1, 2)),
 "b03n06": dict(code="B03-06", acc="#B5482F", dark="#2E0F08", t=["PANAS BUMI &", "CINCIN API"],
   pts=["Sistem panas bumi", "Manifestasi permukaan", "Potensi ± 23 GW", "Kendala pemanfaatan"],
   line="Kenapa baru sepersepuluh yang dipakai?", img=(0, 1, 2)),
 "b03n07": dict(code="B03-07", acc="#2F8A55", dark="#0C2616", t=["ENERGI BARU", "TERBARUKAN"],
   pts=["Baru ≠ terbarukan", "Syarat lokasi surya & angin", "Bioenergi & energi laut", "Masalah intermiten"],
   line="Kenapa PLTB dibangun di Sidrap?", img=(0, 1, 2)),
 "b03n08": dict(code="B03-08", acc="#2E6F8E", dark="#0A2230", t=["BAURAN &", "TRANSISI"],
   pts=["Energi primer vs listrik", "Target EBT 23%", "Rasio elektrifikasi", "Trilema energi"],
   line="Seberapa kecil potongan energi terbarukan?", img=(0, 1, 2)),
 "b03n09": dict(code="B03-09", acc="#1F6F8B", dark="#08222C", t=["TRAGEDI", "MILIK BERSAMA"],
   pts=["Tragedy of the commons", "Kurva logistik & MSY", "WPP, JTB, dan IUU fishing", "Sasi & hak ulayat"],
   line="Kenapa ikan kod Kanada bisa habis?", img=(0, 1, 2)),
 "b03n10": dict(code="B03-10", acc="#2E7A4A", dark="#0B2616", t=["HUTAN &", "AIR"],
   pts=["Deforestasi vs degradasi", "Hutan mengatur tata air", "Gambut & karhutla", "Indeks Falkenmark"],
   line="Kenapa asap gambut sampai Singapura?", img=(0, 1, 2)),
 "b03n11": dict(code="B03-11", acc="#3A7D44", dark="#0F2612", t=["PEMBANGUNAN", "BERKELANJUTAN"],
   pts=["Brundtland & tiga pilar", "SDGs 2030", "Ekonomi sirkular", "Daya dukung lahan"],
   line="Ke mana sampah kita berakhir?", img=(0, 1, 2)),
 "b03n12": dict(code="B03-12", acc="#7A4FA0", dark="#1E1028", t=["HITUNGAN", "SUMBER DAYA"],
   pts=["Umur cadangan R/P", "Daya PLTA ρgQhη", "Rasio elektrifikasi", "Indeks Falkenmark"],
   line="Empat soal hitungan + cara cepat", img=(0, 1, 2)),
 "b04n01": dict(code="B04-01", acc="#2E7D5B", dark="#0B2418", t=["EKOSISTEM", "SEBAGAI SISTEM"],
   pts=["Biotik & abiotik", "Produsen, konsumen, pengurai", "Habitat vs relung", "Efek berantai rantai makanan"],
   line="Kalau ular diburu, padi ikut rugi?", img=(0, 1, 2)),
 "b04n02": dict(code="B04-02", acc="#C56A1C", dark="#2A1406", t=["ALIRAN ENERGI", "ATURAN 10%"],
   pts=["Rantai & jaring makanan", "Tingkat trofik", "Hukum 10% Lindeman", "Piramida ekologi & produktivitas"],
   line="Kenapa harimau selalu sedikit?", img=(0, 1, 2)),
 "b04n03": dict(code="B04-03", acc="#2E6FA0", dark="#0A1E2E", t=["SIKLUS", "BIOGEOKIMIA"],
   pts=["Siklus karbon", "Siklus nitrogen & Rhizobium", "Siklus fosfor (sedimen)", "Siklus sulfur & Kawah Ijen"],
   line="Unsur yang tak pernah lewat udara?", img=(0, 1, 2)),
 "b04n04": dict(code="B04-04", acc="#2E7A6A", dark="#0A2420", t=["BIOMA &", "GARIS WALLACE"],
   pts=["Bioma dunia: suhu & hujan", "Zonasi vertikal", "Paparan Sunda & Sahul", "Selat Lombok & Wallacea"],
   line="Selat 35 km yang memisahkan dua dunia", img=(0, 2, 2), fpos="22% 50%"),
 "b04n05": dict(code="B04-05", acc="#8A5A2B", dark="#24160A", t=["GERSMEHL &", "PELTIER"],
   pts=["Model hara B · L · S", "Hutan hujan, taiga, padang rumput, gurun", "Diagram pelapukan Peltier", "Faktor & profil tanah"],
   line="Hutan paling lebat, tanah paling miskin?", img=(0, 1, 2)),
 "b04n06": dict(code="B04-06", acc="#3E8A4A", dark="#0E2412", t=["SUKSESI &", "BIODIVERSITAS"],
   pts=["Suksesi primer vs sekunder", "Tiga tingkat biodiversitas", "Hotspot, HIPPO & IUCN", "Empat jasa ekosistem"],
   line="Krakatau: dari abu jadi hutan", img=(0, 1, 2)),
 "b04n07": dict(code="B04-07", acc="#1F6F8B", dark="#08202A", t=["PENCEMARAN", "AIR"],
   pts=["Sumber titik & tersebar", "ppm, DO, BOD, COD", "Lima langkah eutrofikasi", "Tiga tipe sungai Amazon"],
   line="Ikan mati, padahal air tak beracun", img=(0, 1, 2)),
 "b04n08": dict(code="B04-08", acc="#4A6A8A", dark="#121C26", t=["PENCEMARAN", "UDARA & ISPU"],
   pts=["PM2,5, SO₂, NOₓ, CO, ozon", "ISPU & parameter kritis", "Inversi suhu di cekungan", "Smog klasik vs fotokimia"],
   line="Kenapa asap bisa terperangkap?", img=(0, 1, 2)),
 "b04n09": dict(code="B04-09", acc="#7A3E8A", dark="#1E0E24", t=["BIOMAGNIFIKASI", "& REMEDIASI"],
   pts=["Bioakumulasi vs biomagnifikasi", "DDT: 0,04 → 25 ppm", "Plume air tanah & limbah B3", "Bio- vs fitoremediasi"],
   line="Racun encer jadi pekat di puncak rantai", img=(0, 1, 2)),
 "b04n10": dict(code="B04-10", acc="#0F7A8A", dark="#06222A", t=["PLASTIK LAUT", "& PESISIR"],
   pts=["Gyre subtropis & transpor Ekman", "Mikroplastik < 5 mm", "Mangrove & karbon biru", "Pemutihan karang"],
   line="6 kg plastik di perut paus Wakatobi", img=(0, 1, 2)),
 "b04n11": dict(code="B04-11", acc="#2E5E9A", dark="#0C1A2C", t=["PERUBAHAN", "GLOBAL"],
   pts=["Kurva Keeling Mauna Loa", "Ozon & Protokol Montreal", "UNFCCC, Kyoto, Paris", "Ramsar, CITES, Basel, AMDAL"],
   line="Kenapa grafik CO₂ bergerigi?", img=(0, 1, 2)),
 "b04n12": dict(code="B04-12", acc="#7A5A1E", dark="#221808", t=["PENDUDUK &", "LINGKUNGAN"],
   pts=["Malthus vs Boserup", "Limits to Growth", "IPAT & kurva Kuznets", "Skenario Global Scenario Group"],
   line="Malthus atau Boserup, siapa benar?", img=(0, 1, 2)),
 "b05n01": dict(code="B05-01", acc="#8A4B22", dark="#24140A", t=["ENDOGEN &", "EKSOGEN"],
   pts=["Tenaga endogen membangun", "Tenaga eksogen mengikis", "Bahan · proses · waktu", "Peta 9 tahap Bab 5"],
   line="Fosil laut di puncak Everest?", img=(0, 1, 2)),
 "b05n02": dict(code="B05-02", acc="#B4472A", dark="#2A0F08", t=["LAPISAN", "BUMI"],
   pts=["Kerak · mantel · inti", "Moho, Gutenberg, Lehmann", "Litosfer vs astenosfer", "Gradien panas bumi"],
   line="Lubang terdalam baru 12 km", img=(0, 1, 2)),
 "b05n03": dict(code="B05-03", acc="#2E5E9A", dark="#0C1A2C", t=["GELOMBANG", "SEISMIK"],
   pts=["Gelombang P, S, permukaan", "Zona bayangan 104°–140°", "Inti luar cair", "Isostasi & pantai naik"],
   line="Gempa membuktikan inti luar cair", img=(0, 1, 2)),
 "b05n04": dict(code="B05-04", acc="#8A4B22", dark="#221808", t=["APUNGAN", "BENUA"],
   pts=["Wegener & Pangea", "Bukti fosil dan batuan", "Pita magnetik simetris", "Laju = jarak ÷ umur"],
   line="Teori yang ditertawakan 30 tahun", img=(0, 1, 2)),
 "b05n05": dict(code="B05-05", acc="#8A4B22", dark="#1A1410", t=["GAYA", "PENGGERAK"],
   pts=["Arus konveksi mantel", "Tarikan lempeng (slab pull)", "Dorongan punggung = gravitasi", "Pasifik 10 vs Eurasia 2 cm/th"],
   line="Apa mesin penggerak lempeng?", img=(0, 1, 2)),
 "b05n06": dict(code="B05-06", acc="#1F4E8C", dark="#0C1A2C", t=["BATAS", "LEMPENG"],
   pts=["Divergen: punggung & rift", "Subduksi samudra–benua", "Busur kepulauan & Himalaya", "Zona Wadati–Benioff"],
   line="Dari palung ke busur gunung api", img=(0, 1, 2)),
 "b05n07": dict(code="B05-07", acc="#B4472A", dark="#1E120C", t=["TITIK", "PANAS"],
   pts=["Sesar transform San Andreas", "Hotspot Hawaii–Kaisar", "Laju = jarak ÷ umur", "Siklus Wilson 6 tahap"],
   line="Rantai pulau yang makin tua", img=(1, 0, 2)),
 "b05n08": dict(code="B05-08", acc="#1F4E8C", dark="#0C1A2C", t=["TEKTONIK", "INDONESIA"],
   pts=["Tiga lempeng besar", "Penunjaman miring & Semangko", "Busur Banda & Timor", "Subduksi ganda Laut Maluku"],
   line="Aceh 2004 vs Palu 2018", img=(0, 1, 2)),
 "b05n09": dict(code="B05-09", acc="#6A4FB0", dark="#160F26", t=["DERET", "BOWEN"],
   pts=["Syarat mineral & silikat", "Skala Mohs 1–10", "Olivin → kuarsa", "Prinsip Goldich (pelapukan)"],
   line="Kenapa pasir pantai = kuarsa?", img=(0, 1, 2)),
 "b05n10": dict(code="B05-10", acc="#2F7A6A", dark="#0C1E1A", t=["SIKLUS", "BATUAN"],
   pts=["Beku · sedimen · metamorf", "Litifikasi & metamorfisme", "Banyak jalan pintas", "Energi endogen + eksogen"],
   line="Batuan tidak abadi", img=(0, 1, 2)),
 "b05n11": dict(code="B05-11", acc="#B4552E", dark="#24120A", t=["BATUAN", "BEKU"],
   pts=["Faneritik vs afanitik", "Gelas & porfiritik", "Felsik → ultramafik", "Batolit · sill · dike"],
   line="Lambat atau cepat membeku?", img=(0, 1, 2)),
 "b05n12": dict(code="B05-12", acc="#A8742A", dark="#21170A", t=["BATUAN", "SEDIMEN"],
   pts=["Klastik · kimiawi · organik", "Ukuran butir & transportasi", "Struktur sedimen", "Cekungan sedimen"],
   line="Batu yang menyimpan cerita", img=(0, 1, 2)),
 "b05n13": dict(code="B05-13", acc="#6A4FB0", dark="#160F26", t=["BATUAN", "METAMORF"],
   pts=["Protolit", "Kontak: marmer, kuarsit", "Regional: sabak → gneis", "Dinamik: milonit"],
   line="Berubah tanpa melebur", img=(0, 1, 2)),
 "b05n14": dict(code="B05-14", acc="#2E5E9A", dark="#0B1626", t=["STRATIGRAFI", "BATUAN"],
   pts=["6 prinsip stratigrafi", "Superposisi · potong-memotong", "3 jenis ketidakselarasan", "Urutan peristiwa penampang"],
   line="Membaca lapisan seperti buku", img=(0, 1, 2)),
 "b05n15": dict(code="B05-15", acc="#2F8A55", dark="#0B1F14", t=["UMUR", "BATUAN"],
   pts=["Umur relatif vs absolut", "Fosil indeks", "Waktu paruh & C-14", "Skala waktu geologi"],
   line="Jam alami di dalam batu", img=(0, 1, 2)),
 "b05n16": dict(code="B05-16", acc="#A0522D", dark="#20130A", t=["PETA", "GEOLOGI"],
   pts=["Simbol jurus & kemiringan", "Strike · dip", "Antiklin & sinklin di peta", "Urutan peristiwa penampang"],
   line="Membaca selembar peta geologi", img=(0, 1, 2)),
 "b05n17": dict(code="B05-17", acc="#C8452B", dark="#240B06", t=["TIPE", "ERUPSI"],
   pts=["Magma asam vs basa", "Efusif vs eksplosif", "Intrusi: batolit, sill, dike", "Hawaii sampai Plinian"],
   line="Kenapa ada yang meledak, ada yang meleleh", img=(0, 1, 2)),
 "b05n18": dict(code="B05-18", acc="#7A4A20", dark="#1E1208", t=["BENTUK", "GUNUNG API"],
   pts=["Strato & perisai", "Kerucut sinder", "Kubah lava", "Kaldera & maar"],
   line="Dari Merapi sampai Danau Toba", img=(0, 1, 2)),
 "b05n19": dict(code="B05-19", acc="#2F8A55", dark="#0B1F14", t=["PASCA", "VULKANIK"],
   pts=["Lava, tefra, gas", "Awan panas & lahar", "Fumarol, solfatara, mofet", "Tipe A, B, C"],
   line="Bahaya, gejala, dan manfaat gunung api", img=(0, 1, 2)),
 "b05n20": dict(code="B05-20", acc="#A0522D", dark="#20130A", t=["LIPATAN", "BATUAN"],
   pts=["Kompresi · tensional · geser", "Lentur vs getas", "Antiklin & sinklin", "Perangkap minyak"],
   line="Lapisan batuan yang dibengkokkan lempeng", img=(0, 1, 2)),
 "b05n21": dict(code="B05-21", acc="#B5472E", dark="#22130C", t=["SESAR", "PATAHAN"],
   pts=["Kekar vs sesar", "Normal · naik · sungkup", "Dekstral & sinistral", "Horst & graben"],
   line="Retakan Bumi dari Lembang sampai Palu", img=(0, 1, 2)),
 "b05n22": dict(code="B05-22", acc="#C8452B", dark="#22100C", t=["GEMPA", "BUMI"],
   pts=["Bingkai elastis", "Hiposentrum & episentrum", "Gelombang P, S, permukaan", "Magnitudo vs intensitas"],
   line="Energi yang terkunci di sesar", img=(0, 1, 2)),
 "b05n23": dict(code="B05-23", acc="#8A5A3B", dark="#1E140C", t=["PELAPUKAN", "BATUAN"],
   pts=["Mekanis: beku-cair, eksfoliasi", "Kimia: hidrolisis, karbonasi", "Biologis: akar & lumut", "Kuarsa paling tahan"],
   line="Mengapa batu Belitung membulat", img=(0, 1, 2)),
 "b05n24": dict(code="B05-24", acc="#B5632E", dark="#20140A", t=["GERAKAN", "MASSA"],
   pts=["Rayapan & solifluksi", "Aliran & longsoran", "Runtuhan & amblesan", "Pengontrol vs pemicu"],
   line="Saat lereng menyerah pada gravitasi", img=(0, 1, 2)),
 "b05n25": dict(code="B05-25", acc="#7A5230", dark="#1C130B", t=["PEMBENTUKAN", "TANAH"],
   pts=["Lima faktor: CLORPT", "Horizon O, A, E, B, C, R", "Eluviasi vs iluviasi", "Andosol sampai gambut"],
   line="Hutan lebat, tanahnya miskin", img=(0, 1, 2)),
 "b05n26": dict(code="B05-26", acc="#2E6E9A", dark="#0C1820", t=["DAS &", "KERJA SUNGAI"],
   pts=["Igir: batas DAS", "Hidrograf & lag time", "Kerapatan aliran (Dd)", "Traksi, saltasi, suspensi"],
   line="Dari Puncak sampai Jakarta", img=(0, 1, 2)),
}
ONLY = sys.argv[1:]
for film, c in CFG.items():
    if ONLY and film not in ONLY: continue
    B = f"{V}/{film}"; dur = json.load(open(f"{B}/film.json"))["duration"]
    for k, i in zip("afu", c["img"]):
        shutil.copy(f"{V}/out/{film}/stills/t{dur + 100 + i + 0.5:.3f}.png", f"{B}/thumb_{k}.png")
    acc, dark = c["acc"], c["dark"]; t1, t2 = c["t"]
    bab = c["code"][2]; babn = {"2": "KEBENCANAAN DAN MANAJEMEN BENCANA", "3": "SUMBER DAYA DAN MANAJEMEN SUMBER DAYA", "4": "LINGKUNGAN DAN PEMBANGUNAN BERKELANJUTAN", "5": "GEOLOGI, GEOMORFOLOGI, DAN PENGGUNAAN LAHAN"}[bab]; babs = {"2": "KEBENCANAAN", "3": "MANAJEMEN SUMBER DAYA", "4": "GEOGRAFI LINGKUNGAN", "5": "GEOLOGI &amp; GEOMORFOLOGI"}[bab]
    big = 104 if max(len(t1), len(t2)) <= 8 else (88 if max(len(t1), len(t2)) <= 10 else 76)
    pts = "".join(f"<li><b></b>{p}</li>" for p in c["pts"])
    html = f"""<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{{font-family:SG;src:url(fonts/space-grotesk-latin-700-normal.woff2);font-weight:700}}
@font-face{{font-family:SG;src:url(fonts/space-grotesk-latin-500-normal.woff2);font-weight:500}}
@font-face{{font-family:JB;src:url(fonts/jetbrains-mono-latin-700-normal.woff2);font-weight:700}}
*{{margin:0;padding:0;box-sizing:border-box}}body{{background:#fff}}
.t{{width:1280px;height:720px;position:relative;overflow:hidden;font-family:SG;color:#fff;background:{dark}}}
.wm{{position:absolute;display:flex;align-items:center;gap:10px;z-index:3;background:#fff;border-radius:40px;padding:8px 18px 8px 10px;box-shadow:0 6px 24px #0003}}
.wm svg{{width:40px;height:40px}}.wm span{{font-family:JB;font-weight:700;font-size:20px;letter-spacing:1px;color:#1C2A30}}
.kick{{font-family:JB;font-weight:700;font-size:20px;letter-spacing:3px}}
ul{{list-style:none}}li{{display:flex;align-items:center;gap:14px;font-weight:700}}li b{{width:14px;height:14px;border-radius:3px;background:{acc};flex:none}}
/* A: solid panel left, image right */
#a .img{{position:absolute;left:520px;top:0;right:0;bottom:0}}#a .img img{{width:100%;height:100%;object-fit:cover;filter:saturate(1.1) contrast(1.06)}}
#a .img:before{{content:'';position:absolute;inset:0;background:linear-gradient(90deg,{dark} 0%,{dark}00 22%);z-index:1}}
#a .p{{position:absolute;left:0;top:0;bottom:0;width:600px;padding:56px 0 0 56px;z-index:2}}
#a .kick{{color:{acc}}}#a h1{{font-weight:700;font-size:{big}px;line-height:.95;letter-spacing:-3px;margin:18px 0 30px}}#a h1 span{{color:{acc}}}
#a li{{font-size:30px;margin-bottom:16px}}
#a .wm{{right:36px;top:32px}}#a .code{{position:absolute;left:56px;bottom:40px;font-family:JB;font-weight:700;font-size:22px;color:#ffffffb0}}
/* B: light page, image right, title + points */
#b{{background:#F3F1EC;color:#1C2A30}}#b .img{{position:absolute;right:40px;top:40px;width:600px;height:640px;border-radius:22px;overflow:hidden;box-shadow:0 18px 50px #0003}}#b .img img{{width:100%;height:100%;object-fit:cover;object-position:{c.get('fpos', '50% 50%')}}}
#b .r{{position:absolute;left:60px;top:64px;width:560px}}#b .kick{{color:{acc}}}#b h1{{font-weight:700;font-size:{int(big*0.72)}px;line-height:1;letter-spacing:-2px;margin:18px 0 30px}}
#b li{{font-size:28px;margin-bottom:14px;color:#1C2A30}}#b .meta{{position:absolute;left:60px;bottom:52px;font-family:JB;font-weight:700;font-size:20px;color:#5E6B70}}
/* C: full image, title band bottom */
#c .img{{position:absolute;inset:0}}#c .img img{{width:100%;height:100%;object-fit:cover;filter:saturate(1.1) contrast(1.06)}}
#c .band{{position:absolute;left:0;right:0;bottom:0;padding:30px 56px 38px;background:linear-gradient(0deg,{dark}f2 0%,{dark}e0 70%,{dark}00 100%);z-index:2}}
#c h1{{font-weight:700;font-size:{int(big*0.95)}px;line-height:1;letter-spacing:-3px}}#c h1 span{{color:{acc}}}#c p{{font-weight:700;font-size:34px;margin-top:14px;color:#fff}}
#c .wm{{right:36px;top:32px}}#c .tag{{position:absolute;left:56px;top:40px;font-family:JB;font-weight:700;font-size:20px;letter-spacing:3px;background:{acc};color:#fff;padding:9px 16px;border-radius:6px;z-index:3}}
</style></head><body>
<div class="t" id="a"><div class="img"><img src="thumb_a.png"></div><div class="p"><div class="kick">OSN GEOGRAFI 2027 · BAB {bab}</div><h1>{t1}<br><span>{t2}</span></h1><ul>{pts}</ul></div><div class="code">{c['code']} · {babs}</div><div class="wm">{SVG}<span>OSNGEO.id</span></div></div>
<div class="t" id="b"><div class="img"><img src="thumb_f.png"></div><div class="r"><div class="kick">BAB {bab} · {babn}</div><h1>{t1}<br>{t2}</h1><ul>{pts}</ul></div><div class="meta">{c['code']} · OSN GEOGRAFI 2027 · OSNGEO.id</div></div>
<div class="t" id="c"><div class="img"><img src="thumb_u.png"></div><div class="tag">OSN GEOGRAFI 2027</div><div class="band"><h1>{t1} <span>{t2}</span></h1><p>{c['line']}</p></div><div class="wm">{SVG}<span>OSNGEO.id</span></div></div>
</body></html>"""
    open(f"{B}/thumbs.html", "w").write(html)
print("ok")
