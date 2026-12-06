import type { Question } from '../shared'
import type { Layer, MapTag, ViewKey } from './longsor-map'
import type { TermKey } from './glossary'

export type Step = {
  title: string; text: string; tags: (MapTag & { term: TermKey })[]
  view: ViewKey; layer: Layer
  showUse?: boolean
  wet?: number; quake?: number; opened?: number   // defaults applied when the step opens
  pick?: [number, number]                          // lon, lat of the inspected point
}
export type Lesson = {
  key: string; title: string; short: string
  diagrams: ('kemiringan' | 'gaya' | 'jenis' | 'tanda' | 'mitigasi' | 'kejadian')[]; terms: TermKey[]; steps: Step[]; quiz: Question[]
}

// Cijedil area (Cugenang), on the steep valley side above the Cianjur–Puncak road.
export const CIJEDIL: [number, number] = [107.085, -6.795]

export const lessons: Lesson[] = [
  {
    key: 'lereng', title: 'Lereng dan Kemiringan', short: 'Derajat, persen, kelas', diagrams: ['kemiringan'],
    terms: ['lereng', 'derajatpersen', 'kontur', 'kelaslereng', 'kawasanlindung', 'dem', 'bayangan', 'gedepangrango', 'puncak'],
    steps: [
      { title: 'Medan nyata Puncak–Cianjur', view: 'semua', layer: 'relief', tags: [
        { term: 'gedepangrango', label: 'Gunung api Gede–Pangrango', lon: 106.915, lat: -6.81, tone: 'volc' },
        { term: 'puncak', label: 'Kawasan Puncak', lon: 106.985, lat: -6.665, tone: 'info' },
        { term: 'dem', label: 'Peta dari data ketinggian', lon: 107.13, lat: -6.65, tone: 'info' },
        { term: 'bayangan', label: 'Bayangan relief', lon: 106.94, lat: -6.9, tone: 'info' },
      ], text: 'Peta ini dibuat dari [[dem|data ketinggian]] radar SRTM dengan kotak ±66 m. Di barat daya menjulang [[gedepangrango|Gede–Pangrango]] (hampir 3.000 m); di utaranya [[puncak|kawasan Puncak]] dan Cipanas; di timur dataran Cianjur yang jauh lebih rendah. [[bayangan|Bayangan relief]] membuat lembah dan punggung bukit tampak timbul. Lembah-lembah memancar dari puncak gunung seperti jari-jari roda.' },
      { title: 'Peta kelas lereng', view: 'semua', layer: 'lereng', tags: [
        { term: 'kelaslereng', label: 'Sangat curam: dinding lembah', lon: 106.93, lat: -6.715, tone: 'kon' },
        { term: 'kelaslereng', label: 'Datar: dataran Cianjur', lon: 107.15, lat: -6.87, tone: 'info' },
        { term: 'lereng', label: 'Kemiringan dihitung tiap kotak', lon: 107.1, lat: -6.68, tone: 'info' },
      ], text: 'Sekarang setiap kotak diwarnai menurut [[kelaslereng|kelas kemiringan lereng]]: hijau muda datar, kuning agak curam, oranye curam, merah sangat curam. [[lereng|Kemiringan]] dihitung dari beda tinggi tiap kotak dengan tetangganya. Lereng paling curam bukan di puncak, melainkan di dinding lembah-lembah sungai yang dalam di lereng gunung.' },
      { title: 'Derajat atau persen?', view: 'gede', layer: 'lereng', pick: CIJEDIL, tags: [
        { term: 'derajatpersen', label: '45° = 100%', lon: 106.94, lat: -6.70, tone: 'info' },
      ], text: 'Kemiringan bisa ditulis dalam [[derajatpersen|derajat atau persen]]. Persen = beda tinggi ÷ jarak mendatar × 100, sehingga 45° sama dengan 100%. Geser sudut pada diagram di bawah dan lihat kelasnya berubah. Lalu klik sembarang titik di peta: kotak keterangan menampilkan ketinggian, kemiringan dalam derajat dan persen, serta kelasnya. Di lapangan, kemiringan juga bisa dihitung dari [[kontur|garis kontur]].' },
      { title: 'Lereng yang harus dilindungi', view: 'puncak', layer: 'lereng', tags: [
        { term: 'kawasanlindung', label: 'Lereng ≥ 40%: kawasan lindung', lon: 106.955, lat: -6.715, tone: 'kon' },
        { term: 'puncak', label: 'Kebun teh, vila, jalan', lon: 107.0, lat: -6.672, tone: 'info' },
      ], text: 'Menurut Keppres 32/1990, lahan dengan lereng 40% atau lebih termasuk kriteria [[kawasanlindung|kawasan lindung]]: tanahnya harus tetap tertutup hutan agar tidak longsor dan tererosi. Di peta, itu berarti semua kotak oranye tua dan merah. Di [[puncak|kawasan Puncak]], kebun teh, vila, dan jalan banyak berada di lereng seperti ini.' },
    ],
    quiz: [
      { q: 'Sebuah lereng naik 25 m untuk jarak mendatar 100 m. Berapa kemiringannya?', options: ['2,5%', '25%', '45%', '250%'], answer: 1, why: 'Kemiringan (%) = beda tinggi ÷ jarak mendatar × 100 = 25 ÷ 100 × 100 = 25%. Menurut SK Mentan 837/1980, 25% adalah batas antara agak curam dan curam.' },
      { q: 'Lereng 45° sama dengan…', options: ['45%', '50%', '100%', '90%'], answer: 2, why: 'tan 45° = 1, jadi kemiringannya 100%: naik 1 m untuk setiap 1 m mendatar.' },
      { q: 'Pada peta kontur, lereng yang curam ditunjukkan oleh…', options: ['Garis kontur yang renggang', 'Garis kontur yang rapat', 'Garis kontur yang melingkar', 'Angka kontur yang besar'], answer: 1, why: 'Kontur rapat berarti beda tinggi besar dalam jarak mendatar pendek, artinya lereng curam.' },
      { q: 'Menurut SK Menteri Pertanian No. 837/1980, lereng 30% termasuk kelas…', options: ['Landai', 'Agak curam', 'Curam', 'Sangat curam'], answer: 2, why: 'Kelasnya: 0–8% datar, 8–15% landai, 15–25% agak curam, 25–45% curam, >45% sangat curam. 30% berada di kelas curam.' },
      { q: 'Menurut Keppres 32/1990, lereng berapa yang menjadi kriteria kawasan hutan lindung?', options: ['8% atau lebih', '15% atau lebih', '25% atau lebih', '40% atau lebih'], answer: 3, why: 'Lahan dengan kemiringan 40% atau lebih termasuk kriteria kawasan hutan lindung, bersama ketinggian ≥ 2.000 m dan skor lereng-tanah-hujan ≥ 175.' },
    ],
  },
  {
    key: 'runtuh', title: 'Mengapa Lereng Runtuh', short: 'Gaya dan faktor keamanan', diagrams: ['gaya', 'jenis'],
    terms: ['longsor', 'gayapenggerak', 'gayapenahan', 'faktorkeamanan', 'kohesi', 'sudutgeser', 'airpori', 'bidanggelincir', 'lerengtakhingga', 'tanahvulkanik', 'jenisgerakan', 'aliranbahan'],
    steps: [
      { title: 'Tarik-menarik di lereng', view: 'semua', layer: 'fs', wet: 0, quake: 0, opened: 0, pick: CIJEDIL, tags: [
        { term: 'faktorkeamanan', label: 'Kemarau: hampir semua aman', lon: 107.13, lat: -6.67, tone: 'info' },
      ], text: '[[longsor|Longsor]] terjadi saat [[gayapenggerak|gaya penggerak]] (bagian berat tanah yang menarik ke bawah lereng) lebih besar dari [[gayapenahan|gaya penahan]] (daya rekat dan gesekan tanah). Perbandingan keduanya disebut [[faktorkeamanan|faktor keamanan (FK)]]. Pada musim kemarau, hampir seluruh peta tidak berwarna: FK di atas 1,5. Coba ubah sudut pada diagram gaya di bawah.' },
      { title: 'Kekuatan tanah', view: 'gede', layer: 'fs', wet: 1, quake: 0, opened: 0, tags: [
        { term: 'faktorkeamanan', label: 'Oranye: kritis (FK 1–1,5)', lon: 106.93, lat: -6.715, tone: 'kon' },
        { term: 'tanahvulkanik', label: 'Tanah vulkanik tebal', lon: 107.02, lat: -6.82, tone: 'volc' },
      ], text: 'Kekuatan tanah berasal dari [[kohesi|kohesi]] (daya rekat) dan [[sudutgeser|gesekan antarbutir]]. Lereng di sini tersusun dari [[tanahvulkanik|tanah pelapukan vulkanik]] yang tebal dan gembur. Dengan hujan biasa, dinding lembah yang paling curam mulai berwarna oranye: masih berdiri, tetapi kritis.' },
      { title: 'Air di dalam lereng', view: 'gede', layer: 'fs', wet: 3, quake: 0, opened: 0, tags: [
        { term: 'airpori', label: 'Lembah cepat jenuh', lon: 106.93, lat: -6.715, tone: 'kon' },
        { term: 'lerengtakhingga', label: 'Model lereng tak hingga', lon: 107.05, lat: -6.83, tone: 'info' },
      ], text: 'Setelah hujan lebat berhari-hari, air mengisi pori tanah di atas [[bidanggelincir|bidang gelincir]]. [[airpori|Tekanan air pori]] mendorong butir saling menjauh sehingga gesekan melemah, dan banyak lereng memerah (FK < 1). Cekungan dan lembah memerah lebih dulu karena air dari lereng di atasnya berkumpul di sana. Peta ini dihitung dengan [[lerengtakhingga|model lereng tak hingga]].' },
      { title: 'Enam jenis gerakan tanah', view: 'gede', layer: 'fs', wet: 3, quake: 0, opened: 0, tags: [
        { term: 'aliranbahan', label: 'Cokelat: jalur luncuran', lon: 107.03, lat: -6.70, tone: 'kon' },
        { term: 'jenisgerakan', label: 'Enam jenis gerakan', lon: 106.94, lat: -6.83, tone: 'info' },
      ], text: 'Tidak semua longsor sama. Badan Geologi membagi [[jenisgerakan|gerakan tanah]] menjadi enam jenis: longsoran translasi, longsoran rotasi, pergerakan blok, runtuhan batu, rayapan tanah, dan aliran bahan rombakan. Warna cokelat di peta menunjukkan jalur yang dilalui bahan longsor menuruni lembah: bila bercampur air, ia bisa menjadi [[aliranbahan|aliran bahan rombakan]] yang menjangkau permukiman jauh di bawah.' },
    ],
    quiz: [
      { q: 'Faktor keamanan (FK) lereng adalah perbandingan…', options: ['Gaya penggerak ÷ gaya penahan', 'Gaya penahan ÷ gaya penggerak', 'Tinggi lereng ÷ panjang lereng', 'Curah hujan ÷ luas lereng'], answer: 1, why: 'FK = gaya penahan ÷ gaya penggerak. Bila FK < 1, gaya penggerak lebih besar dan lereng runtuh.' },
      { q: 'Mengapa lereng lebih mudah longsor setelah hujan lebat berhari-hari?', options: ['Air membuat tanah lebih ringan', 'Tekanan air pori naik sehingga gesekan antarbutir berkurang', 'Hujan menurunkan kemiringan lereng', 'Air menambah kohesi tanah'], answer: 1, why: 'Air yang mengisi pori mendorong butir-butir saling menjauh. Tegangan antarbutir turun sehingga gaya gesek (bagian dari gaya penahan) berkurang; berat tanah juga bertambah.' },
      { q: 'Jenis gerakan tanah yang sangat lambat dan ditandai pohon serta tiang listrik yang miring adalah…', options: ['Runtuhan batu', 'Aliran bahan rombakan', 'Rayapan tanah', 'Longsoran rotasi'], answer: 2, why: 'Rayapan tanah bergerak beberapa milimeter sampai sentimeter per tahun. Tanpa terasa, benda tegak di atasnya perlahan miring.' },
      { q: 'Longsoran yang bidang gelincirnya cekung sehingga blok tanah berputar disebut…', options: ['Longsoran translasi', 'Longsoran rotasi', 'Pergerakan blok', 'Runtuhan batu'], answer: 1, why: 'Pada longsoran rotasi, bidang gelincir melengkung seperti sendok; bagian atas membentuk gawir melengkung dan kakinya menggembung.' },
      { q: 'Mengapa dalam model, lembah dan cekungan memerah lebih dulu saat hujan?', options: ['Karena lembah selalu lebih curam', 'Karena air dari lereng di atasnya berkumpul sehingga tanah lebih cepat jenuh', 'Karena di lembah tidak ada tanah', 'Karena lembah lebih tinggi'], answer: 1, why: 'Lembah dan cekungan menerima air dari daerah tangkapan di atasnya. Muka air di dalam tanah naik lebih tinggi sehingga tekanan air pori lebih besar.' },
    ],
  },
  {
    key: 'pemicu', title: 'Pemicu: Hujan, Gempa, Manusia', short: 'Apa yang menjatuhkan lereng', diagrams: ['gaya'],
    terms: ['pemicu', 'hujan', 'jenuh', 'gempa', 'gempacianjur', 'akar', 'alihfungsi', 'potonglereng', 'jarakluncur'],
    steps: [
      { title: 'Hujan: dari biasa sampai ekstrem', view: 'gede', layer: 'fs', wet: 4, quake: 0, opened: 0, tags: [
        { term: 'hujan', label: 'Hujan ekstrem', lon: 107.05, lat: -6.69, tone: 'kon' },
        { term: 'jenuh', label: 'Tanah jenuh', lon: 106.93, lat: -6.83, tone: 'info' },
      ], text: 'Lereng yang kritis butuh [[pemicu|pemicu]] untuk runtuh. Yang paling sering di Indonesia adalah [[hujan|hujan]]. Coba pilih "Kebasahan tanah" dari Kemarau sampai Hujan ekstrem dan amati luas daerah merah. Hujan lebat berhari-hari membuat tanah [[jenuh|jenuh]]; banyak longsor terjadi justru beberapa jam setelah hujan reda.' },
      { title: 'Gempa Cianjur 2022', view: 'cugenang', layer: 'fs', wet: 1, quake: 0.2, opened: 0, pick: CIJEDIL, tags: [
        { term: 'gempacianjur', label: 'Pusat gempa M5,6 (2022)', lon: 107.05, lat: -6.853, tone: 'quake' },
        { term: 'gempacianjur', label: 'Wilayah Cugenang', lon: 107.06, lat: -6.775, tone: 'quake' },
        { term: 'gempa', label: 'Guncangan menambah dorongan', lon: 107.15, lat: -6.74, tone: 'info' },
      ], text: 'Pada 21 November 2022, [[gempacianjur|gempa M5,6]] dangkal mengguncang Cianjur. Banyak lereng di kaki Gede–Pangrango runtuh, termasuk longsoran besar di Cijedil, Cugenang, yang menimbun rumah dan jalan raya. [[gempa|Guncangan]] memberi dorongan mendatar sebesar k × berat tanah. Geser "Guncangan gempa" ke 0 lalu naikkan lagi: walau hujan biasa saja, lereng curam langsung memerah.' },
      { title: 'Akar yang hilang', view: 'puncak', layer: 'fs', showUse: true, wet: 3, quake: 0, opened: 1, tags: [
        { term: 'alihfungsi', label: 'Hutan & kebun dibuka', lon: 107.04, lat: -6.665, tone: 'kon' },
        { term: 'akar', label: 'Akar menjangkar tanah', lon: 106.95, lat: -6.76, tone: 'info' },
      ], text: '[[akar|Akar]] pohon menambah kekuatan tanah. Dalam skenario ini semua hutan dan kebun di lereng > 15% di bawah 1.800 m sudah [[alihfungsi|dibuka]] menjadi ladang dan bangunan. Geser "Lereng hutan/kebun yang dibuka" kembali ke 0% dan bandingkan angka luas lereng runtuh. Pohon juga menyerap air tanah sehingga lereng tidak cepat jenuh, meski efek itu tidak dihitung di model ini.' },
      { title: 'Memotong kaki lereng', view: 'cugenang', layer: 'fs', wet: 3, quake: 0.1, opened: 0.5, tags: [
        { term: 'potonglereng', label: 'Tebing jalan & bangunan', lon: 107.1, lat: -6.765, tone: 'kon' },
        { term: 'jarakluncur', label: 'Bahan longsor sampai lembah', lon: 107.13, lat: -6.83, tone: 'info' },
      ], text: 'Manusia juga memicu longsor dengan [[potonglereng|memotong kaki lereng]] untuk jalan dan rumah, membuang air ke lereng, dan menambah beban bangunan. Perhatikan pula warna cokelat: bahan longsor meluncur mengikuti lembah sampai tanah melandai. [[jarakluncur|Jarak luncur]] ini membuat rumah di kaki lereng ikut terancam, walau tanah di bawah rumahnya sendiri datar.' },
    ],
    quiz: [
      { q: 'Pemicu longsor yang paling sering terjadi di Indonesia adalah…', options: ['Letusan gunung api', 'Hujan lebat', 'Angin kencang', 'Pasang air laut'], answer: 1, why: 'Sebagian besar longsor di Indonesia terjadi pada musim hujan. Hujan menaikkan tekanan air pori dan menambah berat tanah.' },
      { q: 'Gempa Cianjur 21 November 2022 memicu longsoran besar yang menimbun jalan dan rumah di…', options: ['Cijedil, Cugenang', 'Jemblung, Banjarnegara', 'Banaran, Ponorogo', 'Cimanggung, Sumedang'], answer: 0, why: 'Longsoran di Cijedil, Kecamatan Cugenang, menimbun rumah dan jalan raya Cianjur–Puncak. Tiga lokasi lainnya adalah longsor yang dipicu hujan.' },
      { q: 'Dalam perhitungan kestabilan lereng, guncangan gempa diperhitungkan sebagai…', options: ['Pengurangan berat tanah', 'Dorongan mendatar tambahan sebesar k × berat tanah', 'Penambahan kohesi', 'Penurunan kemiringan'], answer: 1, why: 'Cara pseudo-statis memodelkan gempa sebagai gaya mendatar k × W yang menambah gaya penggerak dan mengurangi tekanan normal.' },
      { q: 'Mengapa penebangan hutan di lereng membuat longsor lebih mudah terjadi?', options: ['Karena lereng menjadi lebih landai', 'Karena akar yang menjangkar tanah hilang dan tanah lebih cepat jenuh', 'Karena tanah menjadi lebih berat oleh kayu', 'Karena hujan berkurang'], answer: 1, why: 'Akar menambah kohesi tanah dan pohon menyerap air. Tanpa keduanya, kekuatan tanah turun dan muka air tanah lebih cepat naik.' },
      { q: 'Rumah di kaki lereng yang datar tetap bisa tertimbun longsor karena…', options: ['Tanah datar selalu longsor', 'Bahan longsor dari lereng atas meluncur dan berhenti di tempat landai', 'Air tanah naik', 'Rumah menambah beban lereng'], answer: 1, why: 'Bahan longsor bergerak menuruni lereng dan lembah lalu berhenti saat tanah melandai. Kaki lereng dan mulut lembah termasuk zona bahaya.' },
    ],
  },
  {
    key: 'mitigasi', title: 'Tanda-tanda dan Mitigasi', short: 'Mengenali dan mencegah', diagrams: ['tanda', 'mitigasi', 'kejadian'],
    terms: ['tanda', 'retakan', 'mataair', 'pohonmiring', 'terasering', 'drainase', 'dinding', 'vetiver', 'relokasi', 'peringatandini', 'zona', 'pvmbg', 'banjarnegara', 'ponorogo', 'sumedang'],
    steps: [
      { title: 'Lereng memberi tanda', view: 'gede', layer: 'fs', wet: 3, quake: 0, opened: 0, tags: [
        { term: 'tanda', label: 'Kenali tanda-tandanya', lon: 107.04, lat: -6.70, tone: 'kon' },
      ], text: 'Longsor jarang terjadi tanpa [[tanda|tanda]]. Yang paling penting: [[retakan|retakan]] baru di atas lereng yang terus melebar, [[mataair|mata air baru]] atau air yang mendadak keruh, [[pohonmiring|pohon dan tiang miring]], serta dinding rumah yang retak. Bila muncul saat hujan lebat, segera lapor dan mengungsi.' },
      { title: 'Menguatkan lereng', view: 'puncak', layer: 'fs', showUse: true, wet: 3, quake: 0, opened: 0.6, tags: [
        { term: 'vetiver', label: 'Tanam kembali: akar wangi', lon: 107.04, lat: -6.665, tone: 'info' },
        { term: 'drainase', label: 'Buang air dari lereng', lon: 106.95, lat: -6.76, tone: 'info' },
      ], text: 'Mitigasi vegetatif: hutankan kembali lereng curam dan tanam rumput berakar dalam seperti [[vetiver|akar wangi]]. Mitigasi teknik: [[drainase|drainase lereng]], [[terasering|terasering]] dengan saluran pembuang, dan [[dinding|dinding penahan atau bronjong]]. Geser "Lereng hutan/kebun yang dibuka" dari 60% ke 0% untuk melihat manfaat menghutankan kembali.' },
      { title: 'Tata ruang dan peringatan dini', view: 'semua', layer: 'fs', wet: 3, quake: 0.05, opened: 0.3, tags: [
        { term: 'zona', label: 'Zona kerentanan', lon: 106.93, lat: -6.70, tone: 'kon' },
        { term: 'relokasi', label: 'Jauhi jalur luncuran', lon: 107.14, lat: -6.80, tone: 'info' },
        { term: 'peringatandini', label: 'Peringatan dini', lon: 107.13, lat: -6.66, tone: 'info' },
      ], text: 'Cara paling ampuh adalah tidak tinggal di tempat berbahaya. Badan Geologi ([[pvmbg|PVMBG]]) menerbitkan peta [[zona|zona kerentanan gerakan tanah]] untuk tata ruang; di zona tinggi dan jalur luncuran, [[relokasi|relokasi]] bisa menjadi pilihan. Di tempat yang tetap dihuni, [[peringatandini|peringatan dini]] berupa pengukur hujan, alat ukur retakan, sirene, dan latihan evakuasi menyelamatkan nyawa.' },
      { title: 'Belajar dari kejadian', view: 'semua', layer: 'fs', wet: 3, quake: 0, opened: 0, tags: [
        { term: 'gempacianjur', label: 'Cianjur 2022', lon: 107.06, lat: -6.775, tone: 'quake' },
      ], text: 'Setiap bencana meninggalkan pelajaran. [[banjarnegara|Jemblung, Banjarnegara (2014)]]: hujan berhari-hari di lereng tanah vulkanik. [[ponorogo|Banaran, Ponorogo (2017)]]: retakan sudah terlihat berminggu-minggu sebelumnya. [[sumedang|Cimanggung, Sumedang (2021)]]: perumahan di kaki lereng yang dipotong. [[gempacianjur|Cianjur (2022)]]: gempa dangkal di lereng gunung api. Ringkasannya ada di bawah.' },
    ],
    quiz: [
      { q: 'Tanda awal longsor yang paling berbahaya bila terlihat terus melebar adalah…', options: ['Daun pohon menguning', 'Retakan tanah di bagian atas lereng', 'Burung bermigrasi', 'Sungai surut'], answer: 1, why: 'Retakan di bagian atas lereng menandakan massa tanah di bawahnya mulai bergeser. Bila melebar dari hari ke hari, segera mengungsi.' },
      { q: 'Tujuan utama drainase lereng adalah…', options: ['Menambah air untuk tanaman', 'Menurunkan muka air dan tekanan air pori di dalam lereng', 'Membuat lereng lebih curam', 'Menambah berat tanah'], answer: 1, why: 'Drainase membuang air dari dalam lereng sehingga tekanan air pori turun dan gesekan antarbutir kembali kuat.' },
      { q: 'Akar wangi (vetiver) dipakai untuk menstabilkan lereng karena…', options: ['Batangnya tinggi seperti pohon', 'Akarnya rapat, kuat, dan tumbuh lurus ke bawah 2–3 m', 'Tanaman ini menambah berat lereng', 'Daunnya menahan hujan sepenuhnya'], answer: 1, why: 'Akar vetiver yang dalam dan rapat mengikat tanah lapisan atas seperti jangkar. Ini contoh mitigasi vegetatif.' },
      { q: 'Lembaga yang menerbitkan peta zona kerentanan gerakan tanah di Indonesia adalah…', options: ['BMKG', 'Badan Geologi (PVMBG), Kementerian ESDM', 'BPS', 'LAPAN'], answer: 1, why: 'PVMBG di bawah Badan Geologi, Kementerian ESDM, memetakan zona kerentanan gerakan tanah dan memeriksa lokasi longsor.' },
      { q: 'Pelajaran utama dari longsor Cimanggung, Sumedang (2021) adalah…', options: ['Gempa adalah pemicu utama longsor', 'Perumahan sebaiknya tidak dibangun di kaki lereng curam yang dipotong', 'Longsor hanya terjadi di hutan', 'Rayapan tanah selalu berbahaya'], answer: 1, why: 'Perumahan di Cimanggung berada di kaki lereng curam yang sudah dipotong. Tata ruang yang menghindari zona bahaya adalah mitigasi terpenting.' },
    ],
  },
]
