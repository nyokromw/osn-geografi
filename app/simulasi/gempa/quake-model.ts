import { geoDistance } from 'd3-geo'

// Textbook wave model used throughout the lab.
// Crust: P ≈ 6 km/s, S ≈ 3,43 km/s, so distance ≈ 8 × (S − P) for nearby earthquakes.
// Distant earthquakes use Laska's rule: Δ = ((S − P) − 1 menit) × 1.000 km.
export const VP = 6
export const VS = 48 / 14
export const VL = 3
export const KM_PER_DEG = 111.195

export type Station = { name: string; lon: number; lat: number }
export type ScenarioKey = 'yogya' | 'palu' | 'aceh'
export type Scenario = {
  key: ScenarioKey; title: string; term: string; lon: number; lat: number; depth: number; mag: number; date: string
  mode: 'dekat' | 'jauh'; stations: Station[]
}

// Epicentres and depths from the USGS catalogue. Stations are example seismic stations placed at the city centre.
export const SCENARIOS: Record<ScenarioKey, Scenario> = {
  yogya: {
    key: 'yogya', title: 'Yogyakarta 2006', term: 'yogya2006', lon: 110.45, lat: -7.96, depth: 12, mag: 6.3, date: '27 Mei 2006', mode: 'dekat',
    stations: [{ name: 'Jakarta', lon: 106.83, lat: -6.18 }, { name: 'Surabaya', lon: 112.75, lat: -7.25 }, { name: 'Denpasar', lon: 115.22, lat: -8.65 }],
  },
  palu: {
    key: 'palu', title: 'Palu 2018', term: 'palu2018', lon: 119.85, lat: -0.26, depth: 20, mag: 7.5, date: '28 September 2018', mode: 'dekat',
    stations: [{ name: 'Makassar', lon: 119.42, lat: -5.14 }, { name: 'Manado', lon: 124.84, lat: 1.49 }, { name: 'Balikpapan', lon: 116.83, lat: -1.24 }],
  },
  aceh: {
    key: 'aceh', title: 'Aceh 2004', term: 'aceh2004', lon: 95.98, lat: 3.29, depth: 30, mag: 9.1, date: '26 Desember 2004', mode: 'jauh',
    stations: [{ name: 'Jakarta', lon: 106.83, lat: -6.18 }, { name: 'Chennai', lon: 80.27, lat: 13.08 }, { name: 'Darwin', lon: 130.84, lat: -12.46 }],
  },
}

/** Great-circle distance along the surface, in km. */
export const distanceKm = (a: { lon: number; lat: number }, b: { lon: number; lat: number }) =>
  geoDistance([a.lon, a.lat], [b.lon, b.lat]) * 6371

export type Reading = { station: Station; km: number; sp: number; unit: 'detik' | 'menit' }
/** What each station records: the S − P interval that the textbook formula turns back into distance. */
export function readings(sc: Scenario): Reading[] {
  return sc.stations.map(station => {
    const km = distanceKm(sc, station)
    return sc.mode === 'dekat'
      ? { station, km, sp: km / 8, unit: 'detik' }
      : { station, km, sp: km / 1000 + 1, unit: 'menit' }
  })
}
/** Distance from an S − P reading, using the same formula the students use. */
export const kmFromSp = (sp: number, mode: Scenario['mode']) => (mode === 'dekat' ? sp * 8 : (sp - 1) * 1000)

export const fmt = (n: number, d = 0) => n.toLocaleString('id-ID', { minimumFractionDigits: d, maximumFractionDigits: d })
