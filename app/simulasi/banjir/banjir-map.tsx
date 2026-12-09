'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { useMapZoom, ZoomFrame, type Zoom } from '../map-zoom'
import type { Das } from './banjir-model'

type View = { lonMin: number; lonMax: number; latMin: number; latMax: number }
export const VIEWS = {
  das: { lonMin: 106.45, lonMax: 107.2, latMin: -6.85, latMax: -5.97 },
  ciliwung: { lonMin: 106.6, lonMax: 107.1, latMin: -6.8, latMax: -6.08 },
  hulu: { lonMin: 106.66, lonMax: 107.06, latMin: -6.82, latMax: -6.52 },
  jakarta: { lonMin: 106.66, lonMax: 107.04, latMin: -6.36, latMax: -6.06 },
  pesisir: { lonMin: 106.6, lonMax: 107.14, latMin: -6.24, latMax: -5.97 },
} satisfies Record<string, View>
export type ViewKey = keyof typeof VIEWS
export type MapTag = { term: string; label: string; lon: number; lat: number; tone?: 'quake' | 'info' | 'kon' | 'tra' | 'div' | 'volc' | 'plate' }
export type MapPoint = { name: string; lon: number; lat: number; kind: 'gauge' | 'city' | 'peak' | 'dam'; value?: string; level?: 'ok' | 'warn' | 'over'; term?: string }

const MAX_H = 720

// Relief colours by elevation (lowland green → hills tan → mountains brown/grey).
const STOPS: [number, [number, number, number]][] = [[-5, [166, 199, 150]], [10, [190, 214, 160]], [50, [214, 222, 168]], [150, [228, 221, 170]], [400, [214, 196, 150]], [900, [190, 166, 128]], [1600, [160, 140, 116]], [2400, [196, 190, 182]], [3100, [235, 233, 228]]]
function hypso(e: number) {
  if (e <= STOPS[0][0]) return STOPS[0][1]
  for (let k = 1; k < STOPS.length; k++) if (e <= STOPS[k][0]) {
    const [e0, c0] = STOPS[k - 1], [e1, c1] = STOPS[k], f = (e - e0) / (e1 - e0)
    return c0.map((v, i) => v + (c1[i] - v) * f)
  }
  return STOPS[STOPS.length - 1][1]
}
const USE_RGBA = [[34, 110, 60, 140], [170, 200, 90, 80], [214, 84, 72, 125]]

/**
 * Real terrain of Jabodetabek (SRTM elevation, ±280 m cells) with rivers derived from it. Optional layers: land use,
 * flood depth (m) or tidal flooding, a highlighted basin, and rivers coloured by how full they are.
 */
export function BanjirMap({ das, viewKey, use, flood, floodTone = 'river', basin, fill, points, tags, onTerm, resetKey = '' }: {
  das: Das | null; viewKey: ViewKey
  use: Uint8Array | null
  flood: Float32Array | null; floodTone?: 'river' | 'rob'
  basin: Uint8Array | null
  fill: ((c: number) => number) | null   // channel fullness Q/capacity, or null for plain blue rivers
  points: MapPoint[]; tags: MapTag[]; onTerm: (t: string) => void; resetKey?: string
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

  const reliefImg = useMemo(() => {
    if (!das || typeof document === 'undefined') return null
    const c = document.createElement('canvas'); c.width = das.w; c.height = das.h
    const ctx = c.getContext('2d')!, img = ctx.createImageData(das.w, das.h)
    for (let y = 0; y < das.h; y++) for (let x = 0; x < das.w; x++) {
      const i = y * das.w + x, k = i * 4
      if (das.sea[i]) { img.data[k] = 150; img.data[k + 1] = 194; img.data[k + 2] = 222; img.data[k + 3] = 255; continue }
      const e = das.elev[i]
      // Hillshade from the north-west.
      const ex = das.elev[y * das.w + Math.min(das.w - 1, x + 1)] - das.elev[y * das.w + Math.max(0, x - 1)]
      const ey = das.elev[Math.min(das.h - 1, y + 1) * das.w + x] - das.elev[Math.max(0, y - 1) * das.w + x]
      const shade = Math.max(0.55, Math.min(1.25, 1 + (-ex - ey) / 560 * 0.9))
      const [r, g, b] = hypso(e)
      img.data[k] = Math.min(255, r * shade); img.data[k + 1] = Math.min(255, g * shade); img.data[k + 2] = Math.min(255, b * shade); img.data[k + 3] = 255
    }
    ctx.putImageData(img, 0, 0)
    return c
  }, [das])

  const useImg = useMemo(() => {
    if (!das || !use || typeof document === 'undefined') return null
    const c = document.createElement('canvas'); c.width = das.w; c.height = das.h
    const ctx = c.getContext('2d')!, img = ctx.createImageData(das.w, das.h)
    for (let i = 0; i < use.length; i++) {
      if (das.sea[i]) continue
      const [r, g, b, a] = USE_RGBA[use[i]]
      img.data[i * 4] = r; img.data[i * 4 + 1] = g; img.data[i * 4 + 2] = b; img.data[i * 4 + 3] = a
    }
    ctx.putImageData(img, 0, 0)
    return c
  }, [das, use])

  const basinImg = useMemo(() => {
    if (!das || !basin || typeof document === 'undefined') return null
    const c = document.createElement('canvas'); c.width = das.w; c.height = das.h
    const ctx = c.getContext('2d')!, img = ctx.createImageData(das.w, das.h)
    for (let y = 0; y < das.h; y++) for (let x = 0; x < das.w; x++) {
      const i = y * das.w + x, k = i * 4
      if (basin[i]) { img.data[k] = 255; img.data[k + 1] = 255; img.data[k + 2] = 255; img.data[k + 3] = 0; continue }
      img.data[k + 3] = 110 // dim everything outside the basin
      const edge = (x > 0 && basin[i - 1]) || (x < das.w - 1 && basin[i + 1]) || (y > 0 && basin[i - das.w]) || (y < das.h - 1 && basin[i + das.w])
      if (edge) { img.data[k] = 27; img.data[k + 1] = 50; img.data[k + 2] = 43; img.data[k + 3] = 255 }
    }
    ctx.putImageData(img, 0, 0)
    return c
  }, [das, basin])

  const floodBuf = useRef<{ c: HTMLCanvasElement; ctx: CanvasRenderingContext2D; img: ImageData } | null>(null)

  const tf = useMemo(() => {
    const sx = width / (view.lonMax - view.lonMin), sy = height / (view.latMax - view.latMin)
    return { sx, sy, z: zoom as Zoom }
  }, [width, height, view, zoom])
  const pt = (lon: number, lat: number): [number, number] => [(lon - view.lonMin) * tf.sx * tf.z.k + tf.z.x, (view.latMax - lat) * tf.sy * tf.z.k + tf.z.y]

  useEffect(() => {
    const c = cv.current
    if (!c || !width || !das || !reliefImg) return
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    if (c.width !== width * dpr || c.height !== height * dpr) { c.width = width * dpr; c.height = height * dpr }
    const ctx = c.getContext('2d')!
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.fillStyle = '#96c2de'; ctx.fillRect(0, 0, width, height)
    const [x0, y0] = pt(das.lon0, das.lat1), [x1, y1] = pt(das.lon0 + das.w * das.res, das.lat1 - das.h * das.res)
    const r = [x0, y0, x1 - x0, y1 - y0] as const
    ctx.imageSmoothingEnabled = true
    ctx.drawImage(reliefImg, ...r)
    if (useImg) { ctx.imageSmoothingEnabled = false; ctx.drawImage(useImg, ...r); ctx.imageSmoothingEnabled = true }
    if (flood) {
      let fb = floodBuf.current
      if (!fb) { const fc = document.createElement('canvas'); fc.width = das.w; fc.height = das.h; const fx = fc.getContext('2d')!; fb = floodBuf.current = { c: fc, ctx: fx, img: fx.createImageData(das.w, das.h) } }
      const d = fb.img.data
      const [cr, cg, cb] = floodTone === 'rob' ? [20, 92, 160] : [28, 126, 214]
      for (let i = 0; i < flood.length; i++) {
        const v = flood[i], k = i * 4
        if (v <= 0) { d[k + 3] = 0; continue }
        d[k] = cr; d[k + 1] = cg; d[k + 2] = cb; d[k + 3] = Math.round(Math.min(235, 110 + v * 55))
      }
      fb.ctx.putImageData(fb.img, 0, 0)
      ctx.imageSmoothingEnabled = false; ctx.drawImage(fb.c, ...r); ctx.imageSmoothingEnabled = true
    }
    if (basinImg) { ctx.imageSmoothingEnabled = false; ctx.drawImage(basinImg, ...r); ctx.imageSmoothingEnabled = true }
    // Rivers: segment from each channel cell to the next one downstream.
    const pxPerCell = tf.sx * das.res * tf.z.k
    const minArea = pxPerCell > 7 ? 1.5 : pxPerCell > 3.5 ? 4 : 12
    ctx.lineCap = 'round'
    const cellXY = (i: number): [number, number] => { const y = (i / das.w) | 0, x = i - y * das.w; return pt(das.lon0 + (x + 0.5) * das.res, das.lat1 - (y + 0.5) * das.res) }
    for (let i = 0; i < das.isChan.length; i++) {
      if (!das.isChan[i] || das.area[i] < minArea) continue
      const d = das.down[i]
      const [ax, ay] = cellXY(i)
      if (ax < -20 || ax > width + 20 || ay < -20 || ay > height + 20) continue
      const [bx, by] = d >= 0 && !das.sea[d] ? cellXY(d) : [ax, ay]
      const lw = Math.min(5, 0.7 + Math.log10(das.area[i]) * 1.15) * Math.min(1.6, Math.max(0.8, pxPerCell / 4))
      let col = '#2f6fd0'
      if (fill) {
        const f = fill(i)
        col = f >= 1 ? '#e03131' : f >= 0.75 ? '#f08c00' : f >= 0.4 ? '#2f6fd0' : '#7aa7e0'
      }
      ctx.strokeStyle = col; ctx.lineWidth = lw
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke()
    }
  }, [das, reliefImg, useImg, basinImg, flood, floodTone, fill, width, height, tf]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <ZoomFrame controls={controls} hint={hint} zoomed={zoomed}>
      <div ref={scroller} className="sim-map-scroll bj-map-scroll">
        {width > 0 && (
          <div ref={mapEl} className="sim-map bj-map" data-zoomed={zoomed} data-dragging={dragging} style={{ width, height }}>
            <div className="sim-map-layer" style={layerStyle}>
              <canvas ref={cv} style={{ width, height }} role="img" aria-label="Peta relief Jabodetabek dari data ketinggian SRTM, dengan sungai hasil analisis aliran" />
              <svg className="sim-map-overlay" width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
                {points.map(p => {
                  const [x, y] = pt(p.lon, p.lat)
                  if (x < -20 || x > width + 20 || y < -20 || y > height + 20) return null
                  const right = x > width - 150
                  const label = p.value ? `${p.name} · ${p.value}` : p.name
                  return (
                    <g key={`${p.kind}-${p.name}`} transform={`translate(${x},${y})`} className={`bj-pt bj-pt--${p.kind}`} data-level={p.level}>
                      {p.kind === 'gauge' ? <rect x={-5} y={-5} width={10} height={10} rx={2} />
                        : p.kind === 'peak' ? <path d="M0,-7 L6,5 L-6,5 Z" />
                        : p.kind === 'dam' ? <rect x={-6} y={-3} width={12} height={6} rx={1} />
                        : <circle r={4} />}
                      <text x={right ? -9 : 9} y={4} textAnchor={right ? 'end' : 'start'} className="qk-station-name">{label}</text>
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
