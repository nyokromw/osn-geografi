// Tsunami physics and travel-time model for Lab Tsunami.
// Depths come from Natural Earth bathymetry (0–10.000 m bands) rasterised to /data/batimetri-*.json.

export const G = 9.81

/** Shallow-water wave speed c = √(g·d), in m/s. */
export const speedMs = (depthM: number) => Math.sqrt(G * Math.max(0, depthM))
export const speedKmh = (depthM: number) => speedMs(depthM) * 3.6
/** Green's law: amplitude grows as depth^(−1/4) when a tsunami moves into shallower water. */
export const greenHeight = (h1: number, d1: number, d2: number) => h1 * Math.pow(d1 / d2, 0.25)

export type GridName = 'hindia' | 'indonesia'
export type Grid = { name: GridName; lon0: number; lat1: number; res: number; w: number; h: number; levels: number[]; depth: Uint8Array }

const cache = new Map<GridName, Promise<Grid>>()
export function loadGrid(name: GridName): Promise<Grid> {
  if (!cache.has(name)) {
    cache.set(name, fetch(`/data/batimetri-${name}.json`).then(r => r.json()).then((j: Omit<Grid, 'depth' | 'name'> & { data: string }) => {
      const bin = atob(j.data), depth = new Uint8Array(bin.length)
      for (let i = 0; i < bin.length; i++) depth[i] = bin.charCodeAt(i)
      return { name, lon0: j.lon0, lat1: j.lat1, res: j.res, w: j.w, h: j.h, levels: j.levels, depth }
    }))
  }
  return cache.get(name)!
}

/** Representative depth (m) of each band: 0 = land, 1 = 0–200 m (shelf, taken as 80 m), then mid-band. */
export function bandDepth(levels: number[]) {
  const L = [...levels, 11000]
  return [0, 80, ...L.slice(1, -1).map((l, i) => (l + L[i + 2]) / 2)]
}

export const cellOf = (g: Grid, lon: number, lat: number) => {
  const x = Math.floor((lon - g.lon0) / g.res), y = Math.floor((g.lat1 - lat) / g.res)
  return x >= 0 && x < g.w && y >= 0 && y < g.h ? y * g.w + x : -1
}

/** Nearest sea cell to a coastal place (searches a few cells around it). */
export function nearestSea(g: Grid, lon: number, lat: number, radius = 5) {
  const fx = (lon - g.lon0) / g.res - 0.5, fy = (g.lat1 - lat) / g.res - 0.5
  let best = -1, bd = Infinity
  for (let y = Math.floor(fy) - radius; y <= Math.floor(fy) + radius; y++) {
    for (let x = Math.floor(fx) - radius; x <= Math.floor(fx) + radius; x++) {
      if (x < 0 || y < 0 || x >= g.w || y >= g.h || !g.depth[y * g.w + x]) continue
      const d = (x - fx) ** 2 + (y - fy) ** 2
      if (d < bd) { bd = d; best = y * g.w + x }
    }
  }
  return best
}

export type Source = { line: [number, number][] }

/**
 * Tsunami travel time (minutes) from a source to every sea cell: Dijkstra over the grid, 8 neighbours,
 * step time = distance / √(g·d). A rupture line starts along its length at 2,5 km/s (rupture speed).
 */
export function travelTime(g: Grid, src: Source): Float32Array {
  const n = g.w * g.h
  const T = new Float64Array(n).fill(Infinity) // 64-bit: heap times must compare exactly with stored times
  const km = 111.195
  const dep = bandDepth(g.levels)
  const v = dep.map(d => (d ? Math.sqrt(G * d) * 60 / 1000 : 0)) // km/min
  // Binary heap of [time, index].
  const ht: number[] = [], hi: number[] = []
  const push = (t: number, i: number) => {
    let k = ht.length; ht.push(t); hi.push(i)
    while (k > 0) { const p = (k - 1) >> 1; if (ht[p] <= t) break; ht[k] = ht[p]; hi[k] = hi[p]; k = p }
    ht[k] = t; hi[k] = i
  }
  const pop = () => {
    const t0 = ht[0], i0 = hi[0], t = ht.pop()!, i = hi.pop()!
    if (ht.length) {
      let k = 0
      for (;;) {
        let c = 2 * k + 1
        if (c >= ht.length) break
        if (c + 1 < ht.length && ht[c + 1] < ht[c]) c++
        if (ht[c] >= t) break
        ht[k] = ht[c]; hi[k] = hi[c]; k = c
      }
      ht[k] = t; hi[k] = i
    }
    return [t0, i0] as const
  }
  let along = 0
  const pts = src.line
  const seed = (lon: number, lat: number, t: number) => {
    let i = cellOf(g, lon, lat)
    if (i < 0) return
    if (!g.depth[i]) i = nearestSea(g, lon, lat, 2)
    if (i >= 0 && t < T[i]) { T[i] = t; push(t, i) }
  }
  if (pts.length === 1) seed(pts[0][0], pts[0][1], 0)
  for (let s = 0; s + 1 < pts.length; s++) {
    const [a, b] = [pts[s], pts[s + 1]]
    const seg = Math.hypot((b[0] - a[0]) * km * Math.cos(a[1] * Math.PI / 180), (b[1] - a[1]) * km)
    const steps = Math.max(2, Math.ceil(seg / (g.res * km * 0.5)))
    for (let k = 0; k <= steps; k++) seed(a[0] + (b[0] - a[0]) * k / steps, a[1] + (b[1] - a[1]) * k / steps, (along + seg * k / steps) / 2.5 / 60)
    along += seg
  }
  const nb = [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [-1, 1], [1, -1], [1, 1]]
  while (ht.length) {
    const [t, i] = pop()
    if (t > T[i]) continue
    const y = (i / g.w) | 0, x = i - y * g.w
    const lat = g.lat1 - (y + 0.5) * g.res
    const kx = g.res * km * Math.cos(lat * Math.PI / 180), ky = g.res * km
    const vi = v[g.depth[i]]
    for (const [dx, dy] of nb) {
      const xx = x + dx, yy = y + dy
      if (xx < 0 || yy < 0 || xx >= g.w || yy >= g.h) continue
      const j = yy * g.w + xx
      const dj = g.depth[j]
      if (!dj) continue
      const nt = t + Math.hypot(dx * kx, dy * ky) / ((vi + v[dj]) / 2)
      if (nt < T[j]) { T[j] = nt; push(nt, j) }
    }
  }
  return Float32Array.from(T)
}

export const fmtMin = (m: number) => {
  if (!Number.isFinite(m)) return '—'
  if (m < 60) return `${Math.round(m)} menit`
  const h = Math.floor(m / 60), r = Math.round(m - h * 60)
  return r ? `${h} jam ${r} menit` : `${h} jam`
}

export type Place = { name: string; lon: number; lat: number; observed?: string; side?: 'l' }
export type ScenarioKey = 'aceh' | 'pangandaran' | 'selatsunda' | 'bebas'
export type Scenario = { key: ScenarioKey; title: string; grid: GridName; source: Source; places: Place[]; term: string }

/** Real tsunami sources (USGS epicentres; 2004 rupture traced from Simeulue to the Andaman Islands). */
export const SCENARIOS: Record<Exclude<ScenarioKey, 'bebas'>, Scenario> = {
  aceh: {
    key: 'aceh', title: 'Aceh 2004 (M9,1)', grid: 'hindia', term: 'aceh2004',
    source: { line: [[95.9, 2.9], [94.6, 4.6], [93.5, 6.5], [92.9, 8.5], [92.6, 10.5], [92.8, 13.0]] },
    places: [
      { name: 'Banda Aceh', lon: 95.32, lat: 5.55, observed: '±15–30 menit' },
      { name: 'Phuket (Thailand)', lon: 98.3, lat: 7.89, observed: '±1,5–2 jam' },
      { name: 'Sri Lanka timur', lon: 81.7, lat: 7.71, observed: '±2 jam' },
      { name: 'Chennai (India)', lon: 80.29, lat: 13.08, observed: '±2–2,5 jam' },
      { name: 'Malé (Maladewa)', lon: 73.51, lat: 4.17, observed: '±3,5 jam' },
      { name: 'Somalia', lon: 51.27, lat: 10.42, observed: '±7 jam' },
    ],
  },
  pangandaran: {
    key: 'pangandaran', title: 'Pangandaran 2006 (M7,7)', grid: 'indonesia', term: 'pangandaran2006',
    source: { line: [[106.6, -9.75], [107.41, -9.25], [108.3, -9.3]] },
    places: [
      { name: 'Pangandaran', lon: 108.65, lat: -7.7, side: 'l' }, { name: 'Cilacap', lon: 109.0, lat: -7.73 },
      { name: 'Pelabuhan Ratu', lon: 106.54, lat: -6.99 }, { name: 'Parangtritis', lon: 110.33, lat: -8.03 },
    ],
  },
  selatsunda: {
    key: 'selatsunda', title: 'Selat Sunda 2018 (longsor Anak Krakatau)', grid: 'indonesia', term: 'selatsunda2018',
    source: { line: [[105.42, -6.1]] },
    places: [
      { name: 'Anyer', lon: 105.88, lat: -6.07 }, { name: 'Tanjung Lesung', lon: 105.66, lat: -6.48 },
      { name: 'Kalianda (Lampung)', lon: 105.6, lat: -5.73 }, { name: 'Bandar Lampung', lon: 105.26, lat: -5.45 },
    ],
  },
}

/** Coastal cities used when the student places an earthquake anywhere in Indonesia. */
export const FREE_PLACES: Place[] = [
  { name: 'Banda Aceh', lon: 95.32, lat: 5.55 }, { name: 'Padang', lon: 100.35, lat: -0.95 }, { name: 'Bengkulu', lon: 102.26, lat: -3.8 },
  { name: 'Pelabuhan Ratu', lon: 106.54, lat: -6.99 }, { name: 'Cilacap', lon: 109.0, lat: -7.73 }, { name: 'Kuta (Bali)', lon: 115.17, lat: -8.72 },
  { name: 'Kupang', lon: 123.6, lat: -10.17 }, { name: 'Palu', lon: 119.87, lat: -0.88 }, { name: 'Manado', lon: 124.84, lat: 1.49 },
  { name: 'Ambon', lon: 128.18, lat: -3.7 }, { name: 'Jayapura', lon: 140.7, lat: -2.53 }, { name: 'Jakarta', lon: 106.82, lat: -6.1 },
]
