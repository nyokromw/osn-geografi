'use client'

import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { geoEquirectangular, geoPath } from 'd3-geo'
import { feature, mesh } from 'topojson-client'
import type { Topology, GeometryCollection } from 'topojson-specification'
import type { FeatureCollection, MultiLineString } from 'geojson'
import { VIEWS, impacts, itczLat, itczMean, sst, sstAnomaly, wind, type ClimateState, type View } from './climate-model'
import type { TermKey } from './glossary'
import { useMapZoom, ZoomFrame } from '../map-zoom'

export type Layers = { cells: boolean; pressure: boolean; sst: boolean; anomaly: boolean; wind: boolean; itcz: boolean; impacts: boolean }
export type ViewKey = keyof typeof VIEWS
/** A clickable label on the map that opens a glossary pop-up. */
export type MapTag = { term: TermKey; label: string; lon: number; lat: number; tone?: 'high' | 'low' | 'wind' | 'cell' | 'info' }

const MIN_WIDTH = 720
const STRIP = 104

type Stop = [number, [number, number, number]]
const hex = (h: string): [number, number, number] => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]
const ABS: Stop[] = [[-2, hex('#1d3b5c')], [10, hex('#2f6d9c')], [21, hex('#5fa2c6')], [24.5, hex('#9fd0c8')], [26.5, hex('#e9e3a6')], [28, hex('#f3ad62')], [29.3, hex('#dd5a33')], [30.6, hex('#9c2424')]]
const ANOM: Stop[] = [[-2.5, hex('#21508f')], [-1.2, hex('#76a6d6')], [-0.3, hex('#eef0ea')], [0.3, hex('#eef0ea')], [1.2, hex('#ef9a72')], [2.5, hex('#ad2a2a')]]
export const CELL_COLORS = { hadley: '#f5cf9f', ferrel: '#bfdcc4', polar: '#bcd3ec' }
const BANDS: Stop[] = [[0, hex(CELL_COLORS.hadley)], [28, hex(CELL_COLORS.hadley)], [32, hex(CELL_COLORS.ferrel)], [58, hex(CELL_COLORS.ferrel)], [62, hex(CELL_COLORS.polar)], [90, hex(CELL_COLORS.polar)]]
function ramp(stops: Stop[], v: number) {
  if (v <= stops[0][0]) return stops[0][1]
  for (let i = 1; i < stops.length; i++) {
    if (v <= stops[i][0]) {
      const [a, ca] = stops[i - 1], [b, cb] = stops[i]
      const t = (v - a) / (b - a)
      return [0, 1, 2].map(k => ca[k] + (cb[k] - ca[k]) * t) as [number, number, number]
    }
  }
  return stops[stops.length - 1][1]
}
export const legendGradient = (anomaly: boolean) => {
  const stops = anomaly ? ANOM : ABS.slice(2)
  const [lo, hi] = [stops[0][0], stops[stops.length - 1][0]]
  return `linear-gradient(90deg, ${stops.map(([v, c]) => `rgb(${c.join(',')}) ${((v - lo) / (hi - lo) * 100).toFixed(0)}%`).join(', ')})`
}

type World = { land: FeatureCollection; borders: MultiLineString }
let worldPromise: Promise<World> | null = null
function loadWorld() {
  worldPromise ??= fetch('/data/countries-50m.json').then(r => r.json()).then((topo: Topology) => {
    const countries = topo.objects.countries as GeometryCollection
    return { land: feature(topo, countries) as unknown as FeatureCollection, borders: mesh(topo, countries, (a, b) => a !== b) }
  })
  return worldPromise
}

const fmtLon = (lon: number) => { const l = ((lon + 540) % 360) - 180; return `${Math.abs(l).toFixed(0)}°${l < 0 ? 'BB' : 'BT'}` }
const fmtLat = (lat: number) => `${Math.abs(lat).toFixed(0)}°${lat < 0 ? 'LS' : 'LU'}`
const press = (e: KeyboardEvent, run: () => void) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); run() } }

export function ClimateMap({ viewKey, state, layers, animate, tags, onTerm, showIod = false, resetKey = '' }: {
  showIod?: boolean; resetKey?: string; viewKey: ViewKey; state: ClimateState; layers: Layers; animate: boolean; tags: MapTag[]; onTerm: (t: TermKey) => void
}) {
  const view: View = VIEWS[viewKey]
  const lonSpan = view.lonMax - view.lonMin, latSpan = view.latMax - view.latMin
  const strip = viewKey === 'global' ? STRIP : 0
  const scroller = useRef<HTMLDivElement>(null)
  const base = useRef<HTMLCanvasElement>(null)
  const flow = useRef<HTMLCanvasElement>(null)
  const [outer, setOuter] = useState(0)
  const [world, setWorld] = useState<World | null>(null)
  const [probe, setProbe] = useState<{ x: number; y: number; lon: number; lat: number } | null>(null)
  const width = outer ? Math.max(MIN_WIDTH, outer - strip) : 0
  const height = Math.round(width * latSpan / lonSpan)
  const mapEl = useRef<HTMLDivElement>(null)
  const { zoom, zoomed, dragging, hint, controls, layerStyle } = useMapZoom(mapEl, width, height, `${viewKey}|${resetKey}`)
  const xOf = (lon: number) => (lon - view.lonMin) / lonSpan * width * zoom.k + zoom.x
  const yOf = (lat: number) => (view.latMax - lat) / latSpan * height * zoom.k + zoom.y
  const live = useRef({ state, layers, animate, zoom })
  useEffect(() => { live.current = { state, layers, animate, zoom } })

  useEffect(() => {
    let active = true
    loadWorld().then(w => { if (active) setWorld(w) }).catch(() => { /* overlays still render without the basemap */ })
    return () => { active = false }
  }, [])

  useEffect(() => {
    const el = scroller.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => setOuter(Math.round(entry.contentRect.width)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // Ocean colouring (cell bands, SST or anomaly) as a small raster, rebuilt only when the model changes.
  const raster = useMemo(() => {
    if (!width || typeof document === 'undefined') return null
    const res = viewKey === 'global' ? 1 : 2
    const cols = lonSpan * res, rows = latSpan * res
    const raster = document.createElement('canvas')
    raster.width = cols; raster.height = rows
    const rctx = raster.getContext('2d')!
    const img = rctx.createImageData(cols, rows)
    for (let j = 0; j < rows; j++) {
      const lat = view.latMax - (j + 0.5) / res
      for (let i = 0; i < cols; i++) {
        const lon = view.lonMin + (i + 0.5) / res
        const c = layers.cells ? ramp(BANDS, Math.abs(lat))
          : !layers.sst ? hex('#cfe0e6')
            : layers.anomaly ? ramp(ANOM, sstAnomaly(lon, lat, state)) : ramp(ABS, sst(lon, lat, state))
        const o = (j * cols + i) * 4
        img.data[o] = c[0]; img.data[o + 1] = c[1]; img.data[o + 2] = c[2]; img.data[o + 3] = 255
      }
    }
    rctx.putImageData(img, 0, 0)
    return raster
  }, [width, state, layers.cells, layers.sst, layers.anomaly, viewKey, view, lonSpan, latSpan])

  // Base layer: the ocean raster, then Natural Earth land and borders, drawn at the current zoom.
  useEffect(() => {
    const canvas = base.current
    if (!canvas || !width || !raster) return
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    canvas.width = width * dpr; canvas.height = height * dpr
    const ctx = canvas.getContext('2d')!
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    const { k, x: zx, y: zy } = zoom
    const xs = (lon: number) => (lon - view.lonMin) / lonSpan * width * k + zx
    const ys = (lat: number) => (view.latMax - lat) / latSpan * height * k + zy
    ctx.imageSmoothingEnabled = true
    ctx.drawImage(raster, zx, zy, width * k, height * k)

    if (world) {
      const projection = geoEquirectangular().rotate([-(view.lonMin + view.lonMax) / 2, 0])
        .scale(width / (lonSpan * Math.PI / 180) * k).translate([width / 2 * k + zx, height / 2 * k + zy])
      const path = geoPath(projection, ctx)
      ctx.beginPath(); path(world.land)
      ctx.fillStyle = layers.cells ? 'rgba(244,239,228,.82)' : '#ece4d3'; ctx.fill()
      ctx.lineWidth = 0.8; ctx.strokeStyle = 'rgba(27,50,43,.55)'; ctx.stroke()
      ctx.beginPath(); path(world.borders)
      ctx.lineWidth = 0.5; ctx.strokeStyle = 'rgba(27,50,43,.22)'; ctx.stroke()
    }

    ctx.setLineDash([4, 5]); ctx.lineWidth = 1
    ctx.font = '600 11px system-ui, sans-serif'
    const lines: [number, string][] = viewKey === 'global' ? [[0, 'Khatulistiwa 0°']] : [[0, 'Khatulistiwa'], [23.44, 'Garis balik utara'], [-23.44, 'Garis balik selatan']]
    for (const [lat, label] of lines) {
      const y = ys(lat)
      ctx.strokeStyle = lat === 0 ? 'rgba(27,50,43,.55)' : 'rgba(27,50,43,.28)'
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke()
      ctx.fillStyle = 'rgba(27,50,43,.8)'; ctx.fillText(label, Math.max(6, xs(view.lonMin + 14)), y - 4)
    }
    ctx.setLineDash([])
  }, [width, height, world, raster, zoom, layers.cells, viewKey, view, lonSpan, latSpan])

  // Wind layer: particles advected by the model wind, leaving short fading trails.
  useEffect(() => {
    const canvas = flow.current
    if (!canvas || !width) return
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    canvas.width = width * dpr; canvas.height = height * dpr
    const ctx = canvas.getContext('2d')!
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    const xs = (lon: number) => { const z = live.current.zoom; return (lon - view.lonMin) / lonSpan * width * z.k + z.x }
    const ys = (lat: number) => { const z = live.current.zoom; return (view.latMax - lat) / latSpan * height * z.k + z.y }
    // Longitude/latitude box currently on screen, so particles stay dense when zoomed in.
    const visible = () => {
      const z = live.current.zoom
      const lon0 = view.lonMin + (-z.x / z.k) / width * lonSpan, lon1 = view.lonMin + ((width - z.x) / z.k) / width * lonSpan
      const lat1 = view.latMax - (-z.y / z.k) / height * latSpan, lat0 = view.latMax - ((height - z.y) / z.k) / height * latSpan
      return { lon0, lon1, lat0, lat1 }
    }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const count = Math.round((width < 900 ? 800 : 1500) * (viewKey === 'global' ? 1.3 : 1))
    const spawn = () => {
      const v = visible()
      return { lon: v.lon0 + Math.random() * (v.lon1 - v.lon0), lat: v.lat0 + Math.random() * (v.lat1 - v.lat0), age: Math.floor(Math.random() * 120) }
    }
    const particles = Array.from({ length: count }, spawn)
    const step = viewKey === 'global' ? 7 : 6

    const drawArrows = () => {
      ctx.clearRect(0, 0, width, height)
      if (!live.current.layers.wind) return
      ctx.strokeStyle = 'rgba(16,37,30,.8)'; ctx.fillStyle = 'rgba(16,37,30,.8)'; ctx.lineWidth = 1.3
      const zk = live.current.zoom.k, gs = step / zk, box = visible()
      for (let lat = view.latMax - 4 / zk; lat > view.latMin; lat -= gs) {
        if (lat > box.lat1 + gs || lat < box.lat0 - gs) continue
        for (let lon = view.lonMin + 4 / zk; lon < view.lonMax; lon += gs + 1 / zk) {
          if (lon < box.lon0 - gs || lon > box.lon1 + gs) continue
          const [u, v] = wind(lon, lat, live.current.state)
          const sp = Math.hypot(u, v)
          if (sp < 0.6) continue
          const x = xs(lon), y = ys(lat)
          const len = Math.min(20, 4 + sp * 2), dx = u / sp * len, dy = -v / sp * len
          ctx.beginPath(); ctx.moveTo(x - dx / 2, y - dy / 2); ctx.lineTo(x + dx / 2, y + dy / 2); ctx.stroke()
          const a = Math.atan2(dy, dx)
          ctx.beginPath(); ctx.moveTo(x + dx / 2, y + dy / 2)
          ctx.lineTo(x + dx / 2 - 5 * Math.cos(a - 0.5), y + dy / 2 - 5 * Math.sin(a - 0.5))
          ctx.lineTo(x + dx / 2 - 5 * Math.cos(a + 0.5), y + dy / 2 - 5 * Math.sin(a + 0.5))
          ctx.fill()
        }
      }
    }

    let raf = 0
    let lastStatic = ''
    const frame = () => {
      raf = requestAnimationFrame(frame)
      const { state: s, layers: l, animate: run } = live.current
      if (reduced || !run) {
        const key = JSON.stringify([s, l.wind, live.current.zoom])
        if (key !== lastStatic) { lastStatic = key; drawArrows() }
        return
      }
      lastStatic = ''
      ctx.globalCompositeOperation = 'destination-out'
      ctx.fillStyle = 'rgba(0,0,0,.075)'
      ctx.fillRect(0, 0, width, height)
      ctx.globalCompositeOperation = 'source-over'
      if (!l.wind) { ctx.clearRect(0, 0, width, height); return }
      ctx.lineWidth = 1.15
      ctx.strokeStyle = 'rgba(14,32,26,.78)'
      ctx.beginPath()
      const k = (viewKey === 'global' ? 0.03 : 0.022) / live.current.zoom.k
      const vis = visible()
      for (const p of particles) {
        const [u, v] = wind(p.lon, p.lat, s)
        const x0 = xs(p.lon), y0 = ys(p.lat)
        p.lon += u * k / Math.max(0.35, Math.cos(p.lat * Math.PI / 180))
        p.lat += v * k
        p.age++
        if (p.age > 150 || p.lon < Math.max(view.lonMin, vis.lon0) || p.lon > Math.min(view.lonMax, vis.lon1) || p.lat < Math.max(view.latMin, vis.lat0) || p.lat > Math.min(view.latMax, vis.lat1) || Math.hypot(u, v) < 0.3) {
          Object.assign(p, spawn(), { age: 0 })
          continue
        }
        ctx.moveTo(x0, y0); ctx.lineTo(xs(p.lon), ys(p.lat))
      }
      ctx.stroke()
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [width, height, viewKey, view, lonSpan, latSpan])

  const itczPath = useMemo(() => {
    if (!width) return ''
    const pts: string[] = []
    for (let lon = view.lonMin; lon <= view.lonMax; lon += Math.max(0.5, 2 / zoom.k)) {
      pts.push(`${((lon - view.lonMin) / lonSpan * width * zoom.k + zoom.x).toFixed(1)},${((view.latMax - itczLat(lon, state.month)) / latSpan * height * zoom.k + zoom.y).toFixed(1)}`)
    }
    return 'M' + pts.join(' L')
  }, [width, height, state.month, view, lonSpan, latSpan, zoom])

  const box = (lon0: number, lon1: number, lat0: number, lat1: number) => ({ x: xOf(lon0), y: yOf(lat1), width: xOf(lon1) - xOf(lon0), height: yOf(lat0) - yOf(lat1) })
  const probeInfo = probe && (() => {
    const [u, v] = wind(probe.lon, probe.lat, state)
    return { t: sst(probe.lon, probe.lat, state), a: sstAnomaly(probe.lon, probe.lat, state), sp: Math.hypot(u, v), u, v }
  })()
  const windDir = (u: number, v: number) => {
    const from = (Math.atan2(-u, -v) * 180 / Math.PI + 360) % 360
    return ['utara', 'timur laut', 'timur', 'tenggara', 'selatan', 'barat daya', 'barat', 'barat laut'][Math.round(from / 45) % 8]
  }

  return (
    <ZoomFrame controls={controls} hint={hint} zoomed={zoomed}>
    <div ref={scroller} className="sim-map-scroll">
      {width > 0 && <div className="sim-map-row" style={{ width: width + strip }}>
        {strip > 0 && <CellStrip height={height} yOf={yOf} itcz={itczMean(state.month)} onTerm={onTerm} />}
        <div ref={mapEl} className="sim-map" data-zoomed={zoomed} data-dragging={dragging} style={{ width, height }}
          onPointerMove={e => {
            if (dragging) { setProbe(null); return }
            const r = e.currentTarget.getBoundingClientRect()
            const x = e.clientX - r.left, y = e.clientY - r.top
            setProbe({ x, y, lon: view.lonMin + (x - zoom.x) / zoom.k / width * lonSpan, lat: view.latMax - (y - zoom.y) / zoom.k / height * latSpan })
          }}
          onPointerLeave={() => setProbe(null)}>
          <div className="sim-map-layer" style={layerStyle}>
          <canvas ref={base} style={{ width, height }} role="img"
            aria-label={viewKey === 'global' ? 'Peta dunia Natural Earth dengan sabuk sel Hadley, Ferrel, dan Polar' : 'Peta Samudra Hindia dan Pasifik tropis dari Natural Earth, diwarnai suhu muka laut model'} />
          <canvas ref={flow} style={{ width, height }} aria-hidden="true" />
          <svg className="sim-map-overlay" width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
            {layers.pressure && [30, -30, 60, -60].map(lat => (
              <line key={lat} className="sim-belt" data-p={Math.abs(lat) === 30 ? 'T' : 'R'} x1={0} x2={width} y1={yOf(lat)} y2={yOf(lat)} />
            ))}
            {layers.anomaly && layers.sst && !layers.cells && <g className="sim-region">
              <rect {...box(190, 240, -5, 5)} /><text x={xOf(191)} y={yOf(5) - 5}>Niño 3.4</text>
              {showIod && <>
                <rect {...box(50, 70, -10, 10)} /><text x={xOf(51)} y={yOf(10) - 5}>Kutub barat IOD</text>
                <rect {...box(90, 110, -10, 0)} /><text x={xOf(91)} y={yOf(-10) + 14}>Kutub timur IOD</text>
              </>}
            </g>}
            {layers.itcz && <path className="sim-itcz" d={itczPath} />}
            {layers.impacts && impacts(state).map(p => {
              const x = xOf(p.lon), y = yOf(p.lat)
              const tone = p.rain > 0 ? 'wet' : p.rain < 0 ? 'dry' : 'normal'
              const flip = x > width - 170
              return (
                <g key={p.key} className="sim-impact" data-tone={tone} transform={`translate(${x},${y})`}>
                  <circle r={6 + Math.abs(p.rain) * 3} />
                  <circle r={2.6} className="sim-impact-dot" />
                  <text x={flip ? -10 : 10} y={4} textAnchor={flip ? 'end' : 'start'}>{p.name.split(' (')[0]}{p.rain > 0 ? ' ▲ basah' : p.rain < 0 ? ' ▼ kering' : ''}</text>
                </g>
              )
            })}
          </svg>
          {tags.filter(t => { const x = xOf(t.lon), y = yOf(t.lat); return x > -30 && x < width + 30 && y > -12 && y < height + 12 }).map(t => (
            <button key={`${t.term}-${t.lon}-${t.lat}`} type="button" className="sim-tag" data-tone={t.tone ?? 'info'}
              style={{ left: xOf(t.lon), top: yOf(t.lat) }} onClick={() => onTerm(t.term)}
              onPointerMove={e => e.stopPropagation()}>
              {t.label}
            </button>
          ))}
          </div>
          {probe && probeInfo && (
            <div className="sim-probe" style={{ left: Math.min(probe.x + 14, width - 190), top: Math.max(probe.y - 80, 6) }}>
              <strong>{fmtLat(probe.lat)}, {fmtLon(probe.lon)}</strong>
              <span>Angin dari {windDir(probeInfo.u, probeInfo.v)}, {probeInfo.sp < 1.5 ? 'lemah' : probeInfo.sp < 5 ? 'sedang' : 'kuat'}</span>
              <span>Suhu laut ≈ {probeInfo.t.toFixed(1)}°C{probeInfo.a ? ` (${probeInfo.a > 0 ? '+' : ''}${probeInfo.a.toFixed(1)})` : ''}</span>
            </div>
          )}
        </div>
      </div>}
    </div>
    </ZoomFrame>
  )
}

/** Side view of the three cells, aligned to the map's latitudes: altitude runs from the map edge (surface) to the left (top of the troposphere). */
function CellStrip({ height, yOf, itcz, onTerm }: { height: number; yOf: (lat: number) => number; itcz: number; onTerm: (t: TermKey) => void }) {
  const surface = STRIP - 8, top = 16
  const cells: { rise: number; sink: number; term: TermKey; name: string; color: string }[] = [
    { rise: 60, sink: 90, term: 'polar', name: 'Polar', color: '#2b5c9e' },
    { rise: 60, sink: 30, term: 'ferrel', name: 'Ferrel', color: '#2f6f5a' },
    { rise: itcz, sink: 30, term: 'hadley', name: 'Hadley', color: '#c0392b' },
    { rise: itcz, sink: -30, term: 'hadley', name: 'Hadley', color: '#c0392b' },
    { rise: -60, sink: -30, term: 'ferrel', name: 'Ferrel', color: '#2f6f5a' },
    { rise: -60, sink: -90, term: 'polar', name: 'Polar', color: '#2b5c9e' },
  ]
  return (
    <svg className="sim-strip" width={STRIP} height={height} viewBox={`0 0 ${STRIP} ${height}`}>
      <title>Penampang sel sirkulasi; klik nama sel untuk penjelasan</title>
      <rect x={surface} y={0} width={8} height={height} className="sim-ground" />
      {cells.map((c, i) => {
        const y1 = yOf(Math.max(-75, Math.min(75, c.rise))), y2 = yOf(Math.max(-75, Math.min(75, c.sink)))
        const mid = (y1 + y2) / 2
        return (
          <g key={i} className="sim-strip-cell" role="button" tabIndex={0} aria-label={`Sel ${c.name}: penjelasan`}
            onClick={() => onTerm(c.term)} onKeyDown={e => press(e, () => onTerm(c.term))}>
            <path d={`M${surface - 4},${y1} L${top},${y1} L${top},${y2} L${surface - 4},${y2} Z`} stroke={c.color} />
            <rect x={top + 6} y={mid - 10} width={surface - top - 16} height={20} rx={10} fill="#fffefa" stroke={c.color} />
            <text x={(top + surface) / 2 - 2} y={mid + 4} textAnchor="middle" fill={c.color}>{c.name}</text>
          </g>
        )
      })}
      <text className="sim-strip-axis" x={top} y={10}>↑ atas</text>
      <text className="sim-strip-axis" x={surface - 2} y={height - 4} textAnchor="end">permukaan</text>
    </svg>
  )
}
