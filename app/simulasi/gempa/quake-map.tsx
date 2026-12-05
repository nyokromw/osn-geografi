'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { geoCircle, geoEquirectangular, geoPath, type GeoProjection } from 'd3-geo'
import { loadTectonicData } from '../lempeng/tectonic-map'
import { useMapZoom, ZoomFrame, type Zoom } from '../map-zoom'
import { KM_PER_DEG, VL, VP, VS, type Scenario } from './quake-model'

type View = { lonMin: number; lonMax: number; latMin: number; latMax: number }
export const VIEWS = {
  indonesia: { lonMin: 100, lonMax: 130, latMin: -12.5, latMax: 5.5 },
  asia: { lonMin: 66, lonMax: 142, latMin: -27, latMax: 23 },
  dunia: { lonMin: 20, lonMax: 380, latMin: -62, latMax: 78 },
} satisfies Record<string, View>
export type ViewKey = keyof typeof VIEWS
export type MapTag = { term: string; label: string; lon: number; lat: number; tone?: 'quake' | 'info' | 'kon' | 'tra' | 'div' | 'volc' | 'plate' }
export type Circle = { lon: number; lat: number; km: number; color: string; label?: string }

type Land = Awaited<ReturnType<typeof loadTectonicData>>

function makeProjection(view: View, width: number, height: number, z: Zoom): GeoProjection {
  const scale = width / ((view.lonMax - view.lonMin) * Math.PI / 180)
  return geoEquirectangular()
    .rotate([-(view.lonMin + view.lonMax) / 2, 0])
    .scale(scale * z.k)
    .translate([width / 2 * z.k + z.x, scale * view.latMax * Math.PI / 180 * z.k + z.y])
    .clipExtent([[-60, -60], [width + 60, height + 60]]) // beyond the frame, so clipped circles never trace its edge
}

const ring = (lon: number, lat: number, km: number) => geoCircle().center([lon, lat]).radius(Math.max(0.01, km / KM_PER_DEG)).precision(km > 3000 ? 2 : 0.5)()

/**
 * Real basemap (Natural Earth) with faint PB2002 plate boundaries, plus the earthquake overlays:
 * expanding wavefronts, station distance circles, shadow zones and intensity rings, all as true circles on the globe.
 */
export function QuakeMap({ viewKey, scenario, showEpicentre, time, circles, shadow, intensity, tags, onTerm, resetKey = '' }: {
  viewKey: ViewKey; scenario: Scenario; showEpicentre: boolean; time: number | null; circles: Circle[]; shadow: boolean; intensity: boolean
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
  const [ex, ey] = pt(scenario.lon, scenario.lat)

  // Wavefronts at the current time (seconds after the earthquake).
  // Each front's letter sits at a different bearing (north, north-east, east) so they never overlap.
  const fronts = time === null || !path ? [] : ([['P', VP, 'qk-front--p', 0], ['S', VS, 'qk-front--s', 40], ['L', VL, 'qk-front--l', 80]] as const)
    .map(([name, v, cls, bearing]) => ({ name, cls, bearing, km: v * time, d: path(ring(scenario.lon, scenario.lat, Math.max(1, v * time))) ?? '' }))

  // Zones beyond 90° are drawn around the antipode (103° from the source = 77° from its antipode), which avoids
  // the map frame being traced as part of a more-than-hemisphere polygon.
  const anti = { lon: scenario.lon > 0 ? scenario.lon - 180 : scenario.lon + 180, lat: -scenario.lat }
  const shadowPaths = shadow && path ? {
    p: (path(ring(anti.lon, anti.lat, (180 - 103) * KM_PER_DEG)) ?? '') + (path(ring(anti.lon, anti.lat, (180 - 142) * KM_PER_DEG)) ?? ''),
    s103: path(ring(anti.lon, anti.lat, (180 - 103) * KM_PER_DEG)) ?? '',
  } : null

  return (
    <ZoomFrame controls={controls} hint={hint} zoomed={zoomed}>
      <div ref={scroller} className="sim-map-scroll">
        {width > 0 && (
          <div ref={mapEl} className="sim-map" data-zoomed={zoomed} data-dragging={dragging} style={{ width, height }}>
            <div className="sim-map-layer" style={layerStyle}>
              <canvas ref={base} style={{ width, height }} role="img"
                aria-label={viewKey === 'dunia' ? 'Peta dunia Natural Earth dengan zona bayangan gelombang seismik' : 'Peta Natural Earth dengan episentrum, stasiun seismik, dan lingkaran jarak'} />
              <svg className="sim-map-overlay" width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
                <path d={bounds} className="qk-bounds" />
                {shadowPaths && <>
                  <path d={shadowPaths.p} className="qk-shadow-p" fillRule="evenodd" />
                  <path d={shadowPaths.s103} className="qk-shadow-s" />
                </>}
                {intensity && path && [400, 250, 120, 50].map((km, i) => (
                  <path key={km} d={path(ring(scenario.lon, scenario.lat, km)) ?? ''} className="qk-intensity" style={{ opacity: 0.16 + i * 0.12 }} />
                ))}
                {circles.map((c, i) => path && (
                  <path key={i} d={path(ring(c.lon, c.lat, Math.max(1, c.km))) ?? ''} className="qk-circle" stroke={c.color} />
                ))}
                {fronts.map(f => <path key={f.name} d={f.d} className={`qk-front ${f.cls}`} />)}
                {scenario.stations.map((s, i) => {
                  const [x, y] = pt(s.lon, s.lat)
                  if (x < -20 || x > width + 20 || y < -20 || y > height + 20) return null
                  const color = circles.find(c => c.lon === s.lon && c.lat === s.lat)?.color ?? '#1b322b'
                  return (
                    <g key={s.name} transform={`translate(${x},${y})`}>
                      <path d="M0,-8 L7,5 L-7,5 Z" className="qk-station" fill={color} />
                      <text x={9} y={-6} className="qk-station-name">{i + 1}. {s.name}</text>
                    </g>
                  )
                })}
                {showEpicentre && ex > -20 && ex < width + 20 && (
                  <path transform={`translate(${ex},${ey})`} className="qk-epi"
                    d="M0,-11 L3,-3.5 L11,-3.4 L4.7,1.6 L7,9.5 L0,4.8 L-7,9.5 L-4.7,1.6 L-11,-3.4 L-3,-3.5 Z" />
                )}
              </svg>
              {fronts.filter(f => f.km > 15).map(f => {
                const deg = Math.min(80, f.km / KM_PER_DEG), b = f.bearing * Math.PI / 180
                const [x, y] = pt(scenario.lon + deg * Math.sin(b) / Math.cos(scenario.lat * Math.PI / 180), scenario.lat + deg * Math.cos(b))
                return y > 4 && y < height ? <span key={f.name} className={`qk-front-label ${f.cls}`} style={{ left: x, top: y }}>{f.name}</span> : null
              })}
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
