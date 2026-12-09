// Lab Iklim Bumi — a schematic, textbook-level climate model placed on real coordinates.
// Not observed data: patterns follow standard descriptions of the trade winds, westerlies,
// the Asian–Australian monsoon, ITCZ migration, ENSO (Niño 3.4 region) and the IOD poles.
// Longitudes are degrees east, 0..360 (so the Pacific is continuous); latitudes −90..90.

export type Enso = -1 | 0 | 1   // −1 La Niña, 0 normal, +1 El Niño
export type Iod = -1 | 0 | 1    // −1 negative, 0 neutral, +1 positive
export type ClimateState = { month: number; enso: Enso; iod: Iod }   // month 1..12

export type View = { lonMin: number; lonMax: number; latMin: number; latMax: number }
/** Whole world for the global circulation; the tropical Indo-Pacific for monsoon, ENSO and IOD. */
export const VIEWS = {
  global: { lonMin: 20, lonMax: 380, latMin: -75, latMax: 75 },
  tropis: { lonMin: 28, lonMax: 293, latMin: -40, latMax: 40 },
} satisfies Record<string, View>

const g = (x: number, mu: number, sigma: number) => Math.exp(-(((x - mu) / sigma) ** 2))
const smooth = (x: number, a: number, b: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
/** +1 in January (northern winter), −1 in July. */
export const seasonPhase = (month: number) => Math.cos(2 * Math.PI * (month - 1) / 12)
/** Weight of the Asian–Australian monsoon sector (≈ 60°E–160°E). */
const monsoonSector = (lon: number) => smooth(lon, 55, 75) * (1 - smooth(lon, 150, 170))

/** Sea-surface temperature anomaly (°C) from ENSO and IOD. */
export function sstAnomaly(lon: number, lat: number, s: ClimateState) {
  let a = 0
  if (s.enso) {
    // Central–eastern equatorial Pacific (Niño 3.4 ≈ 5°N–5°S, 170°W–120°W) and the Peru coast.
    a += s.enso * 2.6 * g(lat, 0, 9) * g(lon, 232, 38)
    a += s.enso * 1.6 * g(lat, -6, 10) * g(lon, 278, 8)
    // Opposite sign over the western Pacific / Indonesian seas.
    a -= s.enso * 0.8 * g(lat, 0, 13) * g(lon, 140, 20)
  }
  if (s.iod) {
    // IOD poles: west 50°E–70°E, 10°S–10°N; east 90°E–110°E, 10°S–0°.
    a += s.iod * 1.1 * g(lat, 0, 11) * g(lon, 60, 13)
    a -= s.iod * 1.6 * g(lat, -5, 7) * g(lon, 101, 10)
  }
  return a
}

/** Sea-surface temperature (°C): latitudinal profile, seasonal shift, Pacific cold tongue and warm pool, plus anomalies. */
export function sst(lon: number, lat: number, s: ClimateState) {
  const phase = seasonPhase(s.month)
  const thermalEq = -4 * phase                       // the warmest band follows the sun
  let t = 29.2 - 0.0105 * (lat - thermalEq) ** 2
  // Equatorial cold tongue (upwelling) in the eastern Pacific, and the cold Humboldt/Peru current.
  t -= 2.8 * g(lat, -1, 5) * smooth(lon, 195, 255)
  t -= 4.0 * g(lat, -14, 12) * smooth(lon, 268, 280)
  // Western Pacific warm pool / Maritime Continent.
  t += 0.7 * g(lat, 2, 12) * g(lon, 140, 25)
  return Math.max(-1.8, t + sstAnomaly(lon, lat, s))
}

/** Near-surface wind (u east, v north), arbitrary m/s-like units. */
export function wind(lon: number, lat: number, s: ClimateState): [number, number] {
  const phase = seasonPhase(s.month)                 // +1 Jan, −1 Jul
  const ns = Math.sign(lat) || 1
  const al = Math.abs(lat)
  // Trade winds (NE in the north, SE in the south), mid-latitude westerlies, and polar easterlies.
  let u = -6.5 * g(al, 14, 11) + 7 * g(al, 46, 10) - 4.5 * g(al, 75, 8)
  let v = -ns * 2.6 * g(al, 14, 10) + ns * 1.4 * g(al, 42, 9) - ns * 1.8 * g(al, 74, 8)

  const w = monsoonSector(lon)
  if (w > 0) {
    const jan = Math.max(0, phase), jul = Math.max(0, -phase)
    // Dec–Feb: NE winds from Asia cross the equator and turn westerly over Java–Nusa Tenggara (West Monsoon).
    u += w * jan * (8 * g(lat, -7, 7) + 2 * g(lat, 12, 8))
    v += w * jan * -3.5 * g(lat, 3, 11)
    // Jun–Aug: SE winds from Australia (East Monsoon) cross the equator and turn south-westerly over South Asia.
    u += w * jul * (9 * g(lat, 13, 7) - 3 * g(lat, -10, 7))
    v += w * jul * 3.8 * g(lat, 2, 11)
  }
  // El Niño weakens (or reverses) the equatorial Pacific trades; La Niña strengthens them.
  u += s.enso * 5.5 * g(lat, 0, 8) * g(lon, 190, 42)
  // Positive IOD: stronger south-easterlies along Sumatra–Java (coastal upwelling), weaker equatorial westerlies.
  u += -s.iod * 3.2 * g(lon, 95, 14) * g(lat, -5, 7)
  v += s.iod * 1.6 * g(lon, 95, 14) * g(lat, -5, 7)
  return [u, v]
}

/** Latitude of the ITCZ at a longitude: small swing over the open Pacific, large over the monsoon sector. */
export function itczLat(lon: number, month: number) {
  const phase = seasonPhase(month)
  const w = monsoonSector(lon)
  const ocean = 7 - 3 * phase
  const monsoon = 2 - 13 * phase
  const africa = 3 - 9 * phase
  const afr = 1 - smooth(lon, 45, 65)
  return afr * africa + (1 - afr) * (w * monsoon + (1 - w) * ocean)
}

/** Zonal-mean ITCZ latitude, for the pole-to-pole cell diagrams. */
export function itczMean(month: number) {
  let sum = 0, n = 0
  for (let lon = 0; lon < 360; lon += 10) { sum += itczLat(lon, month); n++ }
  return sum / n
}

/** Where the rising branches of the Walker circulation sit (degrees east) and their strength. */
export function walker(s: ClimateState) {
  const pacificRise = s.enso === 1 ? 182 : s.enso === -1 ? 122 : 135
  const pacificStrength = s.enso === 1 ? 0.6 : s.enso === -1 ? 1.35 : 1
  // Indian Ocean: normally air rises over the east (Indonesia). Positive IOD flips it to the west.
  const indianRise = s.iod === 1 ? 62 : 100
  const indianSink = s.iod === 1 ? 100 : 58
  const indianStrength = s.iod === 0 ? 0.7 : 1.1
  return { pacificRise, pacificStrength, indianRise, indianSink, indianStrength, indonesiaSinks: s.enso === 1 || s.iod === 1 }
}

/** Thermocline depth (m) along the equator: deep where warm water piles up, shallow where it upwells. */
export function thermocline(lon: number, s: ClimateState) {
  const [pw, pe] = s.enso === 1 ? [140, 115] : s.enso === -1 ? [235, 35] : [200, 60]   // Pacific west / east
  const pacific = pw + (pe - pw) * smooth(lon, 130, 270)
  const iw = 120 + s.iod * 35, ie = 120 - s.iod * 45                                       // Indian Ocean west / east
  const indian = iw + (ie - iw) * smooth(lon, 50, 100)
  const d = indian + (pacific - indian) * smooth(lon, 100, 130)
  return Math.max(25, d)
}

export type Impact = { key: string; name: string; lon: number; lat: number; rain: number; note: string }

/** Rainfall tendency (−2 much drier … +2 much wetter than normal) at a few reference places. */
export function impacts(s: ClimateState): Impact[] {
  const m = s.month
  const wetSeasonIndo = m >= 11 || m <= 3
  const indianMonsoon = m >= 6 && m <= 9
  const clamp = (x: number) => Math.max(-2, Math.min(2, Math.round(x * 2) / 2))
  return [
    { key: 'indonesia', name: 'Indonesia (Jakarta)', lon: 106.8, lat: -6.2,
      rain: clamp(-1.2 * s.enso - 0.9 * s.iod),
      note: (wetSeasonIndo ? 'Musim hujan (Monsun Barat)' : m >= 5 && m <= 9 ? 'Musim kemarau (Monsun Timur)' : 'Pancaroba') +
        (s.enso === 1 || s.iod === 1 ? ' · risiko kekeringan & kebakaran hutan naik' : s.enso === -1 || s.iod === -1 ? ' · hujan di atas normal, risiko banjir naik' : '') },
    { key: 'australia', name: 'Australia timur', lon: 151.2, lat: -27.5, rain: clamp(-1 * s.enso - 0.5 * s.iod),
      note: s.enso === 1 ? 'Cenderung kering' : s.enso === -1 ? 'Cenderung basah' : 'Normal' },
    { key: 'peru', name: 'Pesisir Peru–Ekuador', lon: 282.9, lat: -8, rain: clamp(1.6 * s.enso),
      note: s.enso === 1 ? 'Hujan lebat; upwelling melemah, tangkapan ikan anjlok' : s.enso === -1 ? 'Lebih kering; upwelling kuat, ikan melimpah' : 'Gurun pesisir kering; upwelling normal' },
    { key: 'afrika', name: 'Afrika Timur', lon: 36.8, lat: -1.3, rain: clamp(1.2 * s.iod + 0.4 * s.enso),
      note: s.iod === 1 ? 'Hujan & banjir di atas normal' : s.iod === -1 ? 'Cenderung kering' : 'Normal' },
    { key: 'india', name: 'India (monsun barat daya)', lon: 78, lat: 20, rain: clamp((indianMonsoon ? 1 : 0.4) * (-0.8 * s.enso + 0.6 * s.iod)),
      note: indianMonsoon ? 'Musim monsun' : 'Di luar musim monsun' },
  ]
}

export const monthNames = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']

/** Plain-language explanation of the current state. */
export function explain(s: ClimateState): string[] {
  const m = s.month
  const lines: string[] = []
  if (m === 12 || m <= 2) lines.push('Desember–Februari: matahari di belahan bumi selatan. Tekanan tinggi di Asia, rendah di Australia. Angin dari Asia menyeberangi khatulistiwa, dibelokkan gaya Coriolis menjadi angin barat (Monsun Barat) yang membawa uap air → musim hujan di sebagian besar Indonesia.')
  else if (m >= 6 && m <= 8) lines.push('Juni–Agustus: matahari di belahan bumi utara. Tekanan tinggi di Australia, rendah di Asia. Angin tenggara dari Australia yang kering (Monsun Timur) → musim kemarau di Indonesia; setelah melewati khatulistiwa menjadi angin barat daya → monsun India.')
  else lines.push('Masa peralihan (pancaroba): ITCZ sedang berpindah melintasi Indonesia, angin lemah dan berubah-ubah, sering terjadi hujan konvektif disertai petir.')
  if (s.enso === 1) lines.push('El Niño: angin pasat di Pasifik ekuator melemah, air hangat bergeser ke Pasifik tengah–timur, termoklin di timur menjadi dalam sehingga upwelling di Peru melemah. Pusat konveksi pindah ke tengah Pasifik; di atas Indonesia udara turun → curah hujan berkurang.')
  if (s.enso === -1) lines.push('La Niña: angin pasat menguat, air hangat menumpuk di Pasifik barat dan perairan Indonesia, upwelling di Peru menguat. Sirkulasi Walker makin kuat → curah hujan Indonesia di atas normal.')
  if (s.enso === 0) lines.push('Pasifik normal: angin pasat mendorong air hangat ke barat (kolam air hangat Indonesia–Pasifik barat). Udara naik di atas Indonesia, turun di Pasifik timur (Sirkulasi Walker).')
  if (s.iod === 1) lines.push('IOD positif: suhu muka laut di barat Sumatra–selatan Jawa lebih dingin dari normal, di Samudra Hindia barat lebih hangat. Konveksi pindah ke Afrika Timur → Indonesia bagian barat lebih kering.')
  if (s.iod === -1) lines.push('IOD negatif: perairan barat Sumatra lebih hangat dari normal → penguapan dan konveksi meningkat → Indonesia bagian barat lebih basah; Afrika Timur lebih kering.')
  if (s.enso === 1 && s.iod === 1) lines.push('Kombinasi El Niño + IOD positif (contoh: 1997, 2015) memperkuat kekeringan di Indonesia — kemarau panjang dan kebakaran hutan besar.')
  if (s.enso === -1 && s.iod === -1) lines.push('Kombinasi La Niña + IOD negatif (contoh: 2010) memperkuat hujan di Indonesia — kemarau basah, banjir lebih sering.')
  return lines
}
