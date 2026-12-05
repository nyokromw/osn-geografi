'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { geoEquirectangular, geoPath, type GeoProjection } from 'd3-geo'
import { feature } from 'topojson-client'
import type { Topology, GeometryCollection } from 'topojson-specification'
import type { Feature, FeatureCollection, LineString } from 'geojson'
import { useMapZoom, ZoomFrame, type Zoom } from '../map-zoom'

export type BoundaryKind = 'divergen' | 'konvergen' | 'transform'
export type Layers = { plates: boolean; bounds: boolean; quakes: boolean; volcanoes: boolean }
export type View = { lonMin: number; lonMax: number; latMin: number; latMax: number }
export type MapTag = { term: string; label: string; lon: number; lat: number; tone?: 'plate' | 'div' | 'kon' | 'tra' | 'quake' | 'volc' | 'info' }

export const VIEWS = {
  dunia: { lonMin: 20, lonMax: 380, latMin: -62, latMax: 78 },
  indonesia: { lonMin: 91, lonMax: 143, latMin: -13, latMax: 9 },
} satisfies Record<string, View>
export type ViewKey = keyof typeof VIEWS

/** PB2002 step classes grouped into the three textbook boundary types. */
const KIND: Record<string, BoundaryKind> = { OSR: 'divergen', CRB: 'divergen', SUB: 'konvergen', OCB: 'konvergen', CCB: 'konvergen', OTF: 'transform', CTF: 'transform' }
export const KIND_COLOR: Record<BoundaryKind, string> = { divergen: '#e8590c', konvergen: '#c2255c', transform: '#0b7a6f' }
const PLATE_COLORS = ['#e9dcc4', '#d9e6d3', '#dde3ef', '#efe0d6', '#e4dcea', '#d8e8e6', '#ece6c8', '#e6d6d6']

/** Earthquake depth classes: shallow < 70 km, intermediate 70–300 km, deep > 300 km. */
export const depthColor = (d: number) => (d < 70 ? '#d6336c' : d < 300 ? '#f08c00' : '#1c7ed6')

export type Volcano = { name: string; lon: number; lat: number; term?: string }
// Main Indonesian volcanoes, positions rounded to ~0.05°.
export const VOLCANOES: Volcano[] = [
  { name: 'Sinabung', lon: 98.39, lat: 3.17 }, { name: 'Toba (kaldera)', lon: 98.83, lat: 2.6, term: 'toba' }, { name: 'Marapi', lon: 100.47, lat: -0.38 },
  { name: 'Kerinci', lon: 101.26, lat: -1.7 }, { name: 'Dempo', lon: 103.13, lat: -4.03 }, { name: 'Krakatau', lon: 105.42, lat: -6.1, term: 'krakatau' },
  { name: 'Tangkuban Parahu', lon: 107.6, lat: -6.77 }, { name: 'Papandayan', lon: 107.73, lat: -7.32 }, { name: 'Galunggung', lon: 108.06, lat: -7.25 },
  { name: 'Merapi', lon: 110.45, lat: -7.54, term: 'merapi' }, { name: 'Kelud', lon: 112.31, lat: -7.93 }, { name: 'Semeru', lon: 112.92, lat: -8.11 },
  { name: 'Bromo', lon: 112.95, lat: -7.94 }, { name: 'Ijen', lon: 114.24, lat: -8.06 }, { name: 'Agung', lon: 115.51, lat: -8.34 },
  { name: 'Batur', lon: 115.38, lat: -8.24 }, { name: 'Rinjani', lon: 116.47, lat: -8.42 }, { name: 'Tambora', lon: 118.0, lat: -8.25, term: 'tambora' },
  { name: 'Sangeang Api', lon: 119.07, lat: -8.2 }, { name: 'Lewotobi', lon: 122.78, lat: -8.54 }, { name: 'Ili Lewotolok', lon: 123.51, lat: -8.27 },
  { name: 'Banda Api', lon: 129.87, lat: -4.53 }, { name: 'Lokon', lon: 124.79, lat: 1.36 }, { name: 'Soputan', lon: 124.73, lat: 1.11 },
  { name: 'Karangetang', lon: 125.4, lat: 2.78 }, { name: 'Ruang', lon: 125.37, lat: 2.3 }, { name: 'Gamalama', lon: 127.33, lat: 0.8 }, { name: 'Ibu', lon: 127.63, lat: 1.49 },
]

type Data = {
  land: FeatureCollection
  plates: FeatureCollection
  bounds: { kind: BoundaryKind; v: number; f: Feature<LineString> }[]
  quakes: [number, number, number, number, number][]
}
let dataPromise: Promise<Data> | null = null
function loadData() {
  dataPromise ??= Promise.all([
    fetch('/data/countries-50m.json').then(r => r.json()),
    fetch('/data/pb2002-lempeng.json').then(r => r.json()),
    fetch('/data/pb2002-batas.json').then(r => r.json()),
    fetch('/data/usgs-gempa-m55.json').then(r => r.json()),
  ]).then(([topo, plates, bounds, quakes]: [Topology, FeatureCollection, { t: string; v: number; c: [number, number][] }[], Data['quakes']]) => ({
    land: feature(topo, topo.objects.countries as GeometryCollection) as unknown as FeatureCollection,
    plates,
    bounds: bounds.map(b => ({ kind: KIND[b.t] ?? 'konvergen', v: b.v, f: { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: b.c } } as Feature<LineString> })),
    quakes,
  }))
  return dataPromise
}

function makeProjection(view: View, width: number, height: number, z: Zoom): GeoProjection {
  const lonSpan = view.lonMax - view.lonMin
  const scale = width / (lonSpan * Math.PI / 180)
  return geoEquirectangular()
    .rotate([-(view.lonMin + view.lonMax) / 2, 0])
    .scale(scale * z.k)
    .translate([width / 2 * z.k + z.x, scale * view.latMax * Math.PI / 180 * z.k + z.y])
    .clipExtent([[0, 0], [width, height]])
}

export function TectonicMap({ viewKey, layers, focus, minMag, tags, onTerm, onStats, resetKey = '' }: {
  viewKey: ViewKey; layers: Layers; focus: BoundaryKind | 'all'; minMag: number; tags: MapTag[]; onTerm: (t: string) => void; resetKey?: string
  onStats?: (s: { shown: number }) => void
}) {
  const view = VIEWS[viewKey]
  const scroller = useRef<HTMLDivElement>(null)
  const base = useRef<HTMLCanvasElement>(null)
  const dots = useRef<HTMLCanvasElement>(null)
  const [outer, setOuter] = useState(0)
  const [data, setData] = useState<Data | null>(null)
  const [probe, setProbe] = useState<{ x: number; y: number; q: Data['quakes'][number] | null; plate: string | null } | null>(null)
  const width = outer ? Math.max(720, outer) : 0
  const height = Math.round(width * (view.latMax - view.latMin) / (view.lonMax - view.lonMin))
  const mapEl = useRef<HTMLDivElement>(null)
  const { zoom, zoomed, dragging, hint, controls, layerStyle } = useMapZoom(mapEl, width, height, `${viewKey}|${resetKey}`)
  const projection = useMemo(() => (width ? makeProjection(view, width, height, zoom) : null), [view, width, height, zoom])

  useEffect(() => {
    let active = true
    loadData().then(d => { if (active) setData(d) }).catch(() => { /* map stays empty */ })
    return () => { active = false }
  }, [])
  useEffect(() => {
    const el = scroller.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setOuter(Math.round(e.contentRect.width)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // Basemap: ocean, PB2002 plates (tinted), Natural Earth land.
  useEffect(() => {
    const canvas = base.current
    if (!canvas || !projection || !data) return
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    canvas.width = width * dpr; canvas.height = height * dpr
    const ctx = canvas.getContext('2d')!
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.fillStyle = '#c9dce4'; ctx.fillRect(0, 0, width, height)
    const path = geoPath(projection, ctx)
    if (layers.plates) {
      data.plates.features.forEach((f, i) => {
        ctx.beginPath(); path(f)
        ctx.fillStyle = PLATE_COLORS[i % PLATE_COLORS.length]; ctx.globalAlpha = 0.55; ctx.fill(); ctx.globalAlpha = 1
      })
    }
    ctx.beginPath(); path(data.land)
    ctx.fillStyle = layers.plates ? 'rgba(236,228,211,.72)' : '#ece4d3'; ctx.fill()
    ctx.lineWidth = 0.6; ctx.strokeStyle = 'rgba(27,50,43,.45)'; ctx.stroke()
  }, [projection, data, layers.plates, width, height])

  // Earthquakes, small first so the big ones stay on top.
  const visibleQuakes = useMemo(() => (data ? data.quakes.filter(q => q[3] >= minMag).sort((a, b) => a[3] - b[3]) : []), [data, minMag])
  useEffect(() => { onStats?.({ shown: layers.quakes ? visibleQuakes.length : 0 }) }, [visibleQuakes, layers.quakes]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const canvas = dots.current
    if (!canvas || !projection) return
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    canvas.width = width * dpr; canvas.height = height * dpr
    const ctx = canvas.getContext('2d')!
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, width, height)
    if (!layers.quakes) return
    const k = (viewKey === 'indonesia' ? 1.7 : 1) * Math.min(2.5, Math.sqrt(zoom.k))
    for (const q of visibleQuakes) {
      const p = projection([q[0], q[1]])
      if (!p || p[0] < 0 || p[0] > width || p[1] < 0 || p[1] > height) continue
      const r = Math.max(1.1, (q[3] - 5) * 1.6) * k
      ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, Math.PI * 2)
      ctx.fillStyle = depthColor(q[2]); ctx.globalAlpha = 0.62; ctx.fill()
      if (q[3] >= 7.5) { ctx.globalAlpha = 0.9; ctx.lineWidth = 1; ctx.strokeStyle = '#fff'; ctx.stroke() }
    }
    ctx.globalAlpha = 1
  }, [projection, visibleQuakes, layers.quakes, width, height, viewKey, zoom.k])

  const boundPaths = useMemo(() => {
    if (!projection || !data) return null
    const path = geoPath(projection)
    const out: Record<BoundaryKind, string> = { divergen: '', konvergen: '', transform: '' }
    for (const b of data.bounds) out[b.kind] += path(b.f) ?? ''
    return out
  }, [projection, data])

  const point = (lon: number, lat: number) => projection?.([lon, lat]) ?? [-99, -99]

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!projection || !data) return
    if (dragging) { setProbe(null); return }
    const r = e.currentTarget.getBoundingClientRect()
    const x = e.clientX - r.left, y = e.clientY - r.top
    let best: Data['quakes'][number] | null = null, bd = 49
    if (layers.quakes) for (const q of visibleQuakes) {
      const p = projection([q[0], q[1]]); if (!p) continue
      const d = (p[0] - x) ** 2 + (p[1] - y) ** 2
      if (d < bd) { bd = d; best = q }
    }
    setProbe({ x, y, q: best, plate: null })
  }

  return (
    <ZoomFrame controls={controls} hint={hint} zoomed={zoomed}>
    <div ref={scroller} className="sim-map-scroll">
      {width > 0 && (
        <div ref={mapEl} className="sim-map" data-zoomed={zoomed} data-dragging={dragging} style={{ width, height }} onPointerMove={onMove} onPointerDown={onMove} onPointerLeave={() => setProbe(null)}>
          <div className="sim-map-layer" style={layerStyle}>
          <canvas ref={base} style={{ width, height }} role="img"
            aria-label={viewKey === 'dunia' ? 'Peta dunia Natural Earth dengan lempeng dan batas lempeng PB2002' : 'Peta Indonesia dengan batas lempeng, gempa, dan gunung api'} />
          <svg className="sim-map-overlay" width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
            {layers.bounds && boundPaths && (Object.keys(boundPaths) as BoundaryKind[]).map(k => (
              <path key={k} d={boundPaths[k]} className="tec-bound" data-kind={k}
                data-dim={focus !== 'all' && focus !== k} stroke={KIND_COLOR[k]} />
            ))}
          </svg>
          <canvas ref={dots} style={{ width, height }} aria-hidden="true" />
          <svg className="sim-map-overlay" width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
            {layers.volcanoes && VOLCANOES.map(v => {
              const [x, y] = point(v.lon, v.lat)
              const s = (viewKey === 'indonesia' ? 6 : 3) * Math.min(2, Math.sqrt(zoom.k))
              if (x < -10 || x > width + 10 || y < -10 || y > height + 10) return null
              return <path key={v.name} className="tec-volc" d={`M${x},${y - s} L${x + s},${y + s * 0.8} L${x - s},${y + s * 0.8} Z`} />
            })}
          </svg>
          {tags.map(t => {
            const [x, y] = point(t.lon, t.lat)
            if (x < -30 || x > width + 30 || y < -12 || y > height + 12) return null
            return (
              <button key={`${t.term}-${t.lon}-${t.lat}`} type="button" className="sim-tag tec-tag" data-tone={t.tone ?? 'info'}
                data-edge={x < 110 ? 'l' : x > width - 110 ? 'r' : undefined}
                style={{ left: Math.max(4, Math.min(width - 4, x)), top: y }} onClick={() => onTerm(t.term)} onPointerMove={e => e.stopPropagation()}>
                {t.label}
              </button>
            )
          })}
          </div>
          {probe?.q && (
            <div className="sim-probe" style={{ left: Math.min(probe.x + 14, width - 190), top: Math.max(probe.y - 80, 6) }}>
              <strong>Gempa M{probe.q[3].toFixed(1)} · {probe.q[4]}</strong>
              <span>Kedalaman {probe.q[2]} km ({probe.q[2] < 70 ? 'dangkal' : probe.q[2] < 300 ? 'menengah' : 'dalam'})</span>
              <span>{Math.abs(probe.q[1]).toFixed(1)}°{probe.q[1] < 0 ? 'LS' : 'LU'}, {Math.abs(probe.q[0]).toFixed(1)}°{probe.q[0] < 0 ? 'BB' : 'BT'}</span>
            </div>
          )}
        </div>
      )}
    </div>
    </ZoomFrame>
  )
}

export { loadData as loadTectonicData }
