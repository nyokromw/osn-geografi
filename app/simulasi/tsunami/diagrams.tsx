'use client'

import { useEffect, useMemo, useState } from 'react'
import { SvgTerm } from '../shared'
import { greenHeight, speedKmh } from './tsunami-model'

type OnTerm = (t: string) => void

/** Animation clock in seconds; null until mounted so server and browser render the same frame. */
function useClock() {
  const [t, setT] = useState<number | null>(null)
  useEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0
    const start = performance.now()
    const tick = (now: number) => { setT(still ? 4.2 : (now - start) / 1000); if (!still) raf = requestAnimationFrame(tick) }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])
  return t
}

const fmt = (n: number, d = 0) => n.toLocaleString('id-ID', { maximumFractionDigits: d, minimumFractionDigits: d })
const gauss = (x: number, c: number, w: number) => Math.exp(-(((x - c) / w) ** 2))

/** How a megathrust earthquake lifts the sea floor and the water above it, then splits into two waves. */
export function TsunamiBirth({ onTerm }: { onTerm: OnTerm }) {
  const clock = useClock()
  const t = clock === null ? 0 : clock % 11
  const quake = t > 2
  const lift = quake ? Math.min(1, (t - 2) / 0.4) : 0
  const s = Math.max(0, t - 2.6) // seconds since the wave started travelling
  const sea = 120
  const surface = (x: number) => {
    if (!quake) return sea
    if (s === 0) return sea - 16 * lift * gauss(x, 470, 70) + 10 * lift * gauss(x, 600, 45)
    const out = 14 * gauss(x, 470 - s * 55, 60) * Math.exp(-s * 0.04)
    const inn = 14 * gauss(x, 470 + s * 45, 55) - 10 * gauss(x, 600 + s * 45, 45)
    return sea - out - inn * Math.exp(-s * 0.04)
  }
  const xs = Array.from({ length: 161 }, (_, i) => i * 5)
  const water = `M0,${sea + 140} ` + xs.map(x => `L${x},${surface(x).toFixed(1)}`).join(' ') + ` L800,${sea + 140} Z`
  const up = 10 * lift
  return (
    <svg viewBox="0 0 800 330" className="sim-diagram" role="img" aria-label="Animasi terbentuknya tsunami: gempa menaikkan dasar laut, air ikut terangkat, lalu menjalar ke dua arah">
      <rect x={0} y={0} width={800} height={330} className="va-sky" />
      <path d={water} className="ts-water" />
      {/* subducting oceanic plate (left) and overriding plate (right) */}
      <path d="M0,250 L380,250 L700,330 L0,330 Z" className="va-slab" />
      <path d={`M380,${250 - up} L520,${232 - up} L620,${236 + up * 0.6} L700,${210 + up * 0.6} L730,${116} L800,${110} L800,330 L700,330 Z`} className="va-crust" />
      <path d="M730,116 L800,110 L800,124 L728,126 Z" className="ts-landtop" />
      <path d="M380,250 L700,330" className="ts-fault" />
      {quake && t < 4 && <circle cx={470} cy={262} r={8 + (t - 2) * 30} className="ts-shock" opacity={Math.max(0, 1 - (t - 2) / 2)} />}
      <text x={140} y={290} className="tec-arrow va-arrow">▶ ▶ ▶</text>
      <SvgTerm term="megathrust" onTerm={onTerm} x={392} y={300} className="sim-label sim-label--light">Bidang megathrust (sesar naik) ⓘ</SvgTerm>
      <SvgTerm term="deformasi" onTerm={onTerm} x={420} y={212} className="sim-label">{quake ? 'Dasar laut terangkat tiba-tiba' : 'Lempeng terkunci, tegangan menumpuk'} ⓘ</SvgTerm>
      {quake && s > 0.6 && <SvgTerm term="tsunamijauh" onTerm={onTerm} x={20} y={70} className="sim-label">← ke laut lepas (tsunami jauh) ⓘ</SvgTerm>}
      {quake && s > 0.6 && <SvgTerm term="surut" onTerm={onTerm} x={780} y={70} textAnchor="end" className="sim-label">ke pantai: laut surut dulu → ⓘ</SvgTerm>}
      <SvgTerm term="tsunami" onTerm={onTerm} x={20} y={28} className="sim-label va-title">{!quake ? 'Sebelum gempa' : s < 0.6 ? 'Gempa! Kolom air ikut terangkat' : 'Tsunami menjalar ke dua arah'} ⓘ</SvgTerm>
      <text x={780} y={322} textAnchor="end" className="sim-label sim-label--light">Ilustrasi, tinggi air sangat dilebihkan</text>
    </svg>
  )
}

/** Shoaling: the wave slows down, shortens and grows as the sea gets shallower (Green's law). */
export function Shoaling({ onTerm }: { onTerm: OnTerm }) {
  const clock = useClock()
  const sea = 120
  const depthAt = (x: number) => (x < 430 ? 4000 : x < 560 ? 4000 - (x - 430) / 130 * 3800 : x < 730 ? Math.max(2, 200 - (x - 560) / 170 * 198) : 0)
  const bedY = (x: number) => (x < 430 ? 300 : x < 560 ? 300 - (x - 430) / 130 * 130 : x < 730 ? 170 - (x - 560) / 170 * 48 : 122 - (x - 730) * 0.55)
  // Crest position over time, integrated once: speed ∝ √depth (with a floor so the animation keeps moving).
  const path = useMemo(() => {
    const xs = [30]
    while (xs[xs.length - 1] < 728) { const x = xs[xs.length - 1]; xs.push(x + Math.max(14, 2.3 * Math.sqrt(depthAt(x))) * 0.02) }
    return xs
  }, [])
  const cycle = path.length * 0.02 + 2.2
  const tt = clock === null ? 0 : clock % cycle
  const idx = Math.floor(tt / 0.02)
  const cx = path[Math.min(idx, path.length - 1)]
  const run = idx >= path.length ? tt - path.length * 0.02 : 0
  const d = Math.max(2, depthAt(Math.min(cx, 728)))
  const amp = Math.min(30, 4 * Math.pow(4000 / d, 0.25))
  const width = Math.max(10, 0.55 * Math.sqrt(d) * 1.2)
  const xs = Array.from({ length: 147 }, (_, i) => i * 5)
  const surf = (x: number) => sea - (x <= 730 ? amp * gauss(x, cx, width) : 0)
  const water = `M0,310 L0,${sea} ` + xs.map(x => `L${x},${surf(x).toFixed(1)}`).join(' ') + ' L730,310 Z'
  const bed = `M0,330 L0,300 L430,300 L560,170 L730,122 L800,83 L800,330 Z`
  const runup = run > 0 ? Math.min(1, run / 0.8) : 0
  const probes = [{ x: 200, d: 4000 }, { x: 600, d: 150 }, { x: 712, d: 10 }]
  return (
    <svg viewBox="0 0 800 400" className="sim-diagram" role="img" aria-label="Animasi tsunami mendekati pantai: makin dangkal, makin lambat dan makin tinggi">
      <rect x={0} y={0} width={800} height={330} className="va-sky" />
      <path d={water} className="ts-water" />
      {runup > 0 && <path d={`M726,${sea - 22 * runup} L${730 + 110 * runup},${122 - 110 * runup * 0.55 - 4} L${730 + 110 * runup},${122 - 110 * runup * 0.55 + 2} L730,122 Z`} className="ts-runup" />}
      <path d={bed} className="va-crust" />
      {probes.map(p => (
        <g key={p.x}>
          <line x1={p.x} x2={p.x} y1={sea + 6} y2={bedY(p.x) - 2} className="ts-probe" />
          <text x={p.x} y={344} textAnchor="middle" className="sim-label">{fmt(p.d)} m</text>
          <text x={p.x} y={360} textAnchor="middle" className="sim-label sim-axis">{fmt(speedKmh(p.d))} km/jam</text>
          <text x={p.x} y={376} textAnchor="middle" className="sim-label sim-axis">tinggi ±{fmt(greenHeight(1, 4000, p.d), 1)} m</text>
        </g>
      ))}
      <text x={20} y={344} className="sim-label">Kedalaman</text>
      <text x={20} y={360} className="sim-label sim-axis">Kecepatan √(g·d)</text>
      <text x={20} y={376} className="sim-label sim-axis">Tinggi (teori)</text>
      <SvgTerm term="kecepatan" onTerm={onTerm} x={20} y={28} className="sim-label va-title">Laut dalam: cepat, rendah, panjang ⓘ</SvgTerm>
      <SvgTerm term="shoaling" onTerm={onTerm} x={780} y={28} textAnchor="end" className="sim-label va-title">Laut dangkal: lambat, tinggi, pendek ⓘ</SvgTerm>
      <SvgTerm term="runup" onTerm={onTerm} x={760} y={64} textAnchor="end" className="sim-label">Run-up: air naik ke daratan ⓘ</SvgTerm>
      <SvgTerm term="paparan" onTerm={onTerm} x={580} y={200} className="sim-label sim-label--light">Paparan benua (&lt; 200 m) ⓘ</SvgTerm>
      <SvgTerm term="hukumgreen" onTerm={onTerm} x={20} y={396} className="sim-label">Tinggi dihitung dengan hukum Green dari 1 m di laut dalam ⓘ</SvgTerm>
      <text x={790} y={318} textAnchor="end" className="sim-label sim-label--light">Ilustrasi, tidak berskala</text>
    </svg>
  )
}
