'use client'

import { useEffect, useState, type ReactNode } from 'react'
import { SvgTerm } from '../shared'
import { FAMOUS, VEI_SCALE, type Eruption, type Viscosity } from './volcano-model'

type OnTerm = (t: string) => void

/** Animation clock in seconds; null until mounted so server and browser render the same frame. */
function useClock() {
  const [t, setT] = useState<number | null>(null)
  useEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0
    const start = performance.now()
    const tick = (now: number) => { setT(still ? 1.3 : (now - start) / 1000); if (!still) raf = requestAnimationFrame(tick) }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])
  return t
}

const frac = (x: number) => x - Math.floor(x)
const rnd = (i: number) => frac(Math.sin(i * 127.1 + 311.7) * 43758.5453)

/** Cross-section of a subduction zone: where the magma of Indonesia's volcanoes comes from. */
export function SubductionMagma({ onTerm }: { onTerm: OnTerm }) {
  const clock = useClock()
  const t = clock ?? 0
  return (
    <svg viewBox="0 0 800 340" className="sim-diagram va-section" role="img" aria-label="Penampang zona subduksi: lempeng samudra menunjam, melepaskan air, mantel meleleh sebagian, magma naik membentuk gunung api">
      <rect x={0} y={0} width={800} height={340} className="va-sky" />
      <rect x={0} y={92} width={800} height={248} className="va-mantle" />
      <path d="M0,70 L295,70 L295,92 L0,92 Z" className="va-sea" />
      {/* subducting slab: top surface y = 140 + (x − 360) × 0.452 beyond x = 360 */}
      <path d="M0,92 L280,92 C320,95 340,120 360,140 L800,339 L800,340 L760,340 L345,162 C318,138 298,118 262,118 L0,118 Z" className="va-slab" />
      <path d="M296,72 Q330,64 360,62 L470,56 L520,30 L545,30 L570,56 L800,60 L800,120 L380,120 Q330,112 296,72 Z" className="va-crust" />
      {[0, 1, 2, 3, 4].map(i => {
        const x = 470 + i * 22, y0 = 140 + (x - 360) * 0.452 - 3
        const f = frac(t * 0.35 + i * 0.2)
        return <circle key={i} cx={x + f * 4} cy={y0 - f * 26} r={3} className="va-water" opacity={1 - f} />
      })}
      <ellipse cx={530} cy={178} rx={58} ry={22} className="va-melt" />
      <path d="M523,166 C520,130 528,110 532,52 L538,52 C540,110 548,130 545,166 Z" className="va-magma" />
      <ellipse cx={534} cy={100} rx={26} ry={9} className="va-magma" />
      {[0, 1, 2].map(i => {
        const f = frac(t * 0.25 + i / 3)
        return <circle key={i} cx={534} cy={168 - f * 110} r={4} className="va-blob" opacity={1 - f * 0.6} />
      })}
      <text x={110} y={112} className="tec-arrow va-arrow">▶ ▶ ▶</text>
      <SvgTerm term="subduksi" onTerm={onTerm} x={30} y={150} className="sim-label sim-label--light">Lempeng samudra menunjam ⓘ</SvgTerm>
      <SvgTerm term="palung" onTerm={onTerm} x={286} y={58} textAnchor="end" className="sim-label">Palung ⓘ</SvgTerm>
      <SvgTerm term="busur" onTerm={onTerm} x={560} y={22} className="sim-label">Gunung api (busur vulkanik) ⓘ</SvgTerm>
      <SvgTerm term="dapurmagma" onTerm={onTerm} x={566} y={104} className="sim-label">Dapur magma ⓘ</SvgTerm>
      <SvgTerm term="pelelehan" onTerm={onTerm} x={596} y={176} className="sim-label sim-label--light">Mantel meleleh sebagian ⓘ</SvgTerm>
      <text x={596} y={192} className="sim-label sim-label--light">(lempeng di kedalaman ±100 km)</text>
      <SvgTerm term="pelelehan" onTerm={onTerm} x={612} y={240} className="sim-label sim-label--light">Air dilepas lempeng ⓘ</SvgTerm>
      <SvgTerm term="astenosfer" onTerm={onTerm} x={200} y={280} className="sim-label sim-label--light">Mantel (astenosfer) ⓘ</SvgTerm>
      <text x={20} y={328} className="sim-label sim-label--light">Penampang disederhanakan, tidak berskala.</text>
    </svg>
  )
}

/** Strato or shield profile, chamber, conduit and an animated eruption of the chosen type. */
export function EruptionLab({ type, viscosity, lake, onTerm }: { type: Eruption; viscosity: Viscosity; lake: boolean; onTerm: OnTerm }) {
  const clock = useClock()
  const t = clock ?? 0
  const shield = viscosity === 'encer'
  const peakY = shield ? 215 : 112
  const [cl, cr] = shield ? [370, 430] : [385, 415]
  const [bl, br] = shield ? [60, 740] : [190, 610]
  // Flanks are the same quadratic curves as the drawn profile, so flows stay on the slope.
  const ctrl: [number, number] = shield ? [550, 250] : [470, 240]
  const flank = (f: number, side: 1 | -1): [number, number] => {
    const p0 = side === 1 ? cr : cl, c = side === 1 ? ctrl[0] : 800 - ctrl[0], p2 = side === 1 ? br : bl
    return [(1 - f) ** 2 * p0 + 2 * (1 - f) * f * c + f * f * p2, (1 - f) ** 2 * peakY + 2 * (1 - f) * f * ctrl[1] + f * f * 300]
  }
  const magma = viscosity === 'encer' ? '#f76707' : viscosity === 'sedang' ? '#d9480f' : '#a33a12'
  const key = type.key
  // A Plinian column dwarfs the volcano, so the cone is drawn smaller to leave room for it.
  const sc = key === 'perret' ? 0.6 : 1
  const top = 300 - (300 - peakY) * sc
  const fx: ReactNode[] = []

  if (clock !== null) {
    if (key === 'hawaii') {
      for (let i = 0; i < 40; i++) {
        const f = frac(t * 0.9 + i / 40), a = (rnd(i) - 0.5) * 1.1, v = 70 + rnd(i + 7) * 40
        fx.push(<circle key={`f${i}`} cx={400 + a * v * f} cy={peakY - v * f + 120 * f * f} r={2.6} fill="#ffa94d" opacity={1 - f * 0.5} />)
      }
      for (const side of [1, -1] as const) {
        const g = 0.25 + 0.75 * frac(t / 9)
        const pts = Array.from({ length: 12 }, (_, i) => flank(g * i / 11, side))
        fx.push(<polyline key={`l${side}`} points={pts.map(p => `${p[0]},${p[1] - 3}`).join(' ')} className="va-lava" />)
      }
    }
    if (key === 'stromboli') {
      const cycle = t / 2.4, f = frac(cycle), n = Math.floor(cycle)
      for (let i = 0; i < 18; i++) {
        const a = (rnd(i + n * 31) - 0.5) * 2.4, v = 90 + rnd(i + n * 17) * 70
        const x = 400 + a * 60 * f, y = peakY - v * f * 1.6 + 170 * f * f
        if (y < 300) fx.push(<circle key={`b${i}`} cx={x} cy={y} r={3.2} fill="#ff922b" stroke="#c92a2a" strokeWidth={0.8} />)
      }
      fx.push(<circle key="gas" cx={400} cy={peakY - 18 - f * 30} r={10 + f * 18} className="va-gas" opacity={0.5 - f * 0.4} />)
    }
    if (key === 'vulkano' || key === 'perret' || key === 'stvincent') {
      const tall = key === 'perret' ? top - 75 : key === 'vulkano' ? 95 : 80
      const period = key === 'perret' ? 8 : 4.5
      const f = Math.min(1, frac(t / period) * 1.25)
      for (let i = 0; i < 26; i++) {
        const h = Math.min(f, i / 26) * tall, w = key === 'perret' ? 22 + (i / 26) * 26 : 10 + (i / 26) * 40
        const y = top - 10 - h
        if (y < 6) continue
        fx.push(<circle key={`c${i}`} cx={400 + Math.sin(i * 2.1 + t) * w * 0.4} cy={y} r={w * 0.55} className="va-ash" opacity={0.85 - (1 - f) * 0.2} />)
      }
      if (key === 'perret' && f > 0.7) {
        const u = (f - 0.7) / 0.3
        fx.push(<ellipse key="umb" cx={400} cy={58} rx={60 + u * 300} ry={12 + u * 8} className="va-ash" opacity={0.9} />)
      }
      if (key === 'stvincent') {
        const g = Math.min(1, frac(t / 4.5) * 1.4)
        const pts = Array.from({ length: 14 }, (_, i) => flank(g * i / 13, 1))
        fx.push(<polyline key="lahar" points={pts.map(p => `${p[0]},${p[1] - 4}`).join(' ')} className="va-lahar" />)
      }
    }
    if (key === 'merapi' || key === 'pelee') {
      const grow = key === 'merapi' ? 0.6 + 0.4 * frac(t / 6) : 1
      fx.push(<ellipse key="dome" cx={400} cy={peakY} rx={22 * grow} ry={14 * grow} fill={magma} stroke="#5c1d0a" strokeWidth={1.2} />)
      if (key === 'merapi') {
        const f = frac(t / 6)
        if (f > 0.55) {
          const g = (f - 0.55) / 0.45
          for (let i = 0; i < 14; i++) {
            const [x, y] = flank(Math.max(0, g - i * 0.04), 1)
            fx.push(<circle key={`p${i}`} cx={x} cy={y - 8 - i * 0.6} r={9 + i * 0.7} className="va-pyro" opacity={0.85 - i * 0.04} />)
          }
        }
      } else {
        const f = frac(t / 5)
        for (let i = 0; i < 30; i++) {
          const a = -0.15 + rnd(i) * 0.45, v = 60 + rnd(i + 3) * 280
          fx.push(<circle key={`x${i}`} cx={412 + Math.cos(a) * v * f} cy={peakY + 10 + Math.sin(a) * v * f} r={5 + f * 8} className="va-pyro" opacity={0.9 - f * 0.6} />)
        }
      }
    }
  }

  const profile = shield
    ? `M${bl},300 Q250,250 ${cl},${peakY} L${cr},${peakY} Q550,250 ${br},300 Z`
    : `M${bl},300 Q330,240 ${cl},${peakY} L392,${peakY + 8} L408,${peakY + 8} L${cr},${peakY} Q470,240 ${br},300 Z`
  return (
    <svg viewBox="0 0 800 380" className="sim-diagram va-lab" role="img" aria-label={`Animasi letusan ${type.name}`}>
      <rect x={0} y={0} width={800} height={300} className="va-sky" />
      <rect x={0} y={300} width={800} height={80} className="va-ground" />
      <ellipse cx={400} cy={348} rx={92} ry={22} fill={magma} stroke="#5c1d0a" />
      <path d="M394,340 L394,298 L406,298 L406,340 Z" fill={magma} />
      <g transform={sc === 1 ? undefined : `translate(400,300) scale(${sc}) translate(-400,-300)`}>
        <path d={profile} className="va-cone" />
        {!shield && [0.3, 0.55, 0.8].map(f => {
          const [x1, y1] = flank(f, -1), [x2] = flank(f, 1)
          return <line key={f} x1={x1 + 6} y1={y1} x2={x2 - 6} y2={y1} className="va-layer" />
        })}
        <path d={`M394,300 L394,${peakY + 6} L406,${peakY + 6} L406,300 Z`} fill={magma} />
        {lake && key === 'stvincent' && <ellipse cx={400} cy={peakY + 2} rx={16} ry={5} className="va-lake" />}
      </g>
      {fx}
      <SvgTerm term={key} onTerm={onTerm} x={20} y={24} className="sim-label va-title">{type.name} ⓘ</SvgTerm>
      <SvgTerm term="dapurmagma" onTerm={onTerm} x={500} y={352} className="sim-label sim-label--light">Dapur magma ⓘ</SvgTerm>
      <SvgTerm term="kepundan" onTerm={onTerm} x={414} y={286} className="sim-label sim-label--light">Pipa kepundan ⓘ</SvgTerm>
      <SvgTerm term={shield ? 'perisai' : 'strato'} onTerm={onTerm} x={20} y={290} className="sim-label">{shield ? 'Lereng landai: gunung api perisai' : 'Lereng curam berlapis: strato'} ⓘ</SvgTerm>
      {key === 'merapi' && <SvgTerm term="kubahlava" onTerm={onTerm} x={436} y={peakY - 10} className="sim-label">Kubah lava ⓘ</SvgTerm>}
      {key === 'merapi' && <SvgTerm term="awanpanas" onTerm={onTerm} x={560} y={226} className="sim-label">Awan panas guguran ⓘ</SvgTerm>}
      {key === 'pelee' && <SvgTerm term="awanpanas" onTerm={onTerm} x={560} y={170} className="sim-label">Letusan menyamping + awan panas ⓘ</SvgTerm>}
      {key === 'stvincent' && <SvgTerm term="lahar" onTerm={onTerm} x={560} y={226} className="sim-label">Lahar letusan (air danau kawah) ⓘ</SvgTerm>}
      {key === 'stromboli' && <SvgTerm term="piroklastik" onTerm={onTerm} x={470} y={70} className="sim-label">Bom &amp; lapili pijar ⓘ</SvgTerm>}
      {key === 'hawaii' && <SvgTerm term="lava" onTerm={onTerm} x={560} y={236} className="sim-label">Aliran lava encer ⓘ</SvgTerm>}
      {(key === 'vulkano' || key === 'perret') && <SvgTerm term="kolomletusan" onTerm={onTerm} x={key === 'perret' ? 560 : 470} y={key === 'perret' ? 150 : 90} className="sim-label">Kolom letusan (abu) ⓘ</SvgTerm>}
      <text x={780} y={372} textAnchor="end" className="sim-label sim-label--light">Ilustrasi, tidak berskala</text>
    </svg>
  )
}

export type ShapeKey = 'perisai' | 'strato' | 'sinder' | 'maar' | 'kaldera' | 'kubahlava' | 'linier'
export const SHAPES: Record<ShapeKey, { name: string; example: string; note: string }> = {
  perisai: { name: 'Perisai', example: 'Mauna Loa, Hawaii', note: 'Lava encer mengalir jauh sehingga lerengnya sangat landai (±2°–10°) dan alasnya sangat lebar.' },
  strato: { name: 'Strato (kerucut berlapis)', example: 'Merapi, Semeru, Fuji', note: 'Lapisan lava dan piroklastik bergantian. Bentuk paling umum di Indonesia.' },
  sinder: { name: 'Kerucut sinder', example: 'Parícutin, Meksiko', note: 'Kerucut kecil dan curam dari tumpukan lapili/sinder di sekitar satu lubang.' },
  maar: { name: 'Maar', example: 'Ranu Klakah dan ranu lain di kaki Lamongan', note: 'Satu letusan eksplosif (sering karena magma bertemu air tanah) membuat cekungan; tanggulnya rendah, sering terisi air menjadi danau.' },
  kaldera: { name: 'Kaldera', example: 'Toba, Tengger (Bromo), Rinjani', note: 'Puncak runtuh ke dapur magma yang kosong setelah letusan raksasa. Lebarnya bisa puluhan km.' },
  kubahlava: { name: 'Kubah lava', example: 'Kubah lava Merapi', note: 'Lava sangat kental menumpuk di atas lubang kawah. Bila longsor menjadi awan panas guguran.' },
  linier: { name: 'Erupsi linier (celah)', example: 'Laki, Islandia 1783', note: 'Magma keluar dari retakan panjang, bukan satu kawah. Menghasilkan dataran lava.' },
}

/** Volcano landforms side by side (vertical scale exaggerated). */
export function Shapes({ shape, onTerm }: { shape: ShapeKey; onTerm: OnTerm }) {
  const s = SHAPES[shape]
  const g = 260
  const body: Record<ShapeKey, ReactNode> = {
    perisai: <path d={`M40,${g} Q220,200 380,170 L420,170 Q580,200 760,${g} Z`} className="va-cone" />,
    strato: <>
      <path d={`M200,${g} Q330,200 385,60 L398,70 L410,60 Q470,200 600,${g} Z`} className="va-cone" />
      {[110, 150, 190, 225].map((y, i) => <line key={y} x1={360 - i * 30} y1={y} x2={440 + i * 30} y2={y} className="va-layer" />)}
    </>,
    sinder: <path d={`M300,${g} L375,150 L390,160 L410,160 L425,150 L500,${g} Z`} className="va-cone va-cone--sinder" />,
    maar: <>
      <path d={`M140,${g} Q260,238 300,232 Q330,${g + 40} 400,${g + 46} Q470,${g + 40} 500,232 Q540,238 660,${g} Z`} className="va-cone" />
      <path d={`M318,${g + 4} Q400,${g + 40} 482,${g + 4} Z`} className="va-lake" />
    </>,
    kaldera: <>
      <path d={`M60,${g} Q170,170 230,120 L250,128 Q300,190 400,196 Q500,190 550,128 L570,120 Q630,170 740,${g} Z`} className="va-cone" />
      <path d={`M368,196 L388,160 L400,166 L412,160 L432,196 Z`} className="va-cone va-cone--young" />
      <path d={`M140,100 Q400,10 660,100`} className="va-ghost" />
    </>,
    kubahlava: <>
      <path d={`M220,${g} Q330,200 370,120 L430,120 Q470,200 580,${g} Z`} className="va-cone" />
      <path d="M362,122 Q400,70 438,122 Z" className="va-dome" />
    </>,
    linier: <>
      <path d={`M20,${g} L780,${g} L780,${g - 18} L20,${g - 18} Z`} className="va-lavaplain" />
      {[120, 220, 320, 420, 520, 620].map((x, i) => <path key={x} d={`M${x},${g - 18} Q${x + 20},${g - 52 - (i % 2) * 14} ${x + 40},${g - 18}`} className="va-fissure" />)}
    </>,
  }
  return (
    <svg viewBox="0 0 800 320" className="sim-diagram" role="img" aria-label={`Penampang bentuk gunung api: ${s.name}`}>
      <rect x={0} y={0} width={800} height={g} className="va-sky" />
      <rect x={0} y={g} width={800} height={60} className="va-ground" />
      {body[shape]}
      <SvgTerm term={shape} onTerm={onTerm} x={20} y={30} className="sim-label va-title">{s.name} ⓘ</SvgTerm>
      <text x={20} y={50} className="sim-label sim-axis">Contoh: {s.example}</text>
      {shape === 'kaldera' && <SvgTerm term="kaldera" onTerm={onTerm} x={400} y={44} textAnchor="middle" className="sim-label">Garis putus-putus: gunung sebelum runtuh ⓘ</SvgTerm>}
      {shape === 'kaldera' && <text x={400} y={152} textAnchor="middle" className="sim-label">Gunung baru di dalam kaldera</text>}
      {shape === 'maar' && <text x={400} y={g + 70 - 30} textAnchor="middle" className="sim-label sim-label--light">Danau maar</text>}
      {shape === 'linier' && <text x={400} y={g - 60} textAnchor="middle" className="sim-label">Air mancur lava sepanjang retakan</text>}
      <text x={780} y={312} textAnchor="end" className="sim-label sim-label--light">Skala vertikal dilebihkan</text>
    </svg>
  )
}

/** Volcanic Explosivity Index: each step ~10× more material, with real eruptions placed on it. */
export function VeiChart({ onTerm }: { onTerm: OnTerm }) {
  const L = 50, W = 720, base = 300, colW = W / 9
  return (
    <svg viewBox="0 0 800 370" className="sim-diagram" role="img" aria-label="Skala VEI 0 sampai 8 dengan contoh letusan nyata">
      {VEI_SCALE.map(v => {
        const h = 22 + v.vei * 22
        const x = L + v.vei * colW
        return (
          <g key={v.vei}>
            <rect x={x + 6} y={base - h} width={colW - 12} height={h} rx={4} className="va-vei" style={{ opacity: 0.35 + v.vei * 0.08 }} />
            <text x={x + colW / 2} y={base + 18} textAnchor="middle" className="sim-label">VEI {v.vei}</text>
            <text x={x + colW / 2} y={base + 34} textAnchor="middle" className="sim-label sim-axis">{v.volume}</text>
          </g>
        )
      })}
      {FAMOUS.map((f, i) => {
        const above = FAMOUS.slice(i + 1).filter(o => o.vei === f.vei).length
        const x = L + f.vei * colW + colW / 2
        const y = base - (22 + f.vei * 22) - 22 - above * 32
        return (
          <SvgTerm key={f.name} term={f.term} onTerm={onTerm} x={x} y={y} textAnchor="middle" className="sim-label va-famous">
            <tspan x={x}>{f.name} ⓘ</tspan><tspan x={x} dy={13} className="va-famous-when">{f.when}</tspan>
          </SvgTerm>
        )
      })}
      <SvgTerm term="vei" onTerm={onTerm} x={20} y={24} className="sim-label va-title">Skala VEI: tiap naik 1 tingkat, material ±10× lebih banyak ⓘ</SvgTerm>
      <text x={20} y={362} className="sim-label sim-axis">Tinggi batang hanya menunjukkan urutan, bukan skala volume. Volume = material letusan (tefra).</text>
    </svg>
  )
}
