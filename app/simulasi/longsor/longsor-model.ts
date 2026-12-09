// Slope stability model for Lab Longsor: real terrain of Puncak–Cipanas–Cianjur (SRTM via AWS Terrain Tiles, ±66 m cells),
// slope from the elevation, infinite-slope factor of safety with soil wetness (SINMAP-style) and earthquake shaking.

export type Lereng = {
  lon0: number; lat1: number; res: number; w: number; h: number
  elev: Float32Array          // m
  slope: Float32Array         // degrees
  down: Int32Array            // downstream cell, −1 = off the map
  sca: Float32Array           // specific catchment area a (m² per m contour width)
  baseUse: Uint8Array         // 0 hutan, 1 kebun teh & campuran, 2 ladang & permukiman
  openRank: Float32Array      // 0–1 order in which hutan/kebun on slopes > 15% below 1.800 m is cleared in the scenario
}

let promise: Promise<Lereng> | null = null
export function loadLereng(): Promise<Lereng> {
  if (!promise) promise = fetch('/data/lereng-puncak.json').then(r => r.json()).then(build)
  return promise
}

const b64 = (s: string) => { const bin = atob(s), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u }

function build(j: { lon0: number; lat1: number; res: number; w: number; h: number; nb: [number, number][]; elev: string; dir: string }): Lereng {
  const { w, h, res } = j, n = w * h
  const eb = b64(j.elev), dir = b64(j.dir), dv = new DataView(eb.buffer)
  const elev = new Float32Array(n)
  for (let i = 0; i < n; i++) elev[i] = dv.getInt16(i * 2, true) / 10
  const kx = res * 111320 * Math.cos(6.8 * Math.PI / 180), ky = res * 110600
  // Slope (Horn's method).
  const slope = new Float32Array(n)
  const E = (x: number, y: number) => elev[Math.min(h - 1, Math.max(0, y)) * w + Math.min(w - 1, Math.max(0, x))]
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const gx = ((E(x + 1, y - 1) + 2 * E(x + 1, y) + E(x + 1, y + 1)) - (E(x - 1, y - 1) + 2 * E(x - 1, y) + E(x - 1, y + 1))) / (8 * kx)
    const gy = ((E(x - 1, y + 1) + 2 * E(x, y + 1) + E(x + 1, y + 1)) - (E(x - 1, y - 1) + 2 * E(x, y - 1) + E(x + 1, y - 1))) / (8 * ky)
    slope[y * w + x] = Math.atan(Math.hypot(gx, gy)) * 180 / Math.PI
  }
  const down = new Int32Array(n).fill(-1)
  for (let i = 0; i < n; i++) {
    const d = dir[i]
    if (d > 7) continue
    const y = (i / w) | 0, x = i - y * w, [dy, dx] = j.nb[d], yy = y + dy, xx = x + dx
    if (yy >= 0 && yy < h && xx >= 0 && xx < w) down[i] = yy * w + xx
  }
  // Upslope area by topological order, then specific catchment area a = area / cell width.
  const indeg = new Int32Array(n)
  for (let i = 0; i < n; i++) if (down[i] >= 0) indeg[down[i]]++
  const order = new Int32Array(n); let head = 0, tail = 0
  for (let i = 0; i < n; i++) if (!indeg[i]) order[tail++] = i
  while (head < tail) { const i = order[head++], d = down[i]; if (d >= 0 && --indeg[d] === 0) order[tail++] = d }
  const cellA = kx * ky, area = new Float32Array(n)
  for (let k = 0; k < n; k++) { const i = order[k]; area[i] += cellA; if (down[i] >= 0) area[down[i]] += area[i] }
  const sca = new Float32Array(n)
  const width = Math.sqrt(cellA)
  for (let i = 0; i < n; i++) sca[i] = area[i] / width
  // Land use: forest in the national park on the upper slopes, tea and mixed gardens in the middle, fields and villages below.
  const baseUse = new Uint8Array(n), score = new Float32Array(n), noise = smoothNoise(w, h)
  for (let i = 0; i < n; i++) {
    const e = elev[i]
    baseUse[i] = e >= 1500 ? 0 : e >= 950 && slope[i] > 8 ? 1 : 2
    score[i] = baseUse[i] === 2 || slope[i] <= 15 || e >= 1800 ? 99 : -e / 1500 + noise[i] * 0.9
  }
  const ids: number[] = []
  for (let i = 0; i < n; i++) if (score[i] < 99) ids.push(i)
  ids.sort((a, b) => score[a] - score[b])
  const openRank = new Float32Array(n).fill(2)
  ids.forEach((id, r) => { openRank[id] = (r + 0.5) / ids.length })
  return { lon0: j.lon0, lat1: j.lat1, res, w, h, elev, slope, down, sca, baseUse, openRank }
}

function smoothNoise(w: number, h: number) {
  let s = 7654321
  const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647 }
  const out = new Float32Array(w * h)
  for (const [cell, amp] of [[40, 0.65], [12, 0.35]] as const) {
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

// ── Slope classes (SK Menteri Pertanian No. 837/1980) ───────────────────────
export const SLOPE_CLASSES = [
  { max: 8, name: 'Datar', tone: '#e6f0c8' },
  { max: 15, name: 'Landai', tone: '#c8e196' },
  { max: 25, name: 'Agak curam', tone: '#fadc78' },
  { max: 45, name: 'Curam', tone: '#f09646' },
  { max: Infinity, name: 'Sangat curam', tone: '#c83228' },
] as const
export const pctOf = (deg: number) => Math.tan(deg * Math.PI / 180) * 100
export const degOf = (pct: number) => Math.atan(pct / 100) * 180 / Math.PI
export const slopeClass = (deg: number) => SLOPE_CLASSES.findIndex(c => pctOf(deg) < c.max)

// ── Factor of safety ────────────────────────────────────────────────────────
export const USE_NAME = ['Hutan', 'Kebun teh & campuran', 'Ladang, vila & permukiman'] as const
/** Root cohesion (kPa) by land use: model values in the range reported for tropical forest, plantations and bare soil. */
export const ROOT_C = [8, 3, 0.5]
export const SOIL = { c: 4, phi: 30, gamma: 18, gammaW: 9.81, z: 2 } // kPa, degrees, kN/m³, kN/m³, m

/** Infinite-slope factor of safety with water table at fraction m of the soil depth and horizontal shaking k (in g). */
export function factorOfSafety(slopeDeg: number, m: number, k: number, rootC: number) {
  const t = slopeDeg * Math.PI / 180, cos = Math.cos(t), sin = Math.sin(t)
  const { c, phi, gamma, gammaW, z } = SOIL
  const sigma = gamma * z * cos * (cos - k * sin)
  const tau = gamma * z * cos * (sin + k * cos)
  const u = m * gammaW * z * cos * cos
  if (tau <= 1e-6) return 99
  return (c + rootC + Math.max(0, sigma - u) * Math.tan(phi * Math.PI / 180)) / tau
}

/** Wetness levels: steady recharge-to-transmissivity ratio R/T (1/m), SINMAP-style. */
export const WETNESS = [
  { name: 'Kemarau', rt: 0 },
  { name: 'Hujan biasa', rt: 1 / 6000 },
  { name: 'Hujan lebat', rt: 1 / 1500 },
  { name: 'Hujan lebat berhari-hari', rt: 1 / 500 },
  { name: 'Hujan ekstrem', rt: 1 / 180 },
] as const
export const wetnessOf = (L: Lereng, i: number, rt: number) => Math.min(1, rt * L.sca[i] / Math.max(0.05, Math.sin(L.slope[i] * Math.PI / 180)))

export type Params = { wet: number; quake: number; opened: number } // wetness level index, k (g), share of slope forest/gardens cleared
export function landUse(L: Lereng, opened: number) {
  const u = new Uint8Array(L.w * L.h)
  for (let i = 0; i < u.length; i++) u[i] = L.openRank[i] < opened ? 2 : L.baseUse[i]
  return u
}
export function stability(L: Lereng, use: Uint8Array, p: Params) {
  const n = L.w * L.h, fs = new Float32Array(n), rt = WETNESS[p.wet].rt
  for (let i = 0; i < n; i++) fs[i] = L.slope[i] < 5 ? 99 : factorOfSafety(L.slope[i], wetnessOf(L, i, rt), p.quake, ROOT_C[use[i]])
  return fs
}
/** Runout of failed material: follow the flow path downhill until the ground flattens (< 10°) or 80 cells. */
export function runout(L: Lereng, fs: Float32Array) {
  const n = L.w * L.h, hit = new Uint8Array(n)
  for (let i = 0; i < n; i++) {
    if (fs[i] >= 1) continue
    let c = L.down[i], k = 0
    while (c >= 0 && k++ < 80 && !hit[c]) {
      if (fs[c] >= 1) hit[c] = 1
      if (L.slope[c] < 10) break
      c = L.down[c]
    }
  }
  return hit
}
export const cellKm2 = (L: Lereng) => (L.res * 111.32 * Math.cos(6.8 * Math.PI / 180)) * (L.res * 110.6)
