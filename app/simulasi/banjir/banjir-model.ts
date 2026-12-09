// Flood model for Lab Banjir: real terrain of Jabodetabek (SRTM via AWS Terrain Tiles, ±280 m cells) with D8 flow
// directions, a time-area runoff model (rational method per cell) and a simple overflow/inundation estimate.

export type Das = {
  lon0: number; lat1: number; res: number; w: number; h: number
  elev: Float32Array          // metres
  sea: Uint8Array             // 1 = sea (Natural Earth 10m coastline)
  down: Int32Array            // downstream cell, −1 = sea or off the map
  order: Int32Array           // topological order, upstream cells first
  area: Float32Array          // upstream drainage area in km²
  slope: Float32Array         // slope to the downstream cell (m/m)
  step: Float32Array          // length to the downstream cell (m)
  isChan: Uint8Array          // 1 = river channel (drainage area ≥ CHANNEL_KM2)
  firstChan: Int32Array       // first channel cell on the flow path (itself if a channel)
  coastDist: Float32Array     // distance to the sea (km)
  baseUse: Uint8Array         // vegetation when not built up: 0 = hutan, 1 = kebun/sawah
  urbanRank: Float32Array     // 0–1 percentile in its zone: low = built up first (near city centres)
  zone: Uint8Array            // 0 = hulu, 1 = tengah, 2 = hilir
}

export const CHANNEL_KM2 = 1.5
export const CELL_KM2 = (0.0025 * 111.32 * Math.cos(6.4 * Math.PI / 180)) * (0.0025 * 110.6)
export const DT = 0.25          // hours per time step
export const HORIZON = 48       // hours simulated

let dasPromise: Promise<Das> | null = null
export function loadDas(): Promise<Das> {
  if (!dasPromise) dasPromise = fetch('/data/das-jabodetabek.json').then(r => r.json()).then(build)
  return dasPromise
}

const b64 = (s: string) => { const bin = atob(s), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u }

// Rough centres of the big cities: built-up land spreads outward from them in the scenarios.
export const CITIES = [
  { name: 'Jakarta', lon: 106.83, lat: -6.18 }, { name: 'Bogor', lon: 106.80, lat: -6.60 }, { name: 'Depok', lon: 106.82, lat: -6.40 },
  { name: 'Tangerang', lon: 106.63, lat: -6.18 }, { name: 'Bekasi', lon: 107.00, lat: -6.24 },
]

function build(j: { lon0: number; lat1: number; res: number; w: number; h: number; nb: [number, number][]; elev: string; dir: string }): Das {
  const { w, h, res, lon0, lat1 } = j, n = w * h
  const eb = b64(j.elev), dir = b64(j.dir)
  const ev = new DataView(eb.buffer)
  const elev = new Float32Array(n), sea = new Uint8Array(n), down = new Int32Array(n).fill(-1)
  for (let i = 0; i < n; i++) elev[i] = ev.getInt16(i * 2, true) / 10
  const kx = res * 111320 * Math.cos(6.4 * Math.PI / 180), ky = res * 110600
  const step = new Float32Array(n), slope = new Float32Array(n)
  for (let i = 0; i < n; i++) {
    const d = dir[i]
    if (d === 8) continue
    if (d === 9) { sea[i] = 1; continue }
    const y = (i / w) | 0, x = i - y * w, [dy, dx] = j.nb[d], yy = y + dy, xx = x + dx
    if (yy < 0 || yy >= h || xx < 0 || xx >= w) continue
    down[i] = yy * w + xx
    step[i] = Math.hypot(dx * kx, dy * ky)
    slope[i] = Math.max(0.0002, (elev[i] - elev[down[i]]) / step[i])
  }

  // Topological order (Kahn): upstream first.
  const indeg = new Int32Array(n)
  for (let i = 0; i < n; i++) if (down[i] >= 0) indeg[down[i]]++
  const order = new Int32Array(n); let head = 0, tail = 0
  for (let i = 0; i < n; i++) if (!indeg[i]) order[tail++] = i
  while (head < tail) { const i = order[head++], d = down[i]; if (d >= 0 && --indeg[d] === 0) order[tail++] = d }
  const area = new Float32Array(n)
  for (let k = 0; k < n; k++) { const i = order[k]; if (sea[i]) continue; area[i] += CELL_KM2; if (down[i] >= 0) area[down[i]] += area[i] }
  const isChan = new Uint8Array(n)
  for (let i = 0; i < n; i++) if (!sea[i] && area[i] >= CHANNEL_KM2) isChan[i] = 1
  const firstChan = new Int32Array(n).fill(-1)
  for (let k = n - 1; k >= 0; k--) { const i = order[k]; if (sea[i]) continue; firstChan[i] = isChan[i] ? i : down[i] >= 0 ? firstChan[down[i]] : -1 }

  // Distance to sea (km), multi-source BFS.
  const coastDist = new Float32Array(n).fill(1e9), q = new Int32Array(n); let qh = 0, qt = 0
  for (let i = 0; i < n; i++) if (sea[i]) { coastDist[i] = 0; q[qt++] = i }
  while (qh < qt) {
    const i = q[qh++], y = (i / w) | 0, x = i - y * w
    for (const [dy, dx] of j.nb) {
      const yy = y + dy, xx = x + dx
      if (yy < 0 || yy >= h || xx < 0 || xx >= w) continue
      const k = yy * w + xx, nd = coastDist[i] + Math.hypot(dx * kx, dy * ky) / 1000
      if (nd < coastDist[k]) { coastDist[k] = nd; q[qt++] = k }
    }
  }

  // Land-use scenario helpers: zone by elevation, built-up order by distance to the nearest city plus smooth noise.
  const zone = new Uint8Array(n), baseUse = new Uint8Array(n), score = new Float32Array(n)
  const noise = smoothNoise(w, h)
  for (let i = 0; i < n; i++) {
    const e = elev[i]
    zone[i] = e >= 250 ? 0 : e >= 25 ? 1 : 2
    baseUse[i] = e >= 1000 ? 0 : 1 // national-park forest on Gede–Pangrango and Salak above ±1.000 m
    const y = (i / w) | 0, x = i - y * w, lon = lon0 + (x + 0.5) * res, lat = lat1 - (y + 0.5) * res
    let dc = 1e9
    for (const c of CITIES) dc = Math.min(dc, Math.hypot((lon - c.lon) * 110.5, (lat - c.lat) * 110.6))
    score[i] = dc / 25 + noise[i] * 0.9 + (e >= 1000 ? 99 : 0)
  }
  const urbanRank = new Float32Array(n)
  for (let z = 0; z < 3; z++) {
    const ids: number[] = []
    for (let i = 0; i < n; i++) if (!sea[i] && zone[i] === z) ids.push(i)
    ids.sort((a, b) => score[a] - score[b])
    ids.forEach((id, r) => { urbanRank[id] = (r + 0.5) / ids.length })
  }
  return { lon0, lat1, res, w, h, elev, sea, down, order, area, slope, step, isChan, firstChan, coastDist, baseUse, urbanRank, zone }
}

function smoothNoise(w: number, h: number) {
  // Deterministic value noise (two octaves), range ≈ 0–1.
  let s = 1234567
  const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647 }
  const out = new Float32Array(w * h)
  for (const [cell, amp] of [[24, 0.65], [8, 0.35]] as const) {
    const gw = Math.ceil(w / cell) + 2, gh = Math.ceil(h / cell) + 2, g = Array.from({ length: gw * gh }, rnd)
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const fx = x / cell, fy = y / cell, x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0
      const sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty)
      const a = g[y0 * gw + x0], b = g[y0 * gw + x0 + 1], c = g[(y0 + 1) * gw + x0], d = g[(y0 + 1) * gw + x0 + 1]
      out[y * w + x] += amp * (a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy)
    }
  }
  return out
}

// ── Land use and runoff ─────────────────────────────────────────────────────
export type Use = 0 | 1 | 2 // 0 hutan, 1 kebun/sawah, 2 permukiman
export const USE_NAME = ['Hutan', 'Kebun & sawah', 'Permukiman'] as const
/** Runoff coefficient C (rational method). Typical textbook ranges: hutan 0,1–0,3; pertanian 0,3–0,5; kota padat 0,7–0,95. */
export const C_USE = [0.15, 0.4, 0.85]
export const C_URBAN_RESAPAN = 0.65
/** Overland flow speed (m/s) across one cell before the water reaches a channel. */
const V_OVERLAND = [0.08, 0.15, 0.45]

export type Scenario = { urban: [number, number, number] } // built-up fraction in hulu, tengah, hilir (0–1)
export function landUse(das: Das, sc: Scenario): Uint8Array {
  const n = das.w * das.h, u = new Uint8Array(n)
  for (let i = 0; i < n; i++) u[i] = das.urbanRank[i] < sc.urban[das.zone[i]] ? 2 : das.baseUse[i]
  return u
}

export type Rain = { mmPerHour: number; hours: number; where: 'semua' | 'hulu' | 'hilir' }
/** Rain weight 0–1 by place: “hulu” = Bogor–Puncak (south of ±6,45°S), “hilir” = Jakarta (north of ±6,30°S). */
export function rainWeight(das: Das, i: number, where: Rain['where']) {
  if (where === 'semua') return 1
  const lat = das.lat1 - (((i / das.w) | 0) + 0.5) * das.res
  const t = where === 'hulu' ? (-6.42 - lat) / 0.06 : (lat + 6.33) / 0.06
  return Math.max(0, Math.min(1, t + 0.5))
}

export type Measures = { resapan: boolean; bendungan: boolean; kanal: boolean }
/** Dry dams on the upper Ciliwung (Ciawi 6,05 juta m³ and Sukamahi 1,68 juta m³, completed 2022). */
export const DAMS = [
  { name: 'Bendungan Ciawi', lon: 106.866, lat: -6.663, storage: 6.05e6 },
  { name: 'Bendungan Sukamahi', lon: 106.853, lat: -6.675, storage: 1.68e6 },
]
const DAM_RELEASE = 30 // m³/s passed downstream through the bottom outlet (model value)

export type Sim = {
  tau: Float32Array           // hours from each cell to its outlet along the flow path
  series: Map<number, Float32Array> // per channel cell: discharge (m³/s) indexed by outlet time
  cap: Float32Array           // bankfull capacity (m³/s) per channel cell
  steps: number
}

/** Bankfull capacity grows with drainage area (hydraulic geometry); `kanal` widens the lower channels. */
export const capacity = (areaKm2: number, elevM: number, kanal: boolean) => 7 * Math.pow(areaKm2, 0.72) * (kanal && elevM < 25 ? 1.6 : 1)

/** Snap a place to the largest channel within a few cells. */
export function snapChannel(das: Das, lon: number, lat: number, r = 4) {
  const x0 = Math.floor((lon - das.lon0) / das.res), y0 = Math.floor((das.lat1 - lat) / das.res)
  let best = -1, ba = -1
  for (let y = y0 - r; y <= y0 + r; y++) for (let x = x0 - r; x <= x0 + r; x++) {
    if (x < 0 || y < 0 || x >= das.w || y >= das.h) continue
    const i = y * das.w + x
    if (das.isChan[i] && das.area[i] > ba) { ba = das.area[i]; best = i }
  }
  return best
}

export function simulate(das: Das, use: Uint8Array, rain: Rain, m: Measures): Sim {
  const n = das.w * das.h
  const tau = new Float32Array(n)
  // Travel time to the outlet, downstream cells first.
  for (let k = n - 1; k >= 0; k--) {
    const i = das.order[k]
    if (das.sea[i] || das.down[i] < 0) continue
    let v: number
    if (das.isChan[i]) v = Math.min(3, Math.max(0.8, 1.75 * Math.pow(das.slope[i] / 0.002, 0.25) * Math.pow(das.area[i] / 50, 0.08)))
    else v = V_OVERLAND[use[i]] * Math.min(2.5, Math.max(0.5, Math.pow(das.slope[i] / 0.02, 0.3)))
    tau[i] = tau[das.down[i]] + das.step[i] / v / 3600
  }
  const steps = Math.ceil((HORIZON + 30) / DT)
  const rainSteps = Math.max(1, Math.round(rain.hours / DT))
  // Impulses per channel cell: runoff (m³/s at full intensity) from every cell, binned by its outlet arrival time.
  const imp = new Map<number, Float32Array>()
  const get = (c: number) => { let a = imp.get(c); if (!a) { a = new Float32Array(steps); imp.set(c, a) } return a }
  for (let i = 0; i < n; i++) {
    if (das.sea[i]) continue
    const c = das.firstChan[i]
    if (c < 0) continue
    const wgt = rainWeight(das, i, rain.where)
    if (!wgt) continue
    const C = use[i] === 2 && m.resapan ? C_URBAN_RESAPAN : C_USE[use[i]]
    const bin = Math.floor((1 + tau[i]) / DT) // rain starts at t = 1 h
    if (bin < steps) get(c)[bin] += 0.278 * C * rain.mmPerHour * wgt * CELL_KM2
  }
  const dams = m.bendungan ? new Map(DAMS.map(d => [snapChannel(das, d.lon, d.lat, 3), d.storage])) : new Map<number, number>()
  const series = new Map<number, Float32Array>()
  // Channel cells, upstream first: own runoff as a block of the rain duration, plus everything from upstream channels.
  const upstream = new Map<number, number[]>()
  for (let k = 0; k < n; k++) {
    const i = das.order[k]
    if (!das.isChan[i]) continue
    const s = new Float32Array(steps)
    const a = imp.get(i)
    if (a) { let run = 0; for (let t = 0; t < steps; t++) { run += a[t] - (t >= rainSteps ? a[t - rainSteps] : 0); s[t] = run } }
    for (const u of upstream.get(i) ?? []) { const su = series.get(u)!; for (let t = 0; t < steps; t++) s[t] += su[t] }
    const store = dams.get(i)
    if (store !== undefined) {
      // Dry dam: passes up to DAM_RELEASE, stores the rest until full.
      let vol = 0
      for (let t = 0; t < steps; t++) {
        if (s[t] > DAM_RELEASE && vol < store) { const keep = Math.min(s[t] - DAM_RELEASE, (store - vol) / (DT * 3600)); vol += keep * DT * 3600; s[t] -= keep }
        else if (s[t] < DAM_RELEASE && vol > 0) { const out = Math.min(DAM_RELEASE - s[t], vol / (DT * 3600)); vol -= out * DT * 3600; s[t] += out }
      }
    }
    series.set(i, s)
    const d = das.down[i]
    if (d >= 0 && das.isChan[d]) { const l = upstream.get(d); if (l) l.push(i); else upstream.set(d, [i]) }
  }
  const cap = new Float32Array(n)
  for (let i = 0; i < n; i++) if (das.isChan[i]) cap[i] = capacity(das.area[i], das.elev[i], m.kanal)
  return { tau, series, cap, steps }
}

/** Discharge (m³/s) at channel cell c at time t (hours since the start). */
export function flowAt(sim: Sim, c: number, t: number) {
  const s = sim.series.get(c)
  if (!s) return 0
  const f = (t + sim.tau[c]) / DT, k = Math.floor(f)
  if (k < 0 || k + 1 >= s.length) return 0
  return s[k] + (s[k + 1] - s[k]) * (f - k)
}
/** Hydrograph at a gauge, one value per DT from t = 0 to HORIZON. */
export function hydrograph(sim: Sim, c: number) {
  return Array.from({ length: Math.round(HORIZON / DT) + 1 }, (_, k) => flowAt(sim, c, k * DT))
}

/** Flood depth (m) per cell at time t: overflowing channels spill onto nearby lower land (height above the river). */
export function floodDepth(das: Das, sim: Sim, t: number, out?: Float32Array) {
  const n = das.w * das.h, depth = out ?? new Float32Array(n)
  depth.fill(0)
  const mark = markBuf(n), stack = new Int32Array(441)
  for (const [c] of sim.series) {
    if (das.area[c] < 8) continue
    const q = flowAt(sim, c, t), cap = sim.cap[c]
    if (q <= cap) continue
    const h = Math.min(4, 1.4 * Math.pow(q / cap - 1, 0.6))
    const level = das.elev[c] + h
    const reach = Math.min(10, 2 + Math.round(h * 2.5))
    const cy = (c / das.w) | 0, cx = c - cy * das.w
    const id = ++markId.v
    let sp = 0
    stack[sp++] = c; mark[c] = id
    while (sp) {
      const i = stack[--sp], y = (i / das.w) | 0, x = i - y * das.w
      const d = level - das.elev[i]
      if (d <= 0.05) continue
      if (d > depth[i]) depth[i] = d
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const yy = y + dy, xx = x + dx
        if (yy < 0 || yy >= das.h || xx < 0 || xx >= das.w || Math.abs(yy - cy) > reach || Math.abs(xx - cx) > reach) continue
        const k = yy * das.w + xx
        if (mark[k] === id || das.sea[k]) continue
        mark[k] = id; stack[sp++] = k
      }
    }
  }
  return depth
}
let markArr: Int32Array | null = null
const markId = { v: 0 }
const markBuf = (n: number) => { if (!markArr || markArr.length !== n) { markArr = new Int32Array(n); markId.v = 0 } return markArr }

/** Tidal flooding (rob): land lower than the high-tide level that the sea can reach. Subsidence lowers the coast over the years. */
export function robDepth(das: Das, seaLevel: number, subsidenceCmYr: number, years: number, tanggul: boolean) {
  const n = das.w * das.h, depth = new Float32Array(n), ground = new Float32Array(n)
  for (let i = 0; i < n; i++) {
    const sink = subsidenceCmYr / 100 * years * Math.exp(-das.coastDist[i] / 6) // strongest near the coast
    ground[i] = das.elev[i] - sink + (tanggul && !das.sea[i] && das.coastDist[i] < 0.45 ? 4 : 0)
  }
  const q: number[] = [], seen = new Uint8Array(n)
  for (let i = 0; i < n; i++) if (das.sea[i]) { q.push(i); seen[i] = 1 }
  while (q.length) {
    const i = q.pop()!, y = (i / das.w) | 0, x = i - y * das.w
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const yy = y + dy, xx = x + dx
      if (yy < 0 || yy >= das.h || xx < 0 || xx >= das.w) continue
      const k = yy * das.w + xx
      if (seen[k] || ground[k] >= seaLevel) continue
      seen[k] = 1; depth[k] = seaLevel - ground[k]; q.push(k)
    }
  }
  return { depth, ground }
}

export const fmtHour = (h: number) => {
  const hh = Math.floor(h + 1e-6), mm = Math.round((h - hh) * 60)
  return mm ? `${hh} jam ${mm} menit` : `${hh} jam`
}
export const fmtQ = (q: number) => `${q < 10 ? q.toLocaleString('id-ID', { maximumFractionDigits: 1 }) : Math.round(q).toLocaleString('id-ID')} m³/detik`

// ── Gauges and places ───────────────────────────────────────────────────────
export type Gauge = { key: string; name: string; river: string; lon: number; lat: number; term: string }
export const GAUGES: Gauge[] = [
  { key: 'katulampa', name: 'Katulampa', river: 'Ciliwung', lon: 106.837, lat: -6.633, term: 'katulampa' },
  { key: 'depok', name: 'Depok', river: 'Ciliwung', lon: 106.832, lat: -6.40, term: 'posduga' },
  { key: 'manggarai', name: 'Manggarai', river: 'Ciliwung', lon: 106.848, lat: -6.209, term: 'manggarai' },
]

/** Basin (all cells draining through c). */
export function basinOf(das: Das, c: number) {
  const n = das.w * das.h, inside = new Uint8Array(n)
  inside[c] = 1
  for (let k = n - 1; k >= 0; k--) { const i = das.order[k]; if (das.down[i] >= 0 && inside[das.down[i]]) inside[i] = 1 }
  return inside
}
