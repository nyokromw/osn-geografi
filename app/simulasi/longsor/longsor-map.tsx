'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { useMapZoom, ZoomFrame, type Zoom } from '../map-zoom'
import { SLOPE_CLASSES, slopeClass, type Lereng } from './longsor-model'

type View = { lonMin: number; lonMax: number; latMin: number; latMax: number }
export const VIEWS = {
  semua: { lonMin: 106.88, lonMax: 107.2, latMin: -6.95, latMax: -6.62 },
  gede: { lonMin: 106.89, lonMax: 107.09, latMin: -6.85, latMax: -6.66 },
  puncak: { lonMin: 106.93, lonMax: 107.11, latMin: -6.78, latMax: -6.64 },
  cugenang: { lonMin: 106.98, lonMax: 107.18, latMin: -6.88, latMax: -6.72 },
} satisfies Record<string, View>
export type ViewKey = keyof typeof VIEWS
export type Layer = 'relief' | 'lereng' | 'fs'
export type MapTag = { term: string; label: string; lon: number; lat: number; tone?: 'quake' | 'info' | 'kon' | 'tra' | 'div' | 'volc' | 'plate' }
export type MapPoint = { name: string; lon: number; lat: number; kind: 'city' | 'peak' | 'quake' | 'pick' }

const MAX_H = 720
const STOPS: [number, [number, number, number]][] = [[100, [190, 214, 160]], [400, [220, 222, 168]], [800, [226, 212, 160]], [1300, [204, 184, 140]], [1900, [176, 154, 122]], [2500, [180, 170, 158]], [3050, [236, 234, 230]]]
function hypso(e: number) {
  if (e <= STOPS[0][0]) return STOPS[0][1]
  for (let k = 1; k < STOPS.length; k++) if (e <= STOPS[k][0]) {
    const [e0, c0] = STOPS[k - 1], [e1, c1] = STOPS[k], f = (e - e0) / (e1 - e0)
    return c0.map((v, i) => v + (c1[i] - v) * f)
  }
  return STOPS[STOPS.length - 1][1]
}
const hex = (h: string) => [1, 3, 5].map(k => parseInt(h.slice(k, k + 2), 16))
const CLASS_RGB = SLOPE_CLASSES.map(c => hex(c.tone))
export const FS_TONES = { runtuh: '#d6336c', kritis: '#f59f00', aman: '#69db7c', runout: '#7b4a26' }
const USE_RGBA = [[34, 110, 60, 120], [150, 196, 80, 70], [214, 84, 72, 70]]

/**
 * Real terrain of Puncak–Cipanas–Cianjur (SRTM elevation, ±66 m cells) with hillshade. Overlays: slope classes, or the
 * factor of safety of each cell with the runout path of failed material, plus an optional land-use tint.
 */
export function LongsorMap({ L, viewKey, layer, use, fs, runout, points, tags, onTerm, onPick, resetKey = '' }: {
  L: Lereng | null; viewKey: ViewKey; layer: Layer
  use: Uint8Array | null; fs: Float32Array | null; runout: Uint8Array | null
  points: MapPoint[]; tags: MapTag[]; onTerm: (t: string) => void
  onPick?: (i: number) => void; resetKey?: string
}) {
  const view = VIEWS[viewKey]
  const scroller = useRef<HTMLDivElement>(null)
  const mapEl = useRef<HTMLDivElement>(null)
  const cv = useRef<HTMLCanvasElement>(null)
  const [outer, setOuter] = useState(0)
  const aspect = (view.latMax - view.latMin) / (view.lonMax - view.lonMin)
  const width = outer ? Math.round(Math.max(Math.min(outer, MAX_H / aspect), Math.min(outer, 320))) : 0
  const height = Math.round(width * aspect)
  const { zoom, zoomed, dragging, hint, controls, layerStyle } = useMapZoom(mapEl, width, height, `${viewKey}|${resetKey}`)

  useEffect(() => {
    const el = scroller.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setOuter(Math.round(e.contentRect.width)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const blank = (L: Lereng) => {
    const c = document.createElement('canvas'); c.width = L.w; c.height = L.h
    const ctx = c.getContext('2d')!
    return { c, ctx, img: ctx.createImageData(L.w, L.h) }
  }

  const reliefImg = useMemo(() => {
    if (!L || typeof document === 'undefined') return null
    const { c, ctx, img } = blank(L)
    for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) {
      const i = y * L.w + x, k = i * 4
      const ex = L.elev[y * L.w + Math.min(L.w - 1, x + 1)] - L.elev[y * L.w + Math.max(0, x - 1)]
      const ey = L.elev[Math.min(L.h - 1, y + 1) * L.w + x] - L.elev[Math.max(0, y - 1) * L.w + x]
      const shade = Math.max(0.5, Math.min(1.3, 1 + (-ex - ey) / 260 * 0.9))
      const [r, g, b] = hypso(L.elev[i])
      img.data[k] = Math.min(255, r * shade); img.data[k + 1] = Math.min(255, g * shade); img.data[k + 2] = Math.min(255, b * shade); img.data[k + 3] = 255
    }
    ctx.putImageData(img, 0, 0)
    return c
  }, [L])

  const slopeImg = useMemo(() => {
    if (!L || layer !== 'lereng' || typeof document === 'undefined') return null
    const { c, ctx, img } = blank(L)
    for (let i = 0; i < L.slope.length; i++) {
      const [r, g, b] = CLASS_RGB[slopeClass(L.slope[i])]
      img.data[i * 4] = r; img.data[i * 4 + 1] = g; img.data[i * 4 + 2] = b; img.data[i * 4 + 3] = 175
    }
    ctx.putImageData(img, 0, 0)
    return c
  }, [L, layer])

  const useImg = useMemo(() => {
    if (!L || !use || typeof document === 'undefined') return null
    const { c, ctx, img } = blank(L)
    for (let i = 0; i < use.length; i++) {
      const [r, g, b, a] = USE_RGBA[use[i]]
      img.data[i * 4] = r; img.data[i * 4 + 1] = g; img.data[i * 4 + 2] = b; img.data[i * 4 + 3] = a
    }
    ctx.putImageData(img, 0, 0)
    return c
  }, [L, use])

  const fsBuf = useRef<{ c: HTMLCanvasElement; ctx: CanvasRenderingContext2D; img: ImageData } | null>(null)

  const tf = useMemo(() => {
    const sx = width / (view.lonMax - view.lonMin), sy = height / (view.latMax - view.latMin)
    return { sx, sy, z: zoom as Zoom }
  }, [width, height, view, zoom])
  const pt = (lon: number, lat: number): [number, number] => [(lon - view.lonMin) * tf.sx * tf.z.k + tf.z.x, (view.latMax - lat) * tf.sy * tf.z.k + tf.z.y]

  useEffect(() => {
    const c = cv.current
    if (!c || !width || !L || !reliefImg) return
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    if (c.width !== width * dpr || c.height !== height * dpr) { c.width = width * dpr; c.height = height * dpr }
    const ctx = c.getContext('2d')!
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.fillStyle = '#efefe9'; ctx.fillRect(0, 0, width, height)
    const [x0, y0] = pt(L.lon0, L.lat1), [x1, y1] = pt(L.lon0 + L.w * L.res, L.lat1 - L.h * L.res)
    const r = [x0, y0, x1 - x0, y1 - y0] as const
    ctx.imageSmoothingEnabled = true
    ctx.drawImage(reliefImg, ...r)
    ctx.imageSmoothingEnabled = false
    if (useImg) ctx.drawImage(useImg, ...r)
    if (slopeImg) ctx.drawImage(slopeImg, ...r)
    if (layer === 'fs' && fs) {
      let fb = fsBuf.current
      if (!fb) fb = fsBuf.current = blank(L)
      const d = fb.img.data
      const [rr, rg, rb] = hex(FS_TONES.runtuh), [kr, kg, kb] = hex(FS_TONES.kritis), [orr, org, orb] = hex(FS_TONES.runout)
      for (let i = 0; i < fs.length; i++) {
        const v = fs[i], k = i * 4
        if (v < 1) { d[k] = rr; d[k + 1] = rg; d[k + 2] = rb; d[k + 3] = 235 }
        else if (runout && runout[i]) { d[k] = orr; d[k + 1] = org; d[k + 2] = orb; d[k + 3] = 200 }
        else if (v < 1.5) { d[k] = kr; d[k + 1] = kg; d[k + 2] = kb; d[k + 3] = 170 }
        else d[k + 3] = 0
      }
      fb.ctx.putImageData(fb.img, 0, 0)
      ctx.drawImage(fb.c, ...r)
    }
    ctx.imageSmoothingEnabled = true
  }, [L, reliefImg, slopeImg, useImg, fs, runout, layer, width, height, tf]) // eslint-disable-line react-hooks/exhaustive-deps

  const down = useRef<{ x: number; y: number } | null>(null)
  const onClick = (e: React.MouseEvent) => {
    if (!onPick || !L || !mapEl.current) return
    const st = down.current
    if (st && Math.hypot(e.clientX - st.x, e.clientY - st.y) > 5) return
    if ((e.target as Element).closest('button')) return
    const b = mapEl.current.getBoundingClientRect()
    const lon = (e.clientX - b.left - tf.z.x) / (tf.sx * tf.z.k) + view.lonMin
    const lat = view.latMax - (e.clientY - b.top - tf.z.y) / (tf.sy * tf.z.k)
    const x = Math.floor((lon - L.lon0) / L.res), y = Math.floor((L.lat1 - lat) / L.res)
    if (x < 0 || y < 0 || x >= L.w || y >= L.h) return
    onPick(y * L.w + x)
  }

  return (
    <ZoomFrame controls={controls} hint={hint} zoomed={zoomed}>
      <div ref={scroller} className="sim-map-scroll bj-map-scroll">
        {width > 0 && (
          <div ref={mapEl} className="sim-map bj-map" data-zoomed={zoomed} data-dragging={dragging} data-pick={Boolean(onPick)} style={{ width, height }}
            onPointerDown={e => { down.current = { x: e.clientX, y: e.clientY } }} onClick={onClick}>
            <div className="sim-map-layer" style={layerStyle}>
              <canvas ref={cv} style={{ width, height }} role="img" aria-label="Peta relief Puncak–Cipanas–Cianjur dari data ketinggian SRTM" />
              <svg className="sim-map-overlay" width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
                {points.map(p => {
                  const [x, y] = pt(p.lon, p.lat)
                  if (x < -20 || x > width + 20 || y < -20 || y > height + 20) return null
                  const right = x > width - 150
                  return (
                    <g key={`${p.kind}-${p.name}`} transform={`translate(${x},${y})`} className={`bj-pt ls-pt--${p.kind}`}>
                      {p.kind === 'peak' ? <path d="M0,-7 L6,5 L-6,5 Z" />
                        : p.kind === 'quake' ? <path d="M0,-8 L2.4,-2.4 L8,0 L2.4,2.4 L0,8 L-2.4,2.4 L-8,0 L-2.4,-2.4 Z" />
                        : p.kind === 'pick' ? <circle r={6} />
                        : <circle r={4} />}
                      {p.name && <text x={right ? -9 : 9} y={4} textAnchor={right ? 'end' : 'start'} className="qk-station-name">{p.name}</text>}
                    </g>
                  )
                })}
              </svg>
              {tags.map(t => {
                const [x, y] = pt(t.lon, t.lat)
                if (x < -30 || x > width + 30 || y < -12 || y > height + 12) return null
                return (
                  <button key={`${t.term}-${t.lon}-${t.lat}`} type="button" className="sim-tag tec-tag" data-tone={t.tone ?? 'info'}
                    data-edge={x < 110 ? 'l' : x > width - 110 ? 'r' : undefined}
                    style={{ left: Math.max(4, Math.min(width - 4, x)), top: y }} onClick={() => onTerm(t.term)}>
                    {t.label}
                  </button>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </ZoomFrame>
  )
}
