'use client'

import { useEffect, useState } from 'react'
import { SvgTerm } from '../shared'
import { fmt, type Reading } from './quake-model'

type OnTerm = (t: string) => void

/** Shared animation clock (seconds), paused when the reader prefers reduced motion. */
function useClock() {
  // null until mounted, so the server and the browser render the same (empty) frame.
  const [t, setT] = useState<number | null>(null)
  useEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0
    const start = performance.now()
    const tick = (now: number) => { setT(still ? 0.4 : (now - start) / 1000); if (!still) raf = requestAnimationFrame(tick) }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])
  return t
}

/** How rock particles move for each wave type. The wave travels left → right in every panel. */
export function WaveMotion({ onTerm, focus }: { onTerm: OnTerm; focus?: 'p' | 's' | 'l' }) {
  const clock = useClock()
  const t = clock ?? 0
  const cols = 26, x0 = 30, dx = 13
  const panels = [
    { key: 'p', term: 'gelombangp', title: 'Gelombang P', note: 'maju-mundur searah rambatan (rapat–renggang)', y: 50 },
    { key: 's', term: 'gelombangs', title: 'Gelombang S', note: 'naik-turun, tegak lurus rambatan', y: 150 },
    { key: 'love', term: 'love', title: 'Gelombang Love', note: 'kiri-kanan mendatar (dilihat dari atas)', y: 250 },
    { key: 'rayleigh', term: 'rayleigh', title: 'Gelombang Rayleigh', note: 'berputar seperti ombak, mengecil ke bawah', y: 350 },
  ] as const
  const phase = (i: number) => (i * 0.55 - t * 3.2)
  return (
    <svg viewBox="0 0 800 420" className="sim-diagram qk-motion" role="img" aria-label="Animasi gerak partikel batuan untuk gelombang P, S, Love, dan Rayleigh">
      {panels.map(pn => {
        const dim = focus && !(focus === pn.key || (focus === 'l' && (pn.key === 'love' || pn.key === 'rayleigh')))
        return (
          <g key={pn.key} opacity={dim ? 0.35 : 1}>
            <rect x={14} y={pn.y - 42} width={420} height={84} rx={8} className="qk-motion-box" />
            {clock !== null && Array.from({ length: cols }, (_, i) => {
              const ph = phase(i)
              const bx = x0 + i * dx
              if (pn.key === 'p') {
                const x = bx + Math.sin(ph) * 5
                return <line key={i} x1={x} x2={x} y1={pn.y - 28} y2={pn.y + 28} className="qk-grain-line" />
              }
              if (pn.key === 's') return <circle key={i} cx={bx} cy={pn.y + Math.sin(ph) * 22} r={4} className="qk-grain" />
              if (pn.key === 'love') {
                return [-18, 0, 18].map(r => <circle key={`${i}-${r}`} cx={bx} cy={pn.y + r + Math.sin(ph) * 9} r={3} className="qk-grain" />)
              }
              return [0, 1, 2].map(d => {
                const a = 9 * Math.exp(-d * 0.75)
                return <circle key={`${i}-${d}`} cx={bx + Math.sin(ph) * a * 0.7} cy={pn.y - 22 + d * 22 + Math.cos(ph) * a} r={3.2 - d * 0.5} className="qk-grain" />
              })
            })}
            <text x={400} y={pn.y + 34} textAnchor="end" className="sim-label sim-axis">arah rambat →</text>
            <SvgTerm term={pn.term} onTerm={onTerm} x={455} y={pn.y - 6} className="sim-label qk-motion-title">{pn.title} ⓘ</SvgTerm>
            <text x={455} y={pn.y + 14} className="sim-label qk-motion-note">{pn.note}</text>
            {pn.key === 'love' && <text x={455} y={pn.y + 32} className="sim-label qk-motion-note">tampak atas, bukan penampang</text>}
          </g>
        )
      })}
      <SvgTerm term="gelombangpermukaan" onTerm={onTerm} x={455} y={300} className="sim-label sim-axis">↕ Love dan Rayleigh = gelombang permukaan ⓘ</SvgTerm>
    </svg>
  )
}

/** Cross-section of the Earth with schematic ray paths from an earthquake at the top. */
export function ShadowSection({ onTerm }: { onTerm: OnTerm }) {
  const cx = 300, cy = 300, R = 250, rc = R * 3480 / 6371, ri = R * 1220 / 6371
  // Surface point at angular distance θ (degrees) from the source at the top, on the right (+1) or left (−1).
  const at = (deg: number, side: 1 | -1, r = R) => [cx + side * r * Math.sin(deg * Math.PI / 180), cy - r * Math.cos(deg * Math.PI / 180)] as const
  const [sx, sy] = at(0, 1)
  // Mantle rays dive deeper than the straight chord because speed increases with depth;
  // a ray reaching ±95° bottoms out just above the core (the edge of the P shadow zone).
  const mantleRay = (deg: number, side: 1 | -1) => {
    const [x, y] = at(deg, side)
    const [mx, my] = at(deg / 2, side, R * (Math.cos(deg / 2 * Math.PI / 180) - 0.12 * Math.sin(Math.min(deg, 90) * Math.PI / 180)))
    return `M${sx},${sy} Q${2 * mx - (sx + x) / 2},${2 * my - (sy + y) / 2} ${x},${y}`
  }
  // Core rays: enter the core, bend, and come out beyond 142°.
  const coreRay = (inDeg: number, outDeg: number, side: 1 | -1) => {
    const [ax, ay] = at(inDeg, side, rc), [bx, by] = at(outDeg - 35, side, rc), [x, y] = at(outDeg, side)
    return `M${sx},${sy} L${ax},${ay} Q${cx + side * 20},${cy + 10} ${bx},${by} L${x},${y}`
  }
  const arc = (a: number, b: number, side: 1 | -1, r = R + 9) => {
    const [x1, y1] = at(a, side, r), [x2, y2] = at(b, side, r)
    return `M${x1},${y1} A${r},${r} 0 0 ${side === 1 ? 1 : 0} ${x2},${y2}`
  }
  return (
    <svg viewBox="0 0 800 580" className="sim-diagram" role="img" aria-label="Penampang bumi: jalur gelombang P dan S serta zona bayangan 103 sampai 142 derajat">
      <circle cx={cx} cy={cy} r={R} fill="#e8a65a" />
      <circle cx={cx} cy={cy} r={rc} fill="#f2c14e" />
      <circle cx={cx} cy={cy} r={ri} fill="#fbe7a1" />
      {[20, 45, 70, 95].map(d => ([1, -1] as const).map(s => <path key={`${d}${s}`} d={mantleRay(d, s)} className="qk-ray qk-ray--p" />))}
      {[60, 85].map(d => ([1, -1] as const).map(s => <path key={`s${d}${s}`} d={mantleRay(d + 4, s)} className="qk-ray qk-ray--s" />))}
      {([1, -1] as const).map(s => <path key={`c${s}`} d={coreRay(22, 155, s)} className="qk-ray qk-ray--p" />)}
      {([1, -1] as const).map(s => <g key={`z${s}`}>
        <path d={arc(103, 142, s)} className="qk-zone qk-zone--p" />
        <path d={arc(103, 180, s, R + 20)} className="qk-zone qk-zone--s" />
      </g>)}
      {[103, 142].map(d => ([1, -1] as const).map(s => {
        const [x, y] = at(d, s, R + 34)
        return <text key={`${d}${s}`} x={x} y={y + 4} textAnchor="middle" className="sim-label sim-axis">{d}°</text>
      }))}
      <path transform={`translate(${sx},${sy - 2})`} className="qk-epi" d="M0,-11 L3,-3.5 L11,-3.4 L4.7,1.6 L7,9.5 L0,4.8 L-7,9.5 L-4.7,1.6 L-11,-3.4 L-3,-3.5 Z" />
      <SvgTerm term="hiposenter" onTerm={onTerm} x={sx + 14} y={sy - 12}>Gempa ⓘ</SvgTerm>
      <SvgTerm term="mantel" onTerm={onTerm} x={cx} y={cy + 205} textAnchor="middle" className="sim-label tec-on-dark">Mantel (padat) ⓘ</SvgTerm>
      <SvgTerm term="intiluar" onTerm={onTerm} x={cx} y={cy - 70} textAnchor="middle">Inti luar (cair) ⓘ</SvgTerm>
      <SvgTerm term="intidalam" onTerm={onTerm} x={cx} y={cy + 6} textAnchor="middle">Inti dalam ⓘ</SvgTerm>
      <SvgTerm term="gutenberg" onTerm={onTerm} x={cx + 40} y={cy + rc - 14} textAnchor="middle">Batas 2.900 km ⓘ</SvgTerm>

      <g transform="translate(590,70)">
        <line x1={0} x2={34} y1={0} y2={0} className="qk-ray qk-ray--p" />
        <SvgTerm term="gelombangp" onTerm={onTerm} x={42} y={4}>Jalur gelombang P ⓘ</SvgTerm>
        <line x1={0} x2={34} y1={28} y2={28} className="qk-ray qk-ray--s" />
        <SvgTerm term="gelombangs" onTerm={onTerm} x={42} y={32}>Jalur gelombang S ⓘ</SvgTerm>
        <line x1={0} x2={34} y1={62} y2={62} className="qk-zone qk-zone--p" />
        <SvgTerm term="zonabayanganp" onTerm={onTerm} x={42} y={58}>Zona bayangan P ⓘ</SvgTerm>
        <text x={42} y={74} className="sim-label sim-axis">103°–142° dari episentrum</text>
        <line x1={0} x2={34} y1={102} y2={102} className="qk-zone qk-zone--s" />
        <SvgTerm term="zonabayangans" onTerm={onTerm} x={42} y={98}>Zona bayangan S ⓘ</SvgTerm>
        <text x={42} y={114} className="sim-label sim-axis">lebih dari 103°</text>
        <SvgTerm term="pembiasan" onTerm={onTerm} x={0} y={160}>Mengapa jalurnya melengkung? ⓘ</SvgTerm>
        <text x={0} y={190} className="sim-label sim-axis">Gambar skematis, tidak berskala.</text>
        <text x={0} y={206} className="sim-label sim-axis">Gelombang S berhenti di inti luar</text>
        <text x={0} y={222} className="sim-label sim-axis">karena tidak bisa melewati zat cair.</text>
      </g>
    </svg>
  )
}

// Deterministic noise so the traces do not jump between renders.
const noise = (i: number) => { const s = Math.sin(i * 12.9898) * 43758.5453; return s - Math.floor(s) - 0.5 }

/** Synthetic seismograms aligned on the P arrival. The S − P gap is computed from the true distance. */
export function Seismograms({ items, hideValues, onTerm, colors }: { items: Reading[]; hideValues: boolean; onTerm: OnTerm; colors: string[] }) {
  const far = items[0]?.unit === 'menit'
  const maxSp = Math.max(...items.map(r => r.sp))
  const span = far ? Math.ceil(maxSp * 2.1) : Math.ceil(maxSp * 2.2 / 10) * 10
  const L = 120, W = 650, rowH = 92
  const xs = (v: number) => L + (v + span * 0.08) / (span * 1.08) * W
  const tick = far ? 0.5 : 5
  const H = items.length * rowH + 40
  return (
    <svg viewBox={`0 0 800 ${H}`} className="sim-diagram" role="img" aria-label="Seismogram sintetis tiap stasiun, disejajarkan pada datangnya gelombang P">
      {Array.from({ length: Math.floor(span / tick) + 1 }, (_, i) => i * tick).map(v => (
        <g key={v}>
          <line x1={xs(v)} x2={xs(v)} y1={8} y2={H - 30} className={Math.abs(v % (tick * 2)) < 1e-6 ? 'qk-grid qk-grid--major' : 'qk-grid'} />
          {Math.abs(v % (tick * 2)) < 1e-6 && <text x={xs(v)} y={H - 14} textAnchor="middle" className="sim-label sim-axis">{fmt(v, far ? 0 : 0)}</text>}
        </g>
      ))}
      <text x={L + W / 2} y={H - 1} textAnchor="middle" className="sim-label sim-axis">{far ? 'menit' : 'detik'} setelah gelombang P tiba</text>
      {items.map((r, row) => {
        const y = 52 + row * rowH
        const sp = r.sp, lp = sp * (far ? 1.8 : 2)
        const pts: string[] = []
        for (let i = 0; i <= 900; i++) {
          const v = -span * 0.08 + i / 900 * span * 1.08
          let a = noise(i) * 1.2
          if (v >= 0) a += Math.sin(v * (far ? 30 : 3.1) + row) * 9 * Math.exp(-(v) / (sp * 0.6)) * (1 + noise(i + 7))
          if (v >= sp) a += Math.sin(v * (far ? 18 : 1.9) + row) * 20 * Math.exp(-(v - sp) / (sp * 0.7))
          if (v >= lp) a += Math.sin(v * (far ? 9 : 0.9)) * 30 * Math.min(1, (v - lp) / (sp * 0.25)) * Math.exp(-(v - lp) / (sp * 1.2))
          pts.push(`${xs(v).toFixed(1)},${(y + Math.max(-38, Math.min(38, a))).toFixed(1)}`)
        }
        return (
          <g key={r.station.name}>
            <text x={10} y={y - 6} className="sim-label" fill={colors[row]}>{row + 1}. {r.station.name}</text>
            <text x={10} y={y + 12} className="sim-label sim-axis">{hideValues ? 'baca S − P dari grafik' : `S − P = ${fmt(sp, far ? 2 : 1)} ${r.unit}`}</text>
            <polyline points={pts.join(' ')} className="qk-trace" stroke={colors[row]} />
            <SvgTerm term="gelombangp" onTerm={onTerm} x={xs(0)} y={y - 30} textAnchor="middle" className="sim-label qk-arrival">P</SvgTerm>
            <SvgTerm term="gelombangs" onTerm={onTerm} x={xs(sp)} y={y - 30} textAnchor="middle" className="sim-label qk-arrival">S</SvgTerm>
            {xs(lp) < L + W && <SvgTerm term="gelombangpermukaan" onTerm={onTerm} x={xs(lp)} y={y - 30} textAnchor="middle" className="sim-label qk-arrival">L</SvgTerm>}
            <line x1={xs(0)} x2={xs(0)} y1={y - 26} y2={y + 30} className="qk-arrival-line" />
            <line x1={xs(sp)} x2={xs(sp)} y1={y - 26} y2={y + 30} className="qk-arrival-line" />
          </g>
        )
      })}
    </svg>
  )
}
