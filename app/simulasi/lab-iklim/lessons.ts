import { itczLat, type ClimateState } from './climate-model'
import type { Layers, MapTag, ViewKey } from './climate-map'
import type { TermKey } from './glossary'

// Text uses [[term|label]] for clickable glossary terms.
export type Step = { title: string; text: string; set?: Partial<ClimateState>; layers?: Partial<Layers>; play?: boolean }
export type Question = { q: string; options: string[]; answer: number; why: string }
export type Lesson = {
  key: string; title: string; short: string; view: ViewKey
  controls: { enso?: boolean; iod?: boolean }
  toggles: (keyof Layers)[]
  layers: Layers
  terms: TermKey[]
  diagram?: 'cells' | 'walker'
  impacts?: boolean
  steps: Step[]
  quiz: Question[]
  tags: (s: ClimateState) => MapTag[]
}

const base: Layers = { cells: false, pressure: false, sst: true, anomaly: false, wind: true, itcz: true, impacts: false }

export const lessons: Lesson[] = [
  {
    key: 'global', title: 'Sirkulasi Global', short: 'Hadley, Ferrel, Polar, pasat & angin barat', view: 'global',
    controls: {}, toggles: ['cells', 'wind', 'pressure', 'itcz'],
    layers: { ...base, cells: true, pressure: true, sst: false },
    terms: ['sirkulasi', 'itcz', 'hadley', 'ferrel', 'polar', 'pasat', 'westerlies', 'timuran', 'subtropis', 'subpolar', 'coriolis'],
    diagram: 'cells',
    steps: [
      { title: 'Matahari memanaskan bumi tidak merata', set: { month: 3 }, layers: { cells: true, wind: false, pressure: false, itcz: false },
        text: 'Khatulistiwa menerima panas matahari paling banyak, kutub paling sedikit. Udara terus bergerak untuk meratakan panas ini, dan gerakan raksasa itu disebut [[sirkulasi|sirkulasi global atmosfer]]. Lihat tiga warna pita di peta: tiap belahan bumi punya 3 "sel" udara.' },
      { title: 'Udara panas naik di khatulistiwa', set: { month: 3 }, layers: { itcz: true, pressure: false, wind: false },
        text: 'Di khatulistiwa udara panas naik, sehingga tekanannya rendah (R). Udara yang naik mendingin dan membentuk awan serta hujan. Sabuk ini disebut [[itcz|ITCZ]], yaitu garis merah di peta.' },
      { title: 'Turun di 30°: lahirnya gurun', layers: { pressure: true, wind: false },
        text: 'Di ketinggian, udara bergerak ke arah kutub, mendingin, lalu turun di sekitar lintang 30°. Udara yang turun itu kering, sehingga terbentuk [[subtropis|tekanan tinggi subtropis]] (T). Perhatikan: Sahara, Arab, dan gurun Australia semuanya berada di dekat garis biru 30°.' },
      { title: 'Kembali sebagai angin pasat = Sel Hadley', layers: { wind: true },
        text: 'Di permukaan, udara kembali dari 30° ke khatulistiwa sebagai [[pasat|angin pasat]]. Lingkaran naik → ke kutub → turun → kembali ini disebut [[hadley|Sel Hadley]]. Lihat diagram di kiri peta: garis putus-putus merah bergerak melingkar.' },
      { title: 'Kenapa anginnya miring?',
        text: 'Bumi berputar, sehingga angin dibelokkan oleh [[coriolis|gaya Coriolis]]: ke kanan di belahan bumi utara, ke kiri di belahan bumi selatan. Karena itu pasat datang dari timur laut dan tenggara, bukan lurus dari utara–selatan. Arahkan kursor ke peta untuk melihat arah angin di setiap titik.' },
      { title: 'Dua sel lagi menuju kutub',
        text: 'Di lintang 30°–60° ada [[ferrel|Sel Ferrel]], dengan [[westerlies|angin barat]] di permukaan. Di lintang 60°–90° ada [[polar|Sel Polar]], dengan [[timuran|angin timuran kutub]]. Keduanya bertemu di [[subpolar|tekanan rendah subpolar]] (60°), tempat cuaca sering buruk.' },
      { title: 'Semua ikut bergeser mengikuti matahari', set: { month: 7 }, play: true,
        text: 'Sepanjang tahun matahari berpindah ke utara dan ke selatan, sehingga [[itcz|ITCZ]] dan sel-selnya ikut bergeser. Bulan sedang diputar otomatis: perhatikan garis ITCZ, terutama di atas Asia–Australia. Pergeseran ini, ditambah perbedaan panas darat dan laut, memunculkan [[monsun|monsun]] (Bab 2).' },
    ],
    quiz: [
      { q: 'Di lintang sekitar 30°, udara turun. Akibatnya…', options: ['Banyak hujan', 'Kering dan banyak gurun', 'Banyak salju'], answer: 1,
        why: 'Udara yang turun memanas dan mengering, sehingga awan sulit terbentuk. Itulah mengapa Sahara dan gurun Australia berada di sekitar 30°.' },
      { q: 'Angin pasat di belahan bumi selatan bertiup dari arah…', options: ['Timur laut', 'Tenggara', 'Barat laut'], answer: 1,
        why: 'Pasat bergerak dari 30° LS menuju khatulistiwa (ke utara), lalu dibelokkan ke kiri oleh Coriolis sehingga datang dari tenggara.' },
      { q: 'Sel yang berada di lintang 30°–60° adalah…', options: ['Sel Hadley', 'Sel Ferrel', 'Sel Polar'], answer: 1,
        why: 'Sel Ferrel berada di lintang tengah, dengan angin barat di permukaan.' },
    ],
    tags: s => {
      return [
        { term: 'itcz', label: 'ITCZ · R', lon: 335, lat: itczLat(335, s.month) + 4, tone: 'low' },
        { term: 'subtropis', label: 'Tinggi subtropis · T', lon: 335, lat: 30, tone: 'high' },
        { term: 'subtropis', label: 'Tinggi subtropis · T', lon: 335, lat: -30, tone: 'high' },
        { term: 'subpolar', label: 'Rendah subpolar · R', lon: 335, lat: 60, tone: 'low' },
        { term: 'subpolar', label: 'Rendah subpolar · R', lon: 335, lat: -60, tone: 'low' },
        { term: 'pasat', label: '← Pasat timur laut', lon: 205, lat: 16, tone: 'wind' },
        { term: 'pasat', label: '← Pasat tenggara', lon: 205, lat: -15, tone: 'wind' },
        { term: 'westerlies', label: 'Angin barat →', lon: 190, lat: 44, tone: 'wind' },
        { term: 'westerlies', label: 'Angin barat →', lon: 190, lat: -45, tone: 'wind' },
        { term: 'timuran', label: '← Timuran kutub', lon: 215, lat: 69, tone: 'wind' },
        { term: 'timuran', label: '← Timuran kutub', lon: 215, lat: -68, tone: 'wind' },
        { term: 'coriolis', label: 'Kenapa angin berbelok?', lon: 75, lat: -55, tone: 'info' },
      ]
    },
  },
  {
    key: 'monsun', title: 'Monsun', short: 'Monsun Barat, Monsun Timur & pancaroba', view: 'tropis',
    controls: {}, toggles: ['sst', 'wind', 'itcz'],
    layers: { ...base },
    terms: ['monsun', 'tekananasia', 'tekananaustralia', 'monsunbarat', 'monsuntimur', 'pancaroba', 'monsunindia', 'buysballot', 'coriolis', 'itcz'],
    steps: [
      { title: 'Darat dan laut tidak sama', set: { month: 4, enso: 0, iod: 0 },
        text: 'Daratan cepat panas dan cepat dingin, sedangkan laut lambat. Indonesia terletak di antara dua benua, Asia dan Australia. Saat satu benua panas dan yang lain dingin, angin bertiup di antara keduanya: inilah [[monsun|angin monsun]].' },
      { title: 'Desember–Februari: Monsun Barat', set: { month: 1 },
        text: 'Asia sedang musim dingin (T) dan Australia musim panas (R). Angin bertiup dari [[tekananasia|Asia]] ke [[tekananaustralia|Australia]] ([[buysballot|dari T ke R]]). Setelah melewati khatulistiwa, angin dibelokkan menjadi angin dari barat, yaitu [[monsunbarat|Monsun Barat]]. Angin ini melewati laut luas sehingga membawa uap air → musim hujan.' },
      { title: 'Juni–Agustus: Monsun Timur', set: { month: 7 },
        text: 'Sekarang kebalikannya: Australia dingin (T) dan Asia panas (R). Angin dari Australia melewati gurun dan laut yang sempit sehingga kering. Inilah [[monsuntimur|Monsun Timur]] → musim kemarau. Bandingkan arah partikel di atas Jawa dengan langkah sebelumnya.' },
      { title: 'Di antaranya: pancaroba', set: { month: 10 },
        text: 'Sekitar Maret–April dan Oktober–November, [[itcz|ITCZ]] sedang melintasi Indonesia. Angin lemah dan berubah-ubah; hujan lebat datang tiba-tiba disertai petir. Masa ini disebut [[pancaroba|pancaroba]].' },
      { title: 'Bonus: angin yang sama membawa hujan ke India', set: { month: 7 },
        text: 'Monsun Timur yang terus bergerak ke utara menyeberangi khatulistiwa dan dibelokkan ke kanan ([[coriolis|Coriolis]]) menjadi angin barat daya. Angin ini adalah [[monsunindia|monsun India]] yang membawa hujan lebat. Jadi satu sistem angin bisa menyebabkan kemarau di Jawa dan musim hujan di India.' },
    ],
    quiz: [
      { q: 'Pada bulan Januari, angin yang bertiup di atas Jawa adalah…', options: ['Monsun Timur (kering)', 'Monsun Barat (basah)', 'Angin pasat timur laut'], answer: 1,
        why: 'Pada bulan Januari Asia bertekanan tinggi. Angin bergerak ke Australia dan berbelok menjadi angin barat yang basah.' },
      { q: 'Mengapa Monsun Timur bersifat kering?', options: ['Karena melewati gurun Australia dan laut sempit', 'Karena berasal dari kutub', 'Karena bertiup malam hari'], answer: 0,
        why: 'Angin ini berasal dari Australia yang kering dan hanya melewati laut sempit, sehingga hanya sedikit menyerap uap air.' },
      { q: 'Angin bertiup dari daerah bertekanan…', options: ['Rendah ke tinggi', 'Tinggi ke rendah', 'Sama ke sama'], answer: 1,
        why: 'Menurut Hukum Buys Ballot, angin bertiup dari tekanan tinggi ke rendah, lalu dibelokkan oleh Coriolis.' },
    ],
    tags: s => {
      const jan = s.month >= 11 || s.month <= 3, jul = s.month >= 5 && s.month <= 9
      const tags: MapTag[] = [{ term: 'itcz', label: 'ITCZ', lon: 240, lat: itczLat(240, s.month) + 4, tone: 'low' }]
      if (jan) tags.push(
        { term: 'tekananasia', label: 'Asia · T (dingin)', lon: 103, lat: 34, tone: 'high' },
        { term: 'tekananaustralia', label: 'Australia · R (panas)', lon: 128, lat: -23, tone: 'low' },
        { term: 'monsunbarat', label: 'Monsun Barat → basah', lon: 112, lat: -11, tone: 'wind' })
      else if (jul) tags.push(
        { term: 'tekananasia', label: 'Asia · R (panas)', lon: 103, lat: 34, tone: 'low' },
        { term: 'tekananaustralia', label: 'Australia · T (dingin)', lon: 128, lat: -23, tone: 'high' },
        { term: 'monsuntimur', label: '← Monsun Timur kering', lon: 112, lat: -11, tone: 'wind' },
        { term: 'monsunindia', label: 'Monsun India (barat daya)', lon: 66, lat: 12, tone: 'wind' })
      else tags.push({ term: 'pancaroba', label: 'Pancaroba: angin lemah', lon: 112, lat: -11, tone: 'info' })
      return tags
    },
  },
  {
    key: 'enso', title: 'El Niño & La Niña', short: 'Pasat, Sirkulasi Walker, termoklin', view: 'tropis',
    controls: { enso: true }, toggles: ['sst', 'anomaly', 'wind', 'impacts'],
    layers: { ...base, itcz: false, impacts: true },
    terms: ['pasatpasifik', 'kolamhangat', 'walker', 'nino34', 'ensonetral', 'elnino', 'lanina', 'termoklin', 'upwelling'],
    diagram: 'walker', impacts: true,
    steps: [
      { title: 'Kondisi normal', set: { month: 12, enso: 0, iod: 0 }, layers: { anomaly: false },
        text: '[[pasatpasifik|Angin pasat]] meniup air laut hangat ke arah barat, sehingga air hangat menumpuk di dekat Indonesia (warna merah tua, [[kolamhangat|kolam air hangat]]). Di atasnya udara naik dan banyak hujan. Di Peru air dingin naik dari bawah ([[upwelling|upwelling]]). Lingkaran udara di atas Pasifik ini disebut [[walker|Sirkulasi Walker]]; lihat penampang di bawah peta.' },
      { title: 'Pasat melemah: El Niño', set: { enso: 1 }, layers: { anomaly: true },
        text: 'Saat [[elnino|El Niño]], [[pasatpasifik|pasat]] melemah sehingga air hangat "mengalir balik" ke Pasifik tengah–timur (kotak [[nino34|Niño 3.4]] memerah di peta anomali). Awan hujan ikut pindah. Akibatnya Indonesia dan Australia lebih kering, sedangkan Peru banjir. Lihat penanda dampak di peta.' },
      { title: 'Lihat ke bawah laut', set: { enso: 1 },
        text: 'Pada penampang, garis [[termoklin|termoklin]] menjadi lebih datar saat El Niño. Lapisan air hangat di dekat Peru makin tebal, sehingga air yang naik ke permukaan tidak lagi dingin dan kaya nutrien; ikan pun berkurang. Di atas Indonesia, udara justru turun (ikon matahari) → kemarau panjang.' },
      { title: 'Pasat menguat: La Niña', set: { enso: -1 }, layers: { anomaly: true },
        text: '[[lanina|La Niña]] adalah kebalikannya: pasat lebih kencang dan air hangat makin menumpuk di perairan Indonesia. Hasilnya hujan di atas normal, kemarau basah, dan risiko banjir naik. Pasifik timur menjadi lebih dingin (biru).' },
    ],
    quiz: [
      { q: 'Saat El Niño, angin pasat di Pasifik ekuator…', options: ['Menguat', 'Melemah', 'Tidak berubah'], answer: 1,
        why: 'Pasat melemah sehingga air hangat bergeser ke timur dan awan hujan menjauh dari Indonesia.' },
      { q: 'Dampak La Niña bagi Indonesia umumnya…', options: ['Lebih kering', 'Lebih basah', 'Lebih dingin dan bersalju'], answer: 1,
        why: 'Air hangat menumpuk di perairan Indonesia → penguapan dan awan bertambah → curah hujan di atas normal.' },
      { q: 'Mengapa nelayan Peru dirugikan saat El Niño?', options: ['Upwelling melemah sehingga nutrien berkurang', 'Laut membeku', 'Badai salju'], answer: 0,
        why: 'Termoklin di Peru menjadi lebih dalam sehingga air dingin kaya nutrien tidak naik ke permukaan.' },
    ],
    tags: s => [
      { term: 'pasatpasifik', label: s.enso === 1 ? 'Pasat melemah' : s.enso === -1 ? '← Pasat menguat ←' : '← Pasat', lon: 215, lat: 12, tone: 'wind' },
      s.enso === 1 ? { term: 'elnino', label: 'El Niño: laut menghangat', lon: 205, lat: -9, tone: 'info' }
        : s.enso === -1 ? { term: 'lanina', label: 'La Niña: laut mendingin', lon: 205, lat: -9, tone: 'info' }
          : { term: 'nino34', label: 'Wilayah Niño 3.4', lon: 205, lat: -9, tone: 'info' },
      { term: 'upwelling', label: 'Upwelling Peru', lon: 262, lat: -20, tone: 'info' },
      { term: 'kolamhangat', label: 'Kolam air hangat', lon: 150, lat: 9, tone: 'info' },
    ],
  },
  {
    key: 'iod', title: 'IOD & Gabungan', short: 'IOD positif/negatif, tahun 1997, 2015, 2010', view: 'tropis',
    controls: { enso: true, iod: true }, toggles: ['sst', 'anomaly', 'wind', 'impacts'],
    layers: { ...base, itcz: false, anomaly: true, impacts: true },
    terms: ['iod', 'iodbarat', 'iodtimur', 'iodpositif', 'iodnegatif', 'elnino', 'lanina', 'ensonetral', 'upwelling'],
    diagram: 'walker', impacts: true,
    steps: [
      { title: 'Samudra Hindia punya "El Niño" sendiri', set: { month: 10, enso: 0, iod: 0 }, layers: { anomaly: true },
        text: '[[iod|IOD (Indian Ocean Dipole)]] adalah selisih suhu laut antara Samudra Hindia barat (dekat Afrika) dan timur (dekat Sumatra). Lihat dua kotak di peta: [[iodbarat|kutub barat]] dan [[iodtimur|kutub timur]]. Sisi yang lebih hangat akan "menarik" awan hujan.' },
      { title: 'IOD positif: Sumatra–Jawa lebih kering', set: { iod: 1 },
        text: 'Saat [[iodpositif|IOD positif]], laut di barat Sumatra dan selatan Jawa menjadi lebih dingin (biru), sedangkan dekat Afrika lebih hangat. Awan hujan pindah ke Afrika Timur, sehingga Indonesia bagian barat lebih kering.' },
      { title: 'IOD negatif: Sumatra–Jawa lebih basah', set: { iod: -1 },
        text: 'Saat [[iodnegatif|IOD negatif]], laut dekat Sumatra lebih hangat → penguapan dan awan bertambah → Indonesia bagian barat lebih basah, sedangkan Afrika Timur lebih kering.' },
      { title: 'Gabungan 1997 & 2015: kemarau ekstrem', set: { enso: 1, iod: 1, month: 9 },
        text: '[[elnino|El Niño]] dan [[iodpositif|IOD positif]] terjadi bersamaan. Indonesia "dijepit" dari dua sisi: dari Pasifik dan dari Samudra Hindia. Hasilnya kemarau panjang serta kebakaran hutan besar di Sumatra dan Kalimantan.' },
      { title: 'Gabungan 2010: kemarau basah', set: { enso: -1, iod: -1, month: 9 },
        text: '[[lanina|La Niña]] dan [[iodnegatif|IOD negatif]] terjadi bersamaan. Laut di sekitar Indonesia hangat di kedua sisi, sehingga hujan turun terus, bahkan pada bulan-bulan yang seharusnya kemarau.' },
    ],
    quiz: [
      { q: 'IOD positif membuat perairan barat Sumatra lebih dingin. Dampaknya bagi Indonesia bagian barat?', options: ['Lebih basah', 'Lebih kering', 'Lebih banyak siklon'], answer: 1,
        why: 'Laut yang lebih dingin mengurangi penguapan dan konveksi, sehingga hujan berkurang.' },
      { q: 'Kombinasi yang menyebabkan kebakaran hutan besar tahun 2015 adalah…', options: ['La Niña + IOD negatif', 'El Niño + IOD positif', 'La Niña + IOD positif'], answer: 1,
        why: 'Keduanya sama-sama membuat Indonesia lebih kering, sehingga efeknya saling menguatkan.' },
      { q: 'Saat IOD positif, wilayah yang cenderung banjir adalah…', options: ['Afrika Timur', 'Sumatra', 'Australia barat'], answer: 0,
        why: 'Laut dekat Afrika lebih hangat, sehingga awan hujan berkumpul di sana.' },
    ],
    tags: s => [
      { term: 'iodbarat', label: `Kutub barat IOD${s.iod === 1 ? ': lebih hangat' : s.iod === -1 ? ': lebih dingin' : ''}`, lon: 60, lat: -13, tone: 'info' },
      { term: 'iodtimur', label: `Kutub timur IOD${s.iod === 1 ? ': lebih dingin' : s.iod === -1 ? ': lebih hangat' : ''}`, lon: 100, lat: -16, tone: 'info' },
      { term: s.enso === 1 ? 'elnino' : s.enso === -1 ? 'lanina' : 'ensonetral', label: s.enso === 1 ? 'Pasifik: El Niño' : s.enso === -1 ? 'Pasifik: La Niña' : 'Pasifik normal', lon: 215, lat: -9, tone: 'info' },
    ],
  },
]
