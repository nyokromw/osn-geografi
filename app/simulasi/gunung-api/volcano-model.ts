// Data and the eruption model for Lab Gunung Api & Erupsi.
// Positions follow the Smithsonian Global Volcanism Program (GVP), rounded to ~0.01°.

export type Volcano = { name: string; lon: number; lat: number; term?: string }

/** Famous volcanoes outside Indonesia used as type examples (lon in −180..180). */
export const WORLD_VOLCANOES: Volcano[] = [
  { name: 'Kīlauea', lon: -155.29, lat: 19.41, term: 'hawaii' },
  { name: 'Mauna Loa', lon: -155.61, lat: 19.48, term: 'perisai' },
  { name: 'Stromboli', lon: 15.21, lat: 38.79, term: 'stromboli' },
  { name: 'Vulcano', lon: 14.96, lat: 38.4, term: 'vulkano' },
  { name: 'Vesuvius', lon: 14.43, lat: 40.82, term: 'perret' },
  { name: 'Mont Pelée', lon: -61.17, lat: 14.81, term: 'pelee' },
  { name: 'Soufrière St. Vincent', lon: -61.18, lat: 13.33, term: 'stvincent' },
  { name: 'Pinatubo', lon: 120.35, lat: 15.13, term: 'perret' },
  { name: 'St. Helens', lon: -122.18, lat: 46.2, term: 'pelee' },
  { name: 'Laki', lon: -18.23, lat: 64.06, term: 'linier' },
  { name: 'Parícutin', lon: -102.25, lat: 19.49, term: 'sinder' },
  { name: 'Fuji', lon: 138.73, lat: 35.36, term: 'strato' },
]

export type Viscosity = 'encer' | 'sedang' | 'kental'
export type Gas = 1 | 2 | 3 | 4
export const GAS_NAMES: Record<Gas, string> = { 1: 'rendah', 2: 'sedang', 3: 'tinggi', 4: 'sangat tinggi' }
export const VISCOSITY: Record<Viscosity, { name: string; silica: string; rock: string; temp: string }> = {
  encer: { name: 'Encer (basa)', silica: '< 52%', rock: 'basalt', temp: '±1.100–1.200 °C' },
  sedang: { name: 'Sedang (menengah)', silica: '52–63%', rock: 'andesit', temp: '±900–1.100 °C' },
  kental: { name: 'Kental (asam)', silica: '> 63%', rock: 'dasit–riolit', temp: '±700–900 °C' },
}

export type EruptionKey = 'hawaii' | 'stromboli' | 'vulkano' | 'merapi' | 'pelee' | 'stvincent' | 'perret'
export type Eruption = {
  key: EruptionKey; name: string; vei: string; column: string; style: 'efusif' | 'campuran' | 'eksplosif'
  what: string; example: string
}

/** Eruption types as taught in Indonesian geography textbooks (Escher's classification, extended). */
export const ERUPTIONS: Record<EruptionKey, Eruption> = {
  hawaii: { key: 'hawaii', name: 'Tipe Hawaii', vei: '0–1', column: 'air mancur lava puluhan–ratusan meter', style: 'efusif',
    what: 'Lava encer menyembur seperti air mancur lalu mengalir jauh. Gas mudah lepas, jadi hampir tidak ada ledakan.',
    example: 'Kīlauea dan Mauna Loa, Hawaii' },
  stromboli: { key: 'stromboli', name: 'Tipe Stromboli', vei: '1–2', column: 'lontaran bom dan lapili ratusan meter', style: 'campuran',
    what: 'Gelembung gas besar pecah di kawah secara berirama (tiap beberapa menit), melontarkan bom lava pijar.',
    example: 'Stromboli, Italia, yang meletus hampir terus-menerus' },
  vulkano: { key: 'vulkano', name: 'Tipe Vulkano', vei: '2–3', column: 'awan abu gelap 3–15 km, bentuk kembang kol', style: 'eksplosif',
    what: 'Magma kental menyumbat kawah. Tekanan gas sedang terkumpul lalu dilepas sebagai ledakan pendek dengan awan abu gelap.',
    example: 'Vulcano, Italia; letusan abu berkala Semeru juga bertipe ini' },
  merapi: { key: 'merapi', name: 'Tipe Merapi', vei: '1–3 (2010: VEI 4)', column: 'kolom kecil; bahaya utama awan panas guguran', style: 'campuran',
    what: 'Magma kental dengan gas rendah keluar perlahan dan menumpuk menjadi kubah lava. Kubah yang longsor menjadi awan panas guguran.',
    example: 'Merapi, Jawa Tengah–Yogyakarta' },
  pelee: { key: 'pelee', name: 'Tipe Pelée', vei: '3–5', column: 'letusan menyamping (lateral) + awan panas', style: 'eksplosif',
    what: 'Sumbat lava menutup kawah sehingga gas yang sangat bertekanan meledak ke samping melalui titik terlemah, disertai awan panas.',
    example: 'Mont Pelée, Martinik 1902; St. Helens, AS 1980' },
  stvincent: { key: 'stvincent', name: 'Tipe St. Vincent', vei: '3–4', column: 'air danau kawah terlempar → lahar letusan', style: 'eksplosif',
    what: 'Letusan terjadi di bawah danau kawah. Air danau ikut terlempar dan bercampur material letusan menjadi lahar panas.',
    example: 'Soufrière St. Vincent 1902; Kelud, Jawa Timur (1919)' },
  perret: { key: 'perret', name: 'Tipe Perret (Plinian)', vei: '4–8', column: 'kolom letusan 20–40+ km', style: 'eksplosif',
    what: 'Gas yang sangat tinggi dalam magma kental meledak dahsyat. Kolom abu menembus stratosfer; puncak gunung bisa runtuh menjadi kaldera.',
    example: 'Vesuvius 79 M, Krakatau 1883, Pinatubo 1991' },
}

/** Textbook rule: viscosity and gas pressure (plus a crater lake) decide the eruption type. */
export function eruptionType(v: Viscosity, gas: Gas, lake: boolean): Eruption {
  if (v === 'encer') return ERUPTIONS[gas === 1 ? 'hawaii' : 'stromboli']
  if (gas === 1) return ERUPTIONS.merapi
  if (gas === 2) return ERUPTIONS[lake ? 'stvincent' : 'vulkano']
  if (gas === 3) return ERUPTIONS[lake ? 'stvincent' : 'pelee']
  return ERUPTIONS.perret
}

/** Volcanic Explosivity Index: each step is ~10× more ejected material (Newhall & Self 1982). */
export const VEI_SCALE = [
  { vei: 0, volume: '< 10.000 m³', column: '< 100 m', word: 'non-eksplosif' },
  { vei: 1, volume: '≥ 10.000 m³', column: '100 m – 1 km', word: 'kecil' },
  { vei: 2, volume: '≥ 1 juta m³', column: '1–5 km', word: 'sedang' },
  { vei: 3, volume: '≥ 10 juta m³', column: '3–15 km', word: 'agak besar' },
  { vei: 4, volume: '≥ 0,1 km³', column: '10–25 km', word: 'besar' },
  { vei: 5, volume: '≥ 1 km³', column: '> 25 km', word: 'sangat besar' },
  { vei: 6, volume: '≥ 10 km³', column: '> 25 km', word: 'kolosal' },
  { vei: 7, volume: '≥ 100 km³', column: '> 25 km', word: 'super-kolosal' },
  { vei: 8, volume: '≥ 1.000 km³', column: '> 25 km', word: 'mega-kolosal' },
]

/** Real eruptions with their VEI (GVP). */
export const FAMOUS = [
  { name: 'Merapi', when: '2010', vei: 4, term: 'merapi2010' },
  { name: 'Kelud', when: '2014', vei: 4, term: 'kelud2014' },
  { name: 'St. Helens', when: '1980', vei: 5, term: 'sthelens' },
  { name: 'Krakatau', when: '1883', vei: 6, term: 'krakatau' },
  { name: 'Pinatubo', when: '1991', vei: 6, term: 'pinatubo' },
  { name: 'Tambora', when: '1815', vei: 7, term: 'tambora' },
  { name: 'Toba', when: '±74.000 th lalu', vei: 8, term: 'toba' },
]

/** PVMBG volcano alert levels. */
export const LEVELS = [
  { level: 'I', name: 'Normal', color: '#2f9e44', what: 'Aktivitas dasar; tidak ada gejala peningkatan.' },
  { level: 'II', name: 'Waspada', color: '#f2c200', what: 'Ada peningkatan kegempaan atau gejala lain di atas normal.' },
  { level: 'III', name: 'Siaga', color: '#f08c00', what: 'Peningkatan nyata dan bisa menuju letusan; warga bersiap mengungsi.' },
  { level: 'IV', name: 'Awas', color: '#e03131', what: 'Letusan sedang atau segera terjadi; kawasan bahaya dikosongkan.' },
]

const R = 6371
/** Point `km` away from (lon, lat) on bearing `deg` (great circle). */
export function destination(lon: number, lat: number, deg: number, km: number): [number, number] {
  const d = km / R, b = deg * Math.PI / 180, p1 = lat * Math.PI / 180, l1 = lon * Math.PI / 180
  const p2 = Math.asin(Math.sin(p1) * Math.cos(d) + Math.cos(p1) * Math.sin(d) * Math.cos(b))
  const l2 = l1 + Math.atan2(Math.sin(b) * Math.sin(d) * Math.cos(p1), Math.cos(d) - Math.sin(p1) * Math.sin(p2))
  return [l2 * 180 / Math.PI, p2 * 180 / Math.PI]
}
