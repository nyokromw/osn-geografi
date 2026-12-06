'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { geoEquirectangular, geoPath, type GeoProjection } from 'd3-geo'
import { loadTectonicData } from '../lempeng/tectonic-map'
import { useMapZoom, ZoomFrame, type Zoom } from '../map-zoom'
import { fmtMin, loadGrid, nearestSea, type Grid, type GridName, type Place, type Source } from './tsunami-model'

type View = { lonMin: number; lonMax: number; latMin: number; latMax: number }
export const VIEWS = {
  hindia: { lonMin: 40, lonMax: 130, latMin: -30, latMax: 25 },
  indonesia: { lonMin: 94, lonMax: 142, latMin: -12, latMax: 8 },
  jawa: { lonMin: 103.5, lonMax: 112.5, latMin: -10.6, latMax: -5 },
  sunda: { lonMin: 104.2, lonMax: 107.4, latMin: -7.2, latMax: -5.0 },
} satisfies Record<string, View>
export type ViewKey = keyof typeof VIEWS
export type MapTag = { term: string; label: string; lon: number; lat: number; tone?: 'quake' | 'info' | 'kon' | 'tra' | 'div' | 'volc' | 'plate' }

type Land = Awaited<ReturnType<typeof loadTectonicData>>

function makeProjection(view: View, width: number, height: number, z: Zoom): GeoProjection {
  const scale = width / ((view.lonMax - view.lonMin) * Math.PI / 180)
  return geoEquirectangular()
    .rotate([-(view.lonMin + view.lonMax) / 2, 0])
    .scale(scale * z.k)
    .translate([width / 2 * z.k + z.x, scale * view.latMax * Math.PI / 180 * z.k + z.y])
    .clipExtent([[-10, -10], [width + 10, height + 10]])
}

// Ocean colours by depth band (index 1 = 0–200 m … 12 = > 10.000 m).
const BATHY = ['#000', '#d3e9f1', '#b4d7e6', '#9cc8de', '#86b9d5', '#72aacb', '#609bc1', '#518cb5', '#447ea9', '#39719c', '#30658f', '#285a82', '#214f75']
const rgb = (hex: string) => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16))

/**
 * Real basemap (Natural Earth land over Natural Earth bathymetry) with the tsunami spreading according to the
 * travel-time field T (minutes). Clicking the sea can place a new earthquake.
 */
export function TsunamiMap({ viewKey, gridName, T, time, frontBand, isoStep, showBathy, source, places, tags, onTerm, onPick, resetKey = '' }: {
  viewKey: ViewKey; gridName: GridName; T: Float32Array | null; time: number; frontBand: number; isoStep: number | null; showBathy: boolean
  source: Source | null; places: (Place & { arrival?: number })[]; tags: MapTag[]; onTerm: (t: string) => void
  onPick?: (lon: number, lat: number, sea: boolean) => void; resetKey?: string
}) {
  const view = VIEWS[viewKey]
  const scroller = useRef<HTMLDivElement>(null)
  const mapEl = useRef<HTMLDivElement>(null)
  const seaCv = useRef<HTMLCanvasElement>(null)
  const waveCv = useRef<HTMLCanvasElement>(null)
  const landCv = useRef<HTMLCanvasElement>(null)
  const [outer, setOuter] = useState(0)
  const [land, setLand] = useState<Land | null>(null)
  const [grid, setGrid] = useState<Grid | null>(null)
  const width = outer ? Math.max(720, outer) : 0
  const height = Math.round(width * (view.latMax - view.latMin) / (view.lonMax - view.lonMin))
  const { zoom, zoomed, dragging, hint, controls, layerStyle } = useMapZoom(mapEl, width, height, `${viewKey}|${resetKey}`)
  const projection = useMemo(() => (width ? makeProjection(view, width, height, zoom) : null), [view, width, height, zoom])

  useEffect(() => {
    let active = true
    loadTectonicData().then(d => { if (active) setLand(d) }).catch(() => { /* sea still renders */ })
    return () => { active = false }
  }, [])
  useEffect(() => {
    let active = true
    loadGrid(gridName).then(g => { if (active) setGrid(g) })
    return () => { active = false }
  }, [gridName])
  useEffect(() => {
    const el = scroller.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setOuter(Math.round(e.contentRect.width)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // Offscreen images at grid resolution.
  const bathyImg = useMemo(() => {
    if (!grid || typeof document === 'undefined') return null
    const c = document.createElement('canvas'); c.width = grid.w; c.height = grid.h
    const ctx = c.getContext('2d')!, img = ctx.createImageData(grid.w, grid.h)
    const cols = BATHY.map(rgb)
    for (let i = 0; i < grid.depth.length; i++) {
      const d = grid.depth[i]
      if (!d) continue
      const [r, g, b] = cols[d]
      img.data[i * 4] = r; img.data[i * 4 + 1] = g; img.data[i * 4 + 2] = b; img.data[i * 4 + 3] = 255
    }
    ctx.putImageData(img, 0, 0)
    return c
  }, [grid])

  const isoImg = useMemo(() => {
    if (!grid || !T || !isoStep || typeof document === 'undefined') return null
    const c = document.createElement('canvas'); c.width = grid.w; c.height = grid.h
    const ctx = c.getContext('2d')!, img = ctx.createImageData(grid.w, grid.h)
    for (let y = 0; y < grid.h - 1; y++) for (let x = 0; x < grid.w - 1; x++) {
      const i = y * grid.w + x, a = T[i]
      if (!Number.isFinite(a)) continue
      const band = Math.floor(a / isoStep)
      const r = T[i + 1], b = T[i + grid.w]
      if ((Number.isFinite(r) && Math.floor(r / isoStep) !== band) || (Number.isFinite(b) && Math.floor(b / isoStep) !== band)) {
        img.data[i * 4] = 27; img.data[i * 4 + 1] = 50; img.data[i * 4 + 2] = 43; img.data[i * 4 + 3] = grid.depth[i] === 1 ? 95 : 200 // fainter on the shelf, where lines crowd
      }
    }
    ctx.putImageData(img, 0, 0)
    return c
  }, [grid, T, isoStep])

  const gridRect = (g: Grid) => {
    if (!projection) return null
    const [x0, y0] = projection([g.lon0, g.lat1])!, [x1, y1] = projection([g.lon0 + g.w * g.res, g.lat1 - g.h * g.res])!
    return [x0, y0, x1 - x0, y1 - y0] as const
  }
  const setup = (cv: HTMLCanvasElement | null) => {
    if (!cv) return null
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    if (cv.width !== width * dpr || cv.height !== height * dpr) { cv.width = width * dpr; cv.height = height * dpr }
    const ctx = cv.getContext('2d')!
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, width, height)
    return ctx
  }

  useEffect(() => {
    const ctx = setup(seaCv.current)
    if (!ctx) return
    ctx.fillStyle = '#9cc8de'; ctx.fillRect(0, 0, width, height)
    if (grid && bathyImg) {
      const r = gridRect(grid)!
      if (showBathy) { ctx.imageSmoothingEnabled = true; ctx.drawImage(bathyImg, ...r) } else { ctx.fillStyle = '#b4d7e6'; ctx.fillRect(0, 0, width, height) }
    }
  }, [projection, grid, bathyImg, showBathy, width, height]) // eslint-disable-line react-hooks/exhaustive-deps

  // Wave field at the current time: bright front band, faint area the wave has already crossed.
  const waveBuf = useRef<{ w: number; h: number; c: HTMLCanvasElement; ctx: CanvasRenderingContext2D; img: ImageData } | null>(null)
  useEffect(() => {
    const ctx = setup(waveCv.current)
    if (!ctx || !grid || !T) return
    let waveImg = waveBuf.current
    if (!waveImg || waveImg.w !== grid.w || waveImg.h !== grid.h) {
      const c = document.createElement('canvas'); c.width = grid.w; c.height = grid.h
      const cx = c.getContext('2d')!
      waveImg = waveBuf.current = { w: grid.w, h: grid.h, c, ctx: cx, img: cx.createImageData(grid.w, grid.h) }
    }
    const d = waveImg.img.data
    for (let i = 0; i < T.length; i++) {
      const a = time - T[i], k = i * 4
      if (!(a >= 0)) { d[k + 3] = 0; continue }
      if (a < frontBand) { d[k] = 214; d[k + 1] = 51; d[k + 2] = 108; d[k + 3] = Math.round(235 - 90 * a / frontBand) }
      else { d[k] = 240; d[k + 1] = 140; d[k + 2] = 0; d[k + 3] = 55 }
    }
    waveImg.ctx.putImageData(waveImg.img, 0, 0)
    const r = gridRect(grid)!
    ctx.imageSmoothingEnabled = true; ctx.drawImage(waveImg.c, ...r)
    if (isoImg) ctx.drawImage(isoImg, ...r)
  }, [projection, grid, T, time, frontBand, isoImg, width, height]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const ctx = setup(landCv.current)
    if (!ctx || !projection || !land) return
    const p = geoPath(projection, ctx)
    ctx.beginPath(); p(land.land)
    ctx.fillStyle = '#ece4d3'; ctx.fill()
    ctx.lineWidth = 0.6; ctx.strokeStyle = 'rgba(27,50,43,.5)'; ctx.stroke()
  }, [projection, land, width, height]) // eslint-disable-line react-hooks/exhaustive-deps

  const pt = (lon: number, lat: number) => projection?.([lon, lat]) ?? [-99, -99]
  const inside = (x: number, y: number, m = 20) => x > -m && x < width + m && y > -m && y < height + m
  const rupture = source && source.line.length > 1 ? `M${source.line.map(([lo, la]) => pt(lo, la).map(v => v.toFixed(1)).join(',')).join('L')}` : ''
  const epi = source ? pt(...source.line[source.line.length > 1 ? 1 : 0]) : null

  const down = useRef<{ x: number; y: number } | null>(null)
  const onClick = (e: React.MouseEvent) => {
    if (!onPick || !projection || !grid || !mapEl.current) return
    const st = down.current
    if (st && Math.hypot(e.clientX - st.x, e.clientY - st.y) > 5) return
    if ((e.target as Element).closest('button')) return
    const r = mapEl.current.getBoundingClientRect()
    const ll = projection.invert?.([e.clientX - r.left, e.clientY - r.top])
    if (!ll) return
    const i = nearestSea(grid, ll[0], ll[1], 0)
    onPick(ll[0], ll[1], i >= 0)
  }

  return (
    <ZoomFrame controls={controls} hint={hint} zoomed={zoomed}>
      <div ref={scroller} className="sim-map-scroll">
        {width > 0 && (
          <div ref={mapEl} className="sim-map" data-zoomed={zoomed} data-dragging={dragging} data-pick={Boolean(onPick)} style={{ width, height }}
            onPointerDown={e => { down.current = { x: e.clientX, y: e.clientY } }} onClick={onClick}>
            <div className="sim-map-layer" style={layerStyle}>
              <canvas ref={seaCv} style={{ width, height }} role="img" aria-label="Peta batimetri Natural Earth: makin gelap makin dalam" />
              <canvas ref={waveCv} className="ts-layer" style={{ width, height }} aria-hidden="true" />
              <canvas ref={landCv} className="ts-layer" style={{ width, height }} aria-hidden="true" />
              <svg className="sim-map-overlay" width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
                {rupture && <path d={rupture} className="ts-rupture" />}
                {epi && inside(epi[0], epi[1]) && (
                  <path transform={`translate(${epi[0]},${epi[1]})`} className="qk-epi"
                    d="M0,-11 L3,-3.5 L11,-3.4 L4.7,1.6 L7,9.5 L0,4.8 L-7,9.5 L-4.7,1.6 L-11,-3.4 L-3,-3.5 Z" />
                )}
                {places.map(p => {
                  const [x, y] = pt(p.lon, p.lat)
                  if (!inside(x, y)) return null
                  const hit = p.arrival !== undefined && Number.isFinite(p.arrival) && time >= p.arrival
                  const label = p.arrival === undefined ? p.name : `${p.name} · ${fmtMin(p.arrival)}`
                  const right = p.side === 'l' || x > width - 170
                  return (
                    <g key={p.name} transform={`translate(${x},${y})`}>
                      <circle r={hit ? 6 : 4.5} className="ts-place" data-hit={hit} />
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
