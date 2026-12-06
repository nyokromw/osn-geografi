'use client'

import { useEffect, useMemo, useState } from 'react'
import { SvgTerm } from '../shared'
import { DT, HORIZON, fmtQ, type Das } from './banjir-model'

type OnTerm = (t: string) => void

function useClock() {
  const [t, setT] = useState<number | null>(null)
  useEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0
    const start = performance.now()
    const tick = (now: number) => { setT(still ? 3 : (now - start) / 1000); if (!still) raf = requestAnimationFrame(tick) }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])
  return t
}

const fmt = (n: number, d = 0) => n.toLocaleString('id-ID', { maximumFractionDigits: d, minimumFractionDigits: d })

/** Same rain on a forest slope and on a city: where does the water go? */
export function Infiltrasi({ onTerm }: { onTerm: OnTerm }) {
  const clock = useClock()
  const t = clock ?? 0
  const drops = useMemo(() => Array.from({ length: 34 }, (_, i) => ({ x: (i * 47) % 380 + 10, d: (i * 0.37) % 1, s: 0.8 + ((i * 13) % 7) / 10 })), [])
  const side = (ox: number, forest: boolean) => {
    const C = forest ? 0.15 : 0.85
    const ground = (x: number) => 150 + x * 0.14
    return (
      <g transform={`translate(${ox},0)`}>
        {drops.map((d, i) => {
          const y = 40 + (((t * 120 * d.s) + d.d * 140) % 110)
          return <line key={i} x1={d.x} x2={d.x - 2} y1={y} y2={y + 7} className="bj-drop" />
        })}
        <path d={`M0,${ground(0)} L390,${ground(390)} L390,300 L0,300 Z`} className={forest ? 'bj-soil' : 'bj-soil bj-soil--sealed'} />
        {forest ? (
          [40, 110, 180, 250, 320].map(x => (
            <g key={x} transform={`translate(${x},${ground(x)})`}>
              <rect x={-3} y={-26} width={6} height={26} className="bj-trunk" />
              <circle cy={-36} r={18} className="bj-tree" />
              <path d="M-14,0 Q-10,22 -4,34 M0,0 L0,40 M12,0 Q8,20 14,32" className="bj-root" />
            </g>
          ))
        ) : (
          [30, 110, 200, 290].map((x, k) => (
            <g key={x} transform={`translate(${x},${ground(x)})`}>
              <rect x={-24} y={-(36 + (k % 2) * 16)} width={52} height={36 + (k % 2) * 16} className="bj-house" />
              <path d={`M-30,${-(36 + (k % 2) * 16)} L2,${-(58 + (k % 2) * 16)} L34,${-(36 + (k % 2) * 16)} Z`} className="bj-roof" />
            </g>
          ))
        )}
        {!forest && <rect x={0} y={ground(0) - 1} width={390} height={4} className="bj-asphalt" transform={`rotate(${Math.atan(0.14) * 180 / Math.PI} 0 ${ground(0)})`} />}
        {/* infiltration arrows down, run-off arrow along the slope; widths ∝ share */}
        {[90, 220, 340].map((x, k) => {
          const y0 = ground(x) + 10, y1 = y0 + 26 + 40 * (1 - C)
          const pulse = 0.55 + 0.45 * Math.sin(t * 3 + k)
          return <line key={x} x1={x} x2={x} y1={y0} y2={y1} className="bj-infil" strokeWidth={2 + 9 * (1 - C)} opacity={pulse} markerEnd="url(#bj-arrow-b)" />
        })}
        <line x1={20} y1={ground(20) - 12} x2={360} y2={ground(360) - 12} className="bj-run" strokeWidth={2 + 11 * C} markerEnd="url(#bj-arrow-r)" />
        <SvgTerm term="koefisien" onTerm={onTerm} x={195} y={26} textAnchor="middle" className="sim-label va-title">{forest ? 'Hutan' : 'Permukiman'}: C = {fmt(C, 2)} ⓘ</SvgTerm>
        <SvgTerm term="limpasan" onTerm={onTerm} x={200} y={ground(200) - 44} textAnchor="middle" className="sim-label">Limpasan {Math.round(C * 100)}% ⓘ</SvgTerm>
        <SvgTerm term="infiltrasi" onTerm={onTerm} x={200} y={286} textAnchor="middle" className="sim-label sim-label--light">Meresap ke tanah ±{Math.round((1 - C) * 100)}% ⓘ</SvgTerm>
      </g>
    )
  }
  return (
    <svg viewBox="0 0 800 300" className="sim-diagram" role="img" aria-label="Animasi hujan yang sama di lereng berhutan dan di lereng penuh rumah: di hutan sebagian besar air meresap, di kota sebagian besar mengalir di permukaan">
      <defs>
        <marker id="bj-arrow-b" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0,0 L10,5 L0,10 Z" fill="#1c7ed6" /></marker>
        <marker id="bj-arrow-r" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3.2" markerHeight="3.2" orient="auto"><path d="M0,0 L10,5 L0,10 Z" fill="#e8590c" /></marker>
      </defs>
      <rect x={0} y={0} width={800} height={300} className="va-sky" />
      {side(0, true)}
      {side(410, false)}
      <line x1={400} x2={400} y1={0} y2={300} className="bj-split" />
      <SvgTerm term="siklus" onTerm={onTerm} x={400} y={14} textAnchor="middle" className="sim-label">Hujan sama banyak di kedua sisi ⓘ</SvgTerm>
    </svg>
  )
}

/** Longitudinal profile of the Ciliwung from the real elevation data, source to sea. */
export function ProfilCiliwung({ das, outlet, marks, onTerm }: { das: Das; outlet: number; marks: { name: string; cell: number; term: string }[]; onTerm: OnTerm }) {
  const prof = useMemo(() => {
    // Walk upstream from the sea end of the river through the largest tributary each time.
    let mouth = outlet
    while (das.down[mouth] >= 0 && !das.sea[das.down[mouth]]) mouth = das.down[mouth]
    const ups = new Map<number, number>()
    for (let i = 0; i < das.down.length; i++) { const d = das.down[i]; if (d >= 0 && (!ups.has(d) || das.area[i] > das.area[ups.get(d)!])) ups.set(d, i) }
    const path = [mouth]
    while (ups.has(path[path.length - 1])) path.push(ups.get(path[path.length - 1])!)
    path.reverse() // source first
    const pts: { d: number; e: number; i: number }[] = []
    let d = 0
    for (let k = 0; k < path.length; k++) { if (k) d += das.step[path[k - 1]] / 1000; pts.push({ d, e: Math.max(0, das.elev[path[k]]), i: path[k] }) }
    // Smooth the noisy radar heights a little and keep the profile monotonic downstream.
    for (let k = pts.length - 2; k >= 0; k--) pts[k].e = Math.max(pts[k].e, pts[k + 1].e)
    return pts
  }, [das, outlet])
  const L = prof[prof.length - 1].d, top = prof[0].e
  const X = (d: number) => 60 + d / L * 710, Y = (e: number) => 260 - e / Math.max(top, 1) * 220
  const line = prof.map((p, k) => `${k ? 'L' : 'M'}${X(p.d).toFixed(1)},${Y(p.e).toFixed(1)}`).join(' ')
  const at = (cell: number) => prof.find(p => p.i === cell)
  const zoneX = (e: number) => { const p = prof.find(q => q.e <= e); return p ? X(p.d) : X(L) }
  return (
    <svg viewBox="0 0 800 320" className="sim-diagram" role="img" aria-label={`Profil memanjang Ciliwung dari hulu (${fmt(top)} m) sampai laut, panjang ±${fmt(L)} km menurut data ketinggian`}>
      <rect x={60} y={20} width={zoneX(250) - 60} height={240} className="bj-zone bj-zone--hulu" />
      <rect x={zoneX(250)} y={20} width={zoneX(25) - zoneX(250)} height={240} className="bj-zone bj-zone--tengah" />
      <rect x={zoneX(25)} y={20} width={770 - zoneX(25)} height={240} className="bj-zone bj-zone--hilir" />
      <path d={`${line} L770,260 L60,260 Z`} className="bj-profile-fill" />
      <path d={line} className="bj-profile" />
      {[0, 500, 1000, 1500, 2000, 2500].filter(e => e <= top).map(e => (
        <g key={e}><line x1={54} x2={60} y1={Y(e)} y2={Y(e)} className="sim-axis-line" /><text x={50} y={Y(e) + 4} textAnchor="end" className="sim-label sim-axis">{fmt(e)} m</text></g>
      ))}
      {Array.from({ length: Math.floor(L / 20) + 1 }, (_, k) => k * 20).map(d => (
        <text key={d} x={X(d)} y={278} textAnchor="middle" className="sim-label sim-axis">{d} km</text>
      ))}
      {marks.map(m => {
        const p = at(m.cell)
        if (!p) return null
        return (
          <g key={m.name}>
            <line x1={X(p.d)} x2={X(p.d)} y1={Y(p.e) - 4} y2={Y(p.e) - 34} className="bj-mark" />
            <rect x={X(p.d) - 4} y={Y(p.e) - 4} width={8} height={8} className="bj-mark-box" />
            <SvgTerm term={m.term} onTerm={onTerm} x={X(p.d)} y={Y(p.e) - 40} textAnchor="middle" className="sim-label">{m.name} · {fmt(p.e)} m ⓘ</SvgTerm>
          </g>
        )
      })}
      <SvgTerm term="hulu" onTerm={onTerm} x={(60 + zoneX(250)) / 2} y={40} textAnchor="middle" className="sim-label va-title">Hulu ⓘ</SvgTerm>
      <SvgTerm term="hulu" onTerm={onTerm} x={(zoneX(250) + zoneX(25)) / 2} y={40} textAnchor="middle" className="sim-label va-title">Tengah ⓘ</SvgTerm>
      <SvgTerm term="hulu" onTerm={onTerm} x={(zoneX(25) + 770) / 2} y={40} textAnchor="middle" className="sim-label va-title">Hilir ⓘ</SvgTerm>
      <SvgTerm term="gedepangrango" onTerm={onTerm} x={66} y={Y(top) - 6} className="sim-label">Lereng Gede–Pangrango ⓘ</SvgTerm>
      <SvgTerm term="dem" onTerm={onTerm} x={770} y={310} textAnchor="end" className="sim-label sim-label--light">Alur hasil data ketinggian ±{fmt(L)} km (kelokan kecil tidak terekam) ⓘ</SvgTerm>
    </svg>
  )
}

export type Curve = { name: string; values: number[]; cap?: number; tone: string; dashed?: boolean }
/** Hydrograph: discharge over time at the gauges, rain bars on top, the current time as a cursor. */
export function HydroChart({ curves, rain, time, onTerm }: { curves: Curve[]; rain: { mm: number; from: number; to: number }; time: number; onTerm: OnTerm }) {
  const W = 800, H = 340, x0 = 64, x1 = 780, y0 = 302, y1 = 110
  const max = Math.max(50, ...curves.flatMap(c => [...c.values, (c.cap ?? 0) * 1.05]))
  const nice = Math.pow(10, Math.floor(Math.log10(max))), step = max / nice > 5 ? nice : max / nice > 2 ? nice / 2 : nice / 5
  const X = (t: number) => x0 + t / HORIZON * (x1 - x0), Y = (q: number) => y0 - q / max * (y0 - y1)
  const rainH = Math.min(40, rain.mm * 0.7)
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="sim-diagram bj-hydro" role="img" aria-label="Hidrograf debit sungai terhadap waktu di pos pengamatan">
      {rain.mm > 0 && <rect x={X(rain.from)} y={22} width={X(rain.to) - X(rain.from)} height={rainH} className="bj-rainbar" />}
      <SvgTerm term="intensitas" onTerm={onTerm} x={X(rain.from) + 4} y={18} className="sim-label sim-axis">Hujan {fmt(rain.mm)} mm/jam ⓘ</SvgTerm>
      {Array.from({ length: Math.floor(max / step) + 1 }, (_, k) => k * step).map(q => (
        <g key={q}><line x1={x0} x2={x1} y1={Y(q)} y2={Y(q)} className="bj-grid" /><text x={x0 - 6} y={Y(q) + 4} textAnchor="end" className="sim-label sim-axis">{fmt(q)}</text></g>
      ))}
      {Array.from({ length: HORIZON / 6 + 1 }, (_, k) => k * 6).map(t => <text key={t} x={X(t)} y={y0 + 18} textAnchor="middle" className="sim-label sim-axis">{t} j</text>)}
      <text x={x0 - 56} y={y1 - 8} className="sim-label sim-axis">m³/detik</text>
      {curves.map(c => (
        <g key={c.name}>
          {c.cap !== undefined && <line x1={x0} x2={x1} y1={Y(c.cap)} y2={Y(c.cap)} stroke={c.tone} className="bj-cap" />}
          <path d={c.values.map((q, k) => `${k ? 'L' : 'M'}${X(k * DT).toFixed(1)},${Y(q).toFixed(1)}`).join(' ')} stroke={c.tone} className="bj-curve" strokeDasharray={c.dashed ? '6 4' : undefined} />
        </g>
      ))}
      <line x1={X(time)} x2={X(time)} y1={y1 - 10} y2={y0} className="bj-cursor" />
      <g transform={`translate(${x0 + 340},22)`}>
        {curves.map((c, k) => {
          const pk = Math.max(...c.values), pt = c.values.indexOf(pk) * DT
          return (
            <text key={c.name} y={k * 16} className="sim-label sim-axis" fill={c.tone}>
              ■ {c.name}: puncak {fmtQ(pk)}{pk > 0.5 ? ` pada jam ke-${fmt(pt, pt % 1 ? 1 : 0)}` : ''}
            </text>
          )
        })}
      </g>
      <SvgTerm term="hidrograf" onTerm={onTerm} x={x1} y={y0 + 34} textAnchor="end" className="sim-label">Hidrograf (jam sejak simulasi dimulai) ⓘ</SvgTerm>
      <SvgTerm term="kapasitas" onTerm={onTerm} x={x0} y={y0 + 34} className="sim-label">Garis putus-putus tipis = kapasitas alur ⓘ</SvgTerm>
    </svg>
  )
}
