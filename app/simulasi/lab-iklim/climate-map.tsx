'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { geoEquirectangular, geoPath } from 'd3-geo'
import { feature, mesh } from 'topojson-client'
import type { Topology, GeometryCollection } from 'topojson-specification'
import type { FeatureCollection, MultiLineString } from 'geojson'
import { VIEW, impacts, itczLat, sst, sstAnomaly, wind, type ClimateState } from './climate-model'

export type Layers = { sst: boolean; anomaly: boolean; wind: boolean; itcz: boolean; impacts: boolean }

const LON_SPAN = VIEW.lonMax - VIEW.lonMin
const LAT_SPAN = VIEW.latMax - VIEW.latMin
const MIN_WIDTH = 720

type Stop = [number, [number, number, number]]
const hex = (h: string): [number, number, number] => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]
const ABS: Stop[] = [[16, hex('#24496f')], [21, hex('#3f84b0')], [24.5, hex('#8cc7c4')], [26.5, hex('#e9e3a6')], [28, hex('#f3ad62')], [29.3, hex('#dd5a33')], [30.6, hex('#9c2424')]]
const ANOM: Stop[] = [[-2.5, hex('#21508f')], [-1.2, hex('#76a6d6')], [-0.3, hex('#eef0ea')], [0.3, hex('#eef0ea')], [1.2, hex('#ef9a72')], [2.5, hex('#ad2a2a')]]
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
  const stops = anomaly ? ANOM : ABS
  const [lo, hi] = [stops[0][0], stops[stops.length - 1][0]]
  return `linear-gradient(90deg, ${stops.map(([v, c]) => `rgb(${c.join(',')}) ${((v - lo) / (hi - lo) * 100).toFixed(0)}%`).join(', ')})`
}

type World = { land: FeatureCollection; borders: MultiLineString }

let worldPromise: Promise<World> | null = null
function loadWorld() {
  worldPromise ??= fetch('/data/countries-50m.json').then(r => r.json()).then((topo: Topology) => {
    const countries = topo.objects.countries as GeometryCollection
    return {
      land: feature(topo, countries) as unknown as FeatureCollection,
      borders: mesh(topo, countries, (a, b) => a !== b),
    }
  })
  return worldPromise
}

const xOf = (lon: number, w: number) => (lon - VIEW.lonMin) / LON_SPAN * w
const yOf = (lat: number, h: number) => (VIEW.latMax - lat) / LAT_SPAN * h
const fmtLon = (lon: number) => { const l = ((lon + 540) % 360) - 180; return `${Math.abs(l).toFixed(0)}°${l < 0 ? 'B' : 'T'}` }
const fmtLat = (lat: number) => `${Math.abs(lat).toFixed(0)}°${lat < 0 ? 'LS' : 'LU'}`

export function ClimateMap({ state, layers, animate }: { state: ClimateState; layers: Layers; animate: boolean }) {
  const wrap = useRef<HTMLDivElement>(null)
  const base = useRef<HTMLCanvasElement>(null)
  const flow = useRef<HTMLCanvasElement>(null)
  const [width, setWidth] = useState(0)
  const [world, setWorld] = useState<World | null>(null)
  const [probe, setProbe] = useState<{ x: number; y: number; lon: number; lat: number } | null>(null)
  const height = Math.round(width * LAT_SPAN / LON_SPAN)
  const live = useRef({ state, layers, animate })
  useEffect(() => { live.current = { state, layers, animate } })

  useEffect(() => {
    let active = true
    loadWorld().then(w => { if (active) setWorld(w) }).catch(() => { /* the overlays still render without the basemap */ })
    return () => { active = false }
  }, [])

  useEffect(() => {
    const el = wrap.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => setWidth(Math.max(MIN_WIDTH, Math.round(entry.contentRect.width))))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // Base layer: sea-surface temperature raster, then the Natural Earth land and borders on top.
  useEffect(() => {
    const canvas = base.current
    if (!canvas || !width) return
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    canvas.width = width * dpr; canvas.height = height * dpr
    const ctx = canvas.getContext('2d')!
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    const cols = LON_SPAN * 2, rows = LAT_SPAN * 2
    const raster = document.createElement('canvas')
    raster.width = cols; raster.height = rows
    const rctx = raster.getContext('2d')!
    const img = rctx.createImageData(cols, rows)
    for (let j = 0; j < rows; j++) {
      const lat = VIEW.latMax - (j + 0.5) / 2
      for (let i = 0; i < cols; i++) {
        const lon = VIEW.lonMin + (i + 0.5) / 2
        const c = !layers.sst ? hex('#cfe0e6')
          : layers.anomaly ? ramp(ANOM, sstAnomaly(lon, lat, state)) : ramp(ABS, sst(lon, lat, state))
        const o = (j * cols + i) * 4
        img.data[o] = c[0]; img.data[o + 1] = c[1]; img.data[o + 2] = c[2]; img.data[o + 3] = 255
      }
    }
    rctx.putImageData(img, 0, 0)
    ctx.imageSmoothingEnabled = true
    ctx.drawImage(raster, 0, 0, width, height)

    if (world) {
      const projection = geoEquirectangular()
        .rotate([-(VIEW.lonMin + VIEW.lonMax) / 2, 0])
        .scale(width / (LON_SPAN * Math.PI / 180))
        .translate([width / 2, height / 2])
      const path = geoPath(projection, ctx)
      ctx.beginPath(); path(world.land)
      ctx.fillStyle = '#ece4d3'; ctx.fill()
      ctx.lineWidth = 0.8; ctx.strokeStyle = 'rgba(27,50,43,.55)'; ctx.stroke()
      ctx.beginPath(); path(world.borders)
      ctx.lineWidth = 0.5; ctx.strokeStyle = 'rgba(27,50,43,.25)'; ctx.stroke()
    }

    // Graticule labels: equator and tropics.
    ctx.setLineDash([4, 5]); ctx.lineWidth = 1
    for (const [lat, label] of [[0, 'Khatulistiwa'], [23.44, 'Garis balik utara'], [-23.44, 'Garis balik selatan']] as const) {
      const y = yOf(lat, height)
      ctx.strokeStyle = lat === 0 ? 'rgba(27,50,43,.55)' : 'rgba(27,50,43,.28)'
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke()
      ctx.fillStyle = 'rgba(27,50,43,.75)'; ctx.font = '600 11px system-ui, sans-serif'
      ctx.fillText(label, xOf(VIEW.lonMin + 14, width), y - 4)
    }
    ctx.setLineDash([])
  }, [width, height, world, state, layers.sst, layers.anomaly])

  // Wind layer: particles advected by the model wind field, leaving short fading trails.
  useEffect(() => {
    const canvas = flow.current
    if (!canvas || !width) return
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    canvas.width = width * dpr; canvas.height = height * dpr
    const ctx = canvas.getContext('2d')!
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const count = width < 900 ? 800 : 1500
    const spawn = () => ({ lon: VIEW.lonMin + Math.random() * LON_SPAN, lat: VIEW.latMin + Math.random() * LAT_SPAN, age: Math.floor(Math.random() * 120) })
    const particles = Array.from({ length: count }, spawn)

    const drawArrows = () => {
      ctx.clearRect(0, 0, width, height)
      if (!live.current.layers.wind) return
      ctx.strokeStyle = 'rgba(16,37,30,.8)'; ctx.fillStyle = 'rgba(16,37,30,.8)'; ctx.lineWidth = 1.3
      for (let lat = VIEW.latMax - 4; lat > VIEW.latMin; lat -= 6) {
        for (let lon = VIEW.lonMin + 4; lon < VIEW.lonMax; lon += 7) {
          const [u, v] = wind(lon, lat, live.current.state)
          const sp = Math.hypot(u, v)
          if (sp < 0.6) continue
          const x = xOf(lon, width), y = yOf(lat, height)
          const len = Math.min(22, 4 + sp * 2.2), dx = u / sp * len, dy = -v / sp * len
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
        const key = JSON.stringify([s, l.wind])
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
      const k = 0.022
      for (const p of particles) {
        const [u, v] = wind(p.lon, p.lat, s)
        const x0 = xOf(p.lon, width), y0 = yOf(p.lat, height)
        p.lon += u * k / Math.max(0.35, Math.cos(p.lat * Math.PI / 180))
        p.lat += v * k
        p.age++
        if (p.age > 150 || p.lon < VIEW.lonMin || p.lon > VIEW.lonMax || p.lat < VIEW.latMin || p.lat > VIEW.latMax || Math.hypot(u, v) < 0.3) {
          Object.assign(p, spawn(), { age: 0 })
          continue
        }
        ctx.moveTo(x0, y0); ctx.lineTo(xOf(p.lon, width), yOf(p.lat, height))
      }
      ctx.stroke()
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [width, height])

  const itczPath = useMemo(() => {
    if (!width) return ''
    const pts: string[] = []
    for (let lon = VIEW.lonMin; lon <= VIEW.lonMax; lon += 2) pts.push(`${xOf(lon, width).toFixed(1)},${yOf(itczLat(lon, state.month), height).toFixed(1)}`)
    return 'M' + pts.join(' L')
  }, [width, height, state.month])

  const box = (lon0: number, lon1: number, lat0: number, lat1: number) => ({
    x: xOf(lon0, width), y: yOf(lat1, height), width: xOf(lon1, width) - xOf(lon0, width), height: yOf(lat0, height) - yOf(lat1, height),
  })
  const places = impacts(state)
  const probeInfo = probe && (() => {
    const [u, v] = wind(probe.lon, probe.lat, state)
    return { t: sst(probe.lon, probe.lat, state), a: sstAnomaly(probe.lon, probe.lat, state), sp: Math.hypot(u, v) }
  })()

  return (
    <div className="sim-map-scroll">
      <div ref={wrap} className="sim-map" style={{ height: height || undefined }}
        onPointerMove={e => {
          const r = e.currentTarget.getBoundingClientRect()
          const x = e.clientX - r.left, y = e.clientY - r.top
          setProbe({ x, y, lon: VIEW.lonMin + x / width * LON_SPAN, lat: VIEW.latMax - y / height * LAT_SPAN })
        }}
        onPointerLeave={() => setProbe(null)}>
        <canvas ref={base} style={{ width, height }} role="img"
          aria-label="Peta Samudra Hindia dan Pasifik tropis dari data Natural Earth, diwarnai suhu muka laut model" />
        <canvas ref={flow} style={{ width, height }} aria-hidden="true" />
        {width > 0 && (
          <svg className="sim-map-overlay" width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
            {layers.anomaly && layers.sst && <g className="sim-region">
              <rect {...box(190, 240, -5, 5)} /><text x={xOf(191, width)} y={yOf(5, height) - 5}>Niño 3.4</text>
              <rect {...box(50, 70, -10, 10)} /><text x={xOf(51, width)} y={yOf(10, height) - 5}>IOD kutub barat</text>
              <rect {...box(90, 110, -10, 0)} /><text x={xOf(91, width)} y={yOf(-10, height) + 14}>IOD kutub timur</text>
            </g>}
            {layers.itcz && <g className="sim-itcz">
              <path d={itczPath} />
              <text x={xOf(232, width)} y={yOf(itczLat(232, state.month), height) - 8}>ITCZ</text>
            </g>}
            {layers.impacts && places.map(p => {
              const x = xOf(p.lon, width), y = yOf(p.lat, height)
              const tone = p.rain > 0 ? 'wet' : p.rain < 0 ? 'dry' : 'normal'
              return (
                <g key={p.key} className="sim-impact" data-tone={tone} transform={`translate(${x},${y})`}>
                  <circle r={6 + Math.abs(p.rain) * 3} />
                  <circle r={2.6} className="sim-impact-dot" />
                  <text x={x > width - 170 ? -10 : 10} y={4} textAnchor={x > width - 170 ? 'end' : 'start'}>{p.name.split(' (')[0]}{p.rain > 0 ? ' ▲ basah' : p.rain < 0 ? ' ▼ kering' : ''}</text>
                </g>
              )
            })}
          </svg>
        )}
        {probe && probeInfo && (
          <div className="sim-probe" style={{ left: Math.min(probe.x + 14, width - 190), top: Math.max(probe.y - 74, 6) }}>
            <strong>{fmtLat(probe.lat)}, {fmtLon(probe.lon)}</strong>
            <span>Suhu laut ≈ {probeInfo.t.toFixed(1)}°C</span>
            <span>Anomali {probeInfo.a >= 0 ? '+' : ''}{probeInfo.a.toFixed(1)}°C</span>
            <span>Angin {probeInfo.sp < 1.5 ? 'lemah' : probeInfo.sp < 5 ? 'sedang' : 'kuat'}</span>
          </div>
        )}
      </div>
    </div>
  )
}
