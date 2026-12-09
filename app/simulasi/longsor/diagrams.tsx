'use client'

import { useState, type ReactNode } from 'react'
import { SvgTerm } from '../shared'
import { ROOT_C, SLOPE_CLASSES, SOIL, USE_NAME, factorOfSafety, pctOf, slopeClass } from './longsor-model'

type OnTerm = (t: string) => void
const fmt = (n: number, d = 0) => n.toLocaleString('id-ID', { maximumFractionDigits: d, minimumFractionDigits: d })

/** Degrees vs percent: a right triangle whose angle follows a slider. */
export function Kemiringan({ onTerm }: { onTerm: OnTerm }) {
  const [deg, setDeg] = useState(20)
  const pct = pctOf(deg), cls = SLOPE_CLASSES[slopeClass(deg)]
  const run = 300, rise = Math.min(250, run * Math.tan(deg * Math.PI / 180)), runShown = rise < run * Math.tan(deg * Math.PI / 180) ? rise / Math.tan(deg * Math.PI / 180) : run
  const x0 = 60, y0 = 280
  return (
    <div className="ls-kem">
      <label className="ls-kem-ctl"><span>Sudut lereng: <strong>{deg}°</strong> = <strong>{fmt(pct)}%</strong></span>
        <input type="range" min={1} max={60} step={1} value={deg} onChange={e => setDeg(Number(e.target.value))} aria-label="Sudut lereng dalam derajat" /></label>
      <svg viewBox="0 0 560 310" className="sim-diagram ls-svg" role="img" aria-label={`Segitiga lereng ${deg} derajat atau ${Math.round(pct)} persen, kelas ${cls.name}`}>
        <path d={`M${x0},${y0} L${x0 + runShown},${y0} L${x0 + runShown},${y0 - rise} Z`} fill={cls.tone} stroke="#1b322b" strokeWidth={1.5} />
        <path d={`M${x0 + 46},${y0} A46,46 0 0 0 ${x0 + 46 * Math.cos(deg * Math.PI / 180)},${y0 - 46 * Math.sin(deg * Math.PI / 180)}`} fill="none" stroke="#1b322b" />
        <text x={x0 + 54} y={y0 - 8} className="sim-label">{deg}°</text>
        <rect x={x0 + runShown - 12} y={y0 - 12} width={12} height={12} fill="none" stroke="#1b322b" />
        <text x={x0 + runShown / 2} y={y0 + 20} textAnchor="middle" className="sim-label">mendatar 100 m</text>
        <text x={x0 + runShown + 8} y={y0 - rise / 2} className="sim-label">naik {fmt(pct)} m</text>
        <SvgTerm term="derajatpersen" onTerm={onTerm} x={380} y={40} className="sim-label va-title">tan {deg}° × 100 = {fmt(pct)}% ⓘ</SvgTerm>
        <SvgTerm term="kelaslereng" onTerm={onTerm} x={380} y={66} className="sim-label">Kelas: {cls.name} ⓘ</SvgTerm>
        {pct >= 40 && <SvgTerm term="kawasanlindung" onTerm={onTerm} x={380} y={90} className="sim-label">≥ 40%: kriteria kawasan lindung ⓘ</SvgTerm>}
      </svg>
      <ol className="ls-classbar" aria-label="Lima kelas kemiringan lereng">
        {SLOPE_CLASSES.map((c, k) => (
          <li key={c.name} data-on={k === slopeClass(deg)} style={{ background: c.tone }}>
            <strong>{c.name}</strong>
            <small>{k === 0 ? '0' : SLOPE_CLASSES[k - 1].max}{c.max === Infinity ? '+' : `–${c.max}`}%</small>
          </li>
        ))}
      </ol>
    </div>
  )
}

/** Block on a slope: driving vs resisting forces and the factor of safety for the chosen conditions. */
export function GayaLereng({ onTerm, wet, quake, use, deg, setDeg }: { onTerm: OnTerm; wet: number; quake: number; use: number; deg: number; setDeg: (d: number) => void }) {
  const fs = factorOfSafety(deg, wet, quake, ROOT_C[use])
  const t = deg * Math.PI / 180, cos = Math.cos(t), sin = Math.sin(t)
  const { c, phi, gamma, gammaW, z } = SOIL
  const drive = gamma * z * cos * (sin + quake * cos)
  const resist = c + ROOT_C[use] + Math.max(0, gamma * z * cos * (cos - quake * sin) - wet * gammaW * z * cos * cos) * Math.tan(phi * Math.PI / 180)
  // Slope surface from (40,300) up at angle deg; soil layer drawn as a slab.
  const x0 = 40, y0 = 330, L = Math.min(440, (y0 - 80) / Math.max(0.01, Math.sin(deg * Math.PI / 180)))
  const ex = x0 + L * cos, ey = y0 - L * sin
  const nx = sin, ny = cos   // inward normal (into the ground)
  const th = 34
  const mid = 0.55, bx = x0 + L * mid * cos, by = y0 - L * mid * sin
  const scale = 2.2
  const arrow = (x: number, y: number, dx: number, dy: number, cls: string) => <line x1={x} y1={y} x2={x + dx} y2={y + dy} className={cls} markerEnd={`url(#ls-arr-${cls.includes('drive') ? 'd' : 'r'})`} />
  const state = fs < 1 ? 'runtuh' : fs < 1.5 ? 'kritis' : 'aman'
  return (
    <div className="ls-gaya">
      <label className="ls-kem-ctl"><span>Sudut lereng: <strong>{deg}°</strong> ({fmt(pctOf(deg))}%)</span>
        <input type="range" min={5} max={55} step={1} value={deg} onChange={e => setDeg(Number(e.target.value))} aria-label="Sudut lereng" /></label>
      <svg viewBox="0 0 640 380" className="sim-diagram ls-svg" role="img" aria-label={`Lapisan tanah di lereng ${deg} derajat: faktor keamanan ${fmt(fs, 2)}`}>
        <defs>
          <marker id="ls-arr-d" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 Z" fill="#d6336c" /></marker>
          <marker id="ls-arr-r" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 Z" fill="#2b8a3e" /></marker>
        </defs>
        <path d={`M${x0},${y0} L${ex},${ey} L${ex + nx * th * 3},${ey + ny * th * 3} L${x0 + nx * th * 3},380 L0,380 L0,${y0} Z`} className="ls-rock" />
        <path d={`M${x0},${y0} L${ex},${ey} L${ex + nx * th},${ey + ny * th} L${x0 + nx * th},${y0 + ny * th} Z`} className="ls-soil" />
        {wet > 0 && <path d={`M${x0 + nx * th * (1 - wet)},${y0 + ny * th * (1 - wet)} L${ex + nx * th * (1 - wet)},${ey + ny * th * (1 - wet)} L${ex + nx * th},${ey + ny * th} L${x0 + nx * th},${y0 + ny * th} Z`} className="ls-water" />}
        <line x1={x0 + nx * th} y1={y0 + ny * th} x2={ex + nx * th} y2={ey + ny * th} className="ls-slip" />
        {use === 0 && [0.2, 0.4, 0.6, 0.8].map(f => { const px = x0 + L * f * cos, py = y0 - L * f * sin; return <g key={f}><line x1={px} y1={py} x2={px} y2={py - 26} className="bj-trunk" stroke="#6b4f2a" strokeWidth={4} /><circle cx={px} cy={py - 34} r={13} className="bj-tree" /><path d={`M${px},${py} l${nx * 30},${ny * 30} M${px - 6},${py + 2} l${nx * 22 - 6},${ny * 22} M${px + 6},${py - 2} l${nx * 22 + 6},${ny * 22}`} className="bj-root" /></g> })}
        {use === 1 && [0.15, 0.3, 0.45, 0.6, 0.75, 0.9].map(f => { const px = x0 + L * f * cos, py = y0 - L * f * sin; return <ellipse key={f} cx={px} cy={py - 6} rx={13} ry={7} className="ls-tea" /> })}
        {use === 2 && [0.3, 0.7].map(f => { const px = x0 + L * f * cos, py = y0 - L * f * sin; return <g key={f}><rect x={px - 16} y={py - 26} width={32} height={26} className="bj-house" /><path d={`M${px - 20},${py - 26} L${px},${py - 40} L${px + 20},${py - 26} Z`} className="bj-roof" /></g> })}
        {/* forces on a block of soil */}
        <circle cx={bx + nx * th / 2} cy={by + ny * th / 2} r={4} fill="#1b322b" />
        {arrow(bx + nx * th / 2, by + ny * th / 2, -cos * drive * scale, sin * drive * scale, 'ls-drive')}
        {arrow(bx + nx * th / 2, by + ny * th / 2, cos * resist * scale, -sin * resist * scale, 'ls-resist')}
        <SvgTerm term="gayapenggerak" onTerm={onTerm} x={bx - cos * drive * scale - 6} y={by + sin * drive * scale + 40} textAnchor="middle" className="sim-label ls-lab-drive">Penggerak {fmt(drive, 1)} kPa ⓘ</SvgTerm>
        <SvgTerm term="gayapenahan" onTerm={onTerm} x={Math.min(560, bx + cos * resist * scale)} y={by - sin * resist * scale - 30} textAnchor="middle" className="sim-label ls-lab-resist">Penahan {fmt(resist, 1)} kPa ⓘ</SvgTerm>
        <SvgTerm term="bidanggelincir" onTerm={onTerm} x={x0 + L * 0.82 * cos + nx * th + 12} y={y0 - L * 0.82 * sin + ny * th + 22} className="sim-label">Bidang gelincir ⓘ</SvgTerm>
        {wet > 0 && <SvgTerm term="airpori" onTerm={onTerm} x={x0 + L * 0.3 * cos + nx * th + 12} y={y0 - L * 0.3 * sin + ny * th + 26} className="sim-label">Muka air {Math.round(wet * 100)}% tebal tanah ⓘ</SvgTerm>}
        <SvgTerm term="faktorkeamanan" onTerm={onTerm} x={620} y={40} textAnchor="end" className={`sim-label va-title ls-fs ls-fs--${state}`}>FK = {fmt(resist, 1)} ÷ {fmt(drive, 1)} = {fmt(fs, 2)} ⓘ</SvgTerm>
        <text x={620} y={64} textAnchor="end" className="sim-label">{state === 'runtuh' ? 'Lereng runtuh (FK < 1)' : state === 'kritis' ? 'Kritis (FK 1–1,5)' : 'Aman (FK > 1,5)'}</text>
        <SvgTerm term="akar" onTerm={onTerm} x={620} y={88} textAnchor="end" className="sim-label">{USE_NAME[use]}: akar +{fmt(ROOT_C[use], 1)} kPa ⓘ</SvgTerm>
        {quake > 0 && <SvgTerm term="gempa" onTerm={onTerm} x={620} y={110} textAnchor="end" className="sim-label">Guncangan k = {fmt(quake, 2)} g ⓘ</SvgTerm>}
      </svg>
    </div>
  )
}

/** The six kinds of mass movement used by Badan Geologi, each as a small sketch. */
export function JenisGerakan({ onTerm }: { onTerm: OnTerm }) {
  const items: { term: string; name: string; note: string; art: ReactNode }[] = [
    { term: 'translasi', name: 'Longsoran translasi', note: 'Meluncur di bidang rata', art: <><path d="M10,110 L150,30 L170,30 L170,130 L10,130 Z" className="ls-rock" /><path d="M30,98 L120,47 L132,62 L44,112 Z" className="ls-soil" /><line x1={50} y1={112} x2={20} y2={128} className="ls-move" markerEnd="url(#ls-arr-m)" /></> },
    { term: 'rotasi', name: 'Longsoran rotasi', note: 'Bidang cekung, blok berputar', art: <><path d="M10,110 L150,30 L170,30 L170,130 L10,130 Z" className="ls-rock" /><path d="M120,47 Q60,120 30,98 L40,94 Q70,70 118,50 Z" className="ls-soil" /><path d="M110,70 q-20,22 -50,26" className="ls-move" markerEnd="url(#ls-arr-m)" fill="none" /></> },
    { term: 'blok', name: 'Pergerakan blok', note: 'Batuan utuh bergeser', art: <><path d="M10,110 L150,30 L170,30 L170,130 L10,130 Z" className="ls-rock" /><rect x={70} y={50} width={40} height={26} transform="rotate(-30 90 63)" className="ls-block" /><line x1={70} y1={86} x2={40} y2={103} className="ls-move" markerEnd="url(#ls-arr-m)" /></> },
    { term: 'runtuhan', name: 'Runtuhan batu', note: 'Jatuh bebas dari tebing', art: <><path d="M10,130 L10,120 L100,120 L110,20 L170,20 L170,130 Z" className="ls-rock" /><circle cx={92} cy={50} r={8} className="ls-block" /><circle cx={70} cy={92} r={6} className="ls-block" /><path d="M100,30 q-10,30 -26,58" className="ls-move" fill="none" markerEnd="url(#ls-arr-m)" /></> },
    { term: 'rayapan', name: 'Rayapan tanah', note: 'Sangat lambat, tiang miring', art: <><path d="M10,110 L150,30 L170,30 L170,130 L10,130 Z" className="ls-soil" />{[50, 90, 130].map(x => <line key={x} x1={x} y1={110 - (x - 10) * 80 / 140} x2={x - 10} y2={110 - (x - 10) * 80 / 140 - 34} className="ls-pole" />)}<text x={96} y={124} className="sim-label">mm–cm/tahun</text></> },
    { term: 'aliranbahan', name: 'Aliran bahan rombakan', note: 'Lumpur, batu, kayu mengalir cepat', art: <><path d="M10,110 L150,30 L170,30 L170,130 L10,130 Z" className="ls-rock" /><path d="M140,38 Q100,70 70,80 Q40,92 10,112 L10,124 Q50,104 80,94 Q110,80 150,42 Z" className="ls-debris" />{[40, 70, 100].map(x => <circle key={x} cx={x} cy={112 - (x - 10) * 0.6} r={3} className="ls-block" />)}</> },
  ]
  return (
    <ul className="ls-types">
      {items.map(it => (
        <li key={it.term}>
          <button type="button" onClick={() => onTerm(it.term)}>
            <svg viewBox="0 0 180 140" aria-hidden="true">
              <defs><marker id="ls-arr-m" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 Z" fill="#d6336c" /></marker></defs>
              {it.art}
            </svg>
            <strong>{it.name} ⓘ</strong>
            <small>{it.note}</small>
          </button>
        </li>
      ))}
    </ul>
  )
}

/** A slope house scene with the warning signs of an impending landslide. */
export function TandaLongsor({ onTerm }: { onTerm: OnTerm }) {
  return (
    <svg viewBox="0 0 720 320" className="sim-diagram ls-svg ls-svg--wide" role="img" aria-label="Lereng dengan tanda-tanda awal longsor: retakan di atas, pohon dan tiang miring, mata air baru di kaki lereng, rumah retak">
      <path d="M0,70 L200,70 Q330,90 470,230 L720,250 L720,320 L0,320 Z" className="ls-soil" />
      <path d="M0,150 L200,150 Q330,170 470,290 L720,300 L720,320 L0,320 Z" className="ls-rock" />
      {/* crack at the head */}
      <path d="M215,72 l8,10 l-6,8 l9,9 l-5,9" className="ls-crack" />
      <path d="M235,76 q20,6 34,16" className="ls-crack" />
      <SvgTerm term="retakan" onTerm={onTerm} x={160} y={40} className="sim-label va-title">Retakan melengkung di atas lereng ⓘ</SvgTerm>
      {/* leaning tree and pole */}
      <g transform="translate(330,118) rotate(18)"><rect x={-3} y={-40} width={6} height={40} fill="#6b4f2a" /><circle cy={-50} r={16} className="bj-tree" /></g>
      <g transform="translate(395,170) rotate(14)"><line x1={0} y1={0} x2={0} y2={-56} className="ls-pole" /><line x1={-10} y1={-50} x2={10} y2={-50} className="ls-pole" /></g>
      <SvgTerm term="pohonmiring" onTerm={onTerm} x={420} y={92} className="sim-label">Pohon & tiang miring ⓘ</SvgTerm>
      {/* house with cracks at the toe */}
      <g transform="translate(520,234)"><rect x={-32} y={-40} width={64} height={40} className="bj-house" /><path d="M-38,-40 L0,-64 L38,-40 Z" className="bj-roof" /><path d="M-10,-38 l6,10 l-5,8 l6,10" className="ls-crack" /></g>
      <SvgTerm term="tanda" onTerm={onTerm} x={520} y={160} textAnchor="middle" className="sim-label">Dinding retak, pintu macet ⓘ</SvgTerm>
      {/* seepage */}
      <path d="M450,236 q10,10 30,12 q20,2 40,10" className="ls-seep" />
      <SvgTerm term="mataair" onTerm={onTerm} x={300} y={290} className="sim-label">Mata air baru, air keruh ⓘ</SvgTerm>
      {/* pebbles */}
      {[[300, 100], [312, 112], [360, 148]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={3} className="ls-block" />)}
      <SvgTerm term="peringatandini" onTerm={onTerm} x={20} y={300} className="sim-label">Bila muncul: lapor & mengungsi ⓘ</SvgTerm>
    </svg>
  )
}
