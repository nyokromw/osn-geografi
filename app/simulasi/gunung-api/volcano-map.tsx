'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { geoCircle, geoEquirectangular, geoPath, type GeoProjection } from 'd3-geo'
import { loadTectonicData, VOLCANOES } from '../lempeng/tectonic-map'
import { useMapZoom, ZoomFrame, type Zoom } from '../map-zoom'
import { WORLD_VOLCANOES, destination } from './volcano-model'

type View = { lonMin: number; lonMax: number; latMin: number; latMax: number }
export const VIEWS = {
  indonesia: { lonMin: 94, lonMax: 142, latMin: -11.5, latMax: 7.5 },
  jawa: { lonMin: 105, lonMax: 116.5, latMin: -9.4, latMax: -5.4 },
  merapi: { lonMin: 109.95, lonMax: 110.95, latMin: -7.95, latMax: -7.15 },
  dunia: { lonMin: 20, lonMax: 380, latMin: -62, latMax: 78 },
} satisfies Record<string, View>
export type ViewKey = keyof typeof VIEWS
export type MapTag = { term: string; label: string; lon: number; lat: number; tone?: 'quake' | 'info' | 'kon' | 'tra' | 'div' | 'volc' | 'plate' }
export type Ring = { lon: number; lat: number; km: number; label: string; color: string }
export type Plume = { lon: number; lat: number; bearing: number; km: number; width: number }
export type Place = { name: string; lon: number; lat: number }

type Land = Awaited<ReturnType<typeof loadTectonicData>>
const ALL = [...VOLCANOES, ...WORLD_VOLCANOES]

function makeProjection(view: View, width: number, height: number, z: Zoom): GeoProjection {
  const scale = width / ((view.lonMax - view.lonMin) * Math.PI / 180)
  return geoEquirectangular()
    .rotate([-(view.lonMin + view.lonMax) / 2, 0])
    .scale(scale * z.k)
    .translate([width / 2 * z.k + z.x, scale * view.latMax * Math.PI / 180 * z.k + z.y])
    .clipExtent([[-60, -60], [width + 60, height + 60]])
}

const ring = (lon: number, lat: number, km: number) => geoCircle().center([lon, lat]).radius(km / 111.195).precision(0.2)()

/**
 * Real basemap (Natural Earth) with PB2002 plate boundaries and active volcanoes, plus hazard overlays:
 * danger-zone rings (true circles on the globe) and a downwind ash plume.
 */
export function VolcanoMap({ viewKey, highlight, rings, plume, places, tags, onTerm, resetKey = '' }: {
  viewKey: ViewKey; highlight: string[]; rings: Ring[]; plume?: Plume; places: Place[]
  tags: MapTag[]; onTerm: (t: string) => void; resetKey?: string
}) {
  const view = VIEWS[viewKey]
  const scroller = useRef<HTMLDivElement>(null)
  const mapEl = useRef<HTMLDivElement>(null)
  const base = useRef<HTMLCanvasElement>(null)
  const [outer, setOuter] = useState(0)
  const [land, setLand] = useState<Land | null>(null)
  const width = outer ? Math.max(720, outer) : 0
  const height = Math.round(width * (view.latMax - view.latMin) / (view.lonMax - view.lonMin))
  const { zoom, zoomed, dragging, hint, controls, layerStyle } = useMapZoom(mapEl, width, height, `${viewKey}|${resetKey}`)
  const projection = useMemo(() => (width ? makeProjection(view, width, height, zoom) : null), [view, width, height, zoom])
  const path = useMemo(() => (projection ? geoPath(projection) : null), [projection])

  useEffect(() => {
    let active = true
    loadTectonicData().then(d => { if (active) setLand(d) }).catch(() => { /* overlays still render */ })
    return () => { active = false }
  }, [])
  useEffect(() => {
    const el = scroller.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setOuter(Math.round(e.contentRect.width)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    const canvas = base.current
    if (!canvas || !projection || !land) return
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    canvas.width = width * dpr; canvas.height = height * dpr
    const ctx = canvas.getContext('2d')!
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.fillStyle = '#cfe1e8'; ctx.fillRect(0, 0, width, height)
    const p = geoPath(projection, ctx)
    ctx.beginPath(); p(land.land)
    ctx.fillStyle = '#ece4d3'; ctx.fill()
    ctx.lineWidth = 0.6; ctx.strokeStyle = 'rgba(27,50,43,.45)'; ctx.stroke()
  }, [projection, land, width, height])

  const bounds = useMemo(() => (path && land ? land.bounds.map(b => path(b.f) ?? '').join('') : ''), [path, land])
  const pt = (lon: number, lat: number) => projection?.([lon, lat]) ?? [-99, -99]
  const inside = (x: number, y: number, m = 20) => x > -m && x < width + m && y > -m && y < height + m
  const k = Math.sqrt(zoom.k)
  const local = viewKey === 'merapi'
  const s = (local ? 8 : viewKey === 'dunia' ? 4.5 : 5.5) * Math.min(k, 2)

  // Ash plume: a fan that widens downwind, built from great-circle points.
  const plumePath = (() => {
    if (!plume || !projection) return ''
    const n = 24, left: [number, number][] = [], right: [number, number][] = []
    for (let i = 0; i <= n; i++) {
      const d = plume.km * i / n
      const [cx, cy] = destination(plume.lon, plume.lat, plume.bearing, d)
      const half = plume.width / 2 * Math.pow(i / n, 0.7) + 2
      left.push(destination(cx, cy, plume.bearing - 90, half))
      right.push(destination(cx, cy, plume.bearing + 90, half))
    }
    const pts = [...left, ...right.reverse()].map(([lon, lat]) => pt(lon, lat))
    return `M${pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join('L')}Z`
  })()

  return (
    <ZoomFrame controls={controls} hint={hint} zoomed={zoomed}>
      <div ref={scroller} className="sim-map-scroll">
        {width > 0 && (
          <div ref={mapEl} className="sim-map" data-zoomed={zoomed} data-dragging={dragging} style={{ width, height }}>
            <div className="sim-map-layer" style={layerStyle}>
              <canvas ref={base} style={{ width, height }} role="img"
                aria-label="Peta Natural Earth dengan batas lempeng dan gunung api aktif" />
              <svg className="sim-map-overlay" width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
                <path d={bounds} className="qk-bounds" />
                {plumePath && <path d={plumePath} className="va-plume" />}
                {rings.slice().sort((a, b) => b.km - a.km).map(r => path && (
                  <path key={r.km} d={path(ring(r.lon, r.lat, r.km)) ?? ''} className="va-ring" stroke={r.color} fill={r.color} />
                ))}
                {places.map(c => {
                  const [x, y] = pt(c.lon, c.lat)
                  return inside(x, y) && (
                    <g key={c.name} transform={`translate(${x},${y})`}>
                      <rect x={-3.5} y={-3.5} width={7} height={7} className="va-city" />
                      <text x={7} y={4} className="qk-station-name">{c.name}</text>
                    </g>
                  )
                })}
                {ALL.map(v => {
                  const [x, y] = pt(v.lon, v.lat)
                  if (!inside(x, y)) return null
                  const on = highlight.includes(v.name), z = on ? s * 1.5 : s
                  return (
                    <g key={v.name} transform={`translate(${x},${y})`} opacity={highlight.length && !on ? 0.55 : 1}>
                      <path d={`M0,${-z} L${z},${z * 0.8} L${-z},${z * 0.8} Z`} className="tec-volc" data-on={on} />
                      {on && <text x={z + 4} y={z * 0.8} className="qk-station-name">{v.name}</text>}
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
