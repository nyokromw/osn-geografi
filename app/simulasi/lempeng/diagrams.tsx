'use client'

import { useEffect, useState } from 'react'
import { SvgTerm } from '../shared'
import { depthColor, loadTectonicData } from './tectonic-map'

type OnTerm = (t: string) => void
export type SectionKind = 'divergen' | 'subduksi' | 'kolisi' | 'transform'

/** Cross-section of the Earth's interior, radii to scale except the crust (thickened so it is visible). */
export function EarthLayers({ onTerm }: { onTerm: OnTerm }) {
  const cx = 250, cy = 300, R = 270
  const r = (km: number) => (km / 6371) * R
  const arc = (rad: number) => `M${cx - rad},${cy} A${rad},${rad} 0 0 1 ${cx + rad},${cy} Z`
  // Leader from a point inside the layer (radius, angle) to its label on the right.
  const label = (rad: number, deg: number, ly: number, term: string, title: string, detail: string) => {
    const a = deg * Math.PI / 180, px = cx + rad * Math.cos(a), py = cy - rad * Math.sin(a)
    return (
      <g key={title}>
        <polyline points={`${px},${py} 530,${ly} 548,${ly}`} className="tec-leader" />
        <circle cx={px} cy={py} r={3} className="tec-leader-dot" />
        <SvgTerm term={term} onTerm={onTerm} x={556} y={ly - 2} className="sim-label tec-layer-name">{title}</SvgTerm>
        <text x={556} y={ly + 13} className="sim-label tec-layer-detail">{detail}</text>
      </g>
    )
  }
  return (
    <svg viewBox="0 0 800 310" className="sim-diagram" role="img" aria-label="Penampang lapisan bumi: kerak, mantel, inti luar, inti dalam">
      <path d={arc(R)} fill="#e8a65a" />
      <path d={arc(r(6271))} fill="#d9773a" />
      <path d={arc(r(6021))} fill="#c45a2c" />
      <path d={arc(r(3471))} fill="#f2c14e" />
      <path d={arc(r(1221))} fill="#fbe7a1" />
      <path d={arc(R)} fill="none" stroke="#6b4f2a" strokeWidth={6} />
      {/* convection cells in the mantle */}
      {[-1, 1].map(s => (
        <g key={s} className="tec-convection">
          <ellipse cx={cx + s * 105} cy={cy - 170} rx={42} ry={58} transform={`rotate(${s * 40} ${cx + s * 105} ${cy - 170})`} />
        </g>
      ))}
      {label(R, 76, 34, 'kerak', 'Kerak', 'samudra 5–10 km · benua ±35 km')}
      {label(r(6320), 64, 82, 'litosfer', 'Litosfer', 'kerak + mantel teratas, ±100 km, kaku')}
      {label(r(6146), 52, 130, 'astenosfer', 'Astenosfer', '±100–350 km, plastis')}
      {label(r(4800), 40, 178, 'mantel', 'Mantel', 'sampai ±2.900 km')}
      {label(r(2400), 26, 226, 'intiluar', 'Inti luar (cair)', '2.900–5.150 km · besi–nikel')}
      {label(r(700), 10, 274, 'intidalam', 'Inti dalam (padat)', '5.150–6.371 km · ±5.000–6.000 °C')}
      <SvgTerm term="konveksi" onTerm={onTerm} x={cx} y={cy - 160} textAnchor="middle" className="sim-label tec-on-dark">arus konveksi ⓘ</SvgTerm>
    </svg>
  )
}

/** Animated cross-sections of the three boundary types (convergent split into subduction and collision). */
export function BoundarySection({ kind, onTerm }: { kind: SectionKind; onTerm: OnTerm }) {
  return (
    <svg viewBox="0 0 800 300" className="sim-diagram tec-section" role="img" aria-label={`Penampang batas lempeng ${kind}`}>
      <defs>
        <linearGradient id="tec-asth" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#f0a35e" /><stop offset="1" stopColor="#c8582c" /></linearGradient>
        <linearGradient id="tec-sea" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#8fc3dc" /><stop offset="1" stopColor="#3f7fa8" /></linearGradient>
        <clipPath id="tec-left"><rect x={0} y={150} width={396} height={40} /></clipPath>
        <clipPath id="tec-right"><rect x={404} y={150} width={396} height={40} /></clipPath>
      </defs>
      <rect x={0} y={0} width={800} height={300} fill="#eef4f6" />
      <rect x={0} y={190} width={800} height={110} fill="url(#tec-asth)" />

      {kind === 'divergen' && <>
        <rect x={0} y={60} width={800} height={92} fill="url(#tec-sea)" />
        <path d="M0,150 L360,150 Q400,118 440,150 L800,150 L800,152 L0,152 Z" fill="#5d4a3a" />
        <g clipPath="url(#tec-left)"><g className="tec-stripes tec-stripes--left">
          {Array.from({ length: 24 }, (_, i) => <rect key={i} x={i * 20 - 40} y={150} width={20} height={40} fill={i % 2 ? '#6f5b48' : '#8a735c'} />)}
        </g></g>
        <g clipPath="url(#tec-right)"><g className="tec-stripes tec-stripes--right">
          {Array.from({ length: 24 }, (_, i) => <rect key={i} x={404 + i * 20 - 40} y={150} width={20} height={40} fill={i % 2 ? '#8a735c' : '#6f5b48'} />)}
        </g></g>
        <path d="M385,300 C392,250 396,215 400,150 C404,215 408,250 415,300 Z" className="tec-magma" />
        <path d="M400,280 L400,160" className="tec-flow" />
        <text x={150} y={176} className="tec-arrow">◀ ◀ ◀</text><text x={590} y={176} className="tec-arrow">▶ ▶ ▶</text>
        <SvgTerm term="mor" onTerm={onTerm} x={400} y={108} textAnchor="middle">Punggung tengah samudra ⓘ</SvgTerm>
        <SvgTerm term="divergen" onTerm={onTerm} x={430} y={240} className="sim-label sim-label--light">Magma naik → kerak baru ⓘ</SvgTerm>
        <SvgTerm term="mor" onTerm={onTerm} x={40} y={212} className="sim-label sim-label--light">Pita magnet simetris ⓘ</SvgTerm>
        <SvgTerm term="astenosfer" onTerm={onTerm} x={640} y={285} className="sim-label sim-label--light">Astenosfer ⓘ</SvgTerm>
        <text x={20} y={45} className="sim-label">Lempeng saling menjauh. Contoh: Punggungan Tengah Atlantik, Islandia, Laut Merah</text>
      </>}

      {kind === 'subduksi' && <>
        <rect x={0} y={60} width={445} height={110} fill="url(#tec-sea)" />
        <path d="M0,165 L405,165 Q445,170 480,198 L620,300 L560,300 L445,222 Q420,203 400,197 L0,197 Z" fill="#6f5b48" />
        <path d="M0,181 L400,181 Q440,186 465,210 L590,300" className="tec-flow" />
        <path d="M430,168 L470,132 L515,100 L800,96 L800,212 L600,212 L520,200 L475,192 Z" fill="#9c8a6b" />
        <path d="M640,96 L668,38 L696,96 Z" fill="#7a5c3e" />
        <path d="M600,262 C620,220 640,180 655,140 C660,120 665,90 668,44" className="tec-magma-line" />
        {[[455, 190, 0], [488, 212, 0.4], [520, 234, 0.8], [552, 256, 1.2], [585, 280, 1.6]].map(([x, y, d]) => (
          <circle key={x} cx={x} cy={y} r={5} className="tec-quake" style={{ animationDelay: `${d}s` }} />
        ))}
        <text x={150} y={159} className="tec-arrow">▶ ▶ ▶</text>
        <SvgTerm term="palung" onTerm={onTerm} x={420} y={56} textAnchor="middle">Palung ⓘ</SvgTerm>
        <line x1={420} y1={60} x2={428} y2={160} className="tec-leader" />
        <SvgTerm term="busurvulkanik" onTerm={onTerm} x={668} y={28} textAnchor="middle">Busur gunung api ⓘ</SvgTerm>
        <SvgTerm term="subduksi" onTerm={onTerm} x={40} y={215} className="sim-label sim-label--light">Lempeng samudra (berat) menunjam ⓘ</SvgTerm>
        <SvgTerm term="benioff" onTerm={onTerm} x={420} y={292} className="sim-label sim-label--light">Gempa makin dalam (zona Benioff) ⓘ</SvgTerm>
        <text x={690} y={150} className="sim-label">Lempeng benua</text>
        <SvgTerm term="busurvulkanik" onTerm={onTerm} x={672} y={250} className="sim-label sim-label--light">Magma ±100 km ⓘ</SvgTerm>
        <text x={20} y={45} className="sim-label">Lempeng samudra menunjam. Contoh: Sumatra–Jawa, Andes, Jepang</text>
      </>}

      {kind === 'kolisi' && <>
        <path d="M0,130 L300,130 L340,100 L370,60 L400,30 L430,62 L460,96 L500,130 L800,130 L800,215 L520,215 L400,250 L280,215 L0,215 Z" fill="#9c8a6b" />
        {[0, 1, 2, 3].map(i => (
          <path key={i} d={`M0,${150 + i * 16} L280,${150 + i * 16} C330,${120 + i * 22} 360,${170 + i * 14} 400,${90 + i * 36} C440,${170 + i * 14} 470,${120 + i * 22} 520,${150 + i * 16} L800,${150 + i * 16}`} className="tec-fold" />
        ))}
        <text x={120} y={122} className="tec-arrow tec-arrow--push-r">▶ ▶</text><text x={620} y={122} className="tec-arrow tec-arrow--push-l">◀ ◀</text>
        <SvgTerm term="kolisi" onTerm={onTerm} x={400} y={22} textAnchor="middle">Pegunungan lipatan ⓘ</SvgTerm>
        <SvgTerm term="kerak" onTerm={onTerm} x={400} y={272} textAnchor="middle" className="sim-label sim-label--light">Kerak menebal (&quot;akar gunung&quot;) ⓘ</SvgTerm>
        <text x={60} y={200} className="sim-label sim-label--light">Lempeng benua (India)</text>
        <text x={600} y={200} className="sim-label sim-label--light">Lempeng benua (Eurasia)</text>
        <SvgTerm term="himalaya" onTerm={onTerm} x={560} y={60}>Contoh: Himalaya ⓘ</SvgTerm>
      </>}

      {kind === 'transform' && <>
        <rect x={0} y={40} width={800} height={110} fill="#b9c9a3" />
        <rect x={0} y={150} width={800} height={110} fill="#c9b98f" />
        <g clipPath="url(#tec-top)"><g className="tec-ticks tec-ticks--left">
          {Array.from({ length: 30 }, (_, i) => <line key={i} x1={i * 40 - 80} y1={60} x2={i * 40 - 60} y2={130} />)}
        </g></g>
        <g clipPath="url(#tec-bot)"><g className="tec-ticks tec-ticks--right">
          {Array.from({ length: 30 }, (_, i) => <line key={i} x1={i * 40 - 80} y1={170} x2={i * 40 - 60} y2={240} />)}
        </g></g>
        <defs>
          <clipPath id="tec-top"><rect x={0} y={40} width={800} height={110} /></clipPath>
          <clipPath id="tec-bot"><rect x={0} y={150} width={800} height={110} /></clipPath>
        </defs>
        <path d="M330,40 C335,80 345,120 350,150" className="tec-river" />
        <path d="M430,150 C435,190 440,230 445,260" className="tec-river" />
        <path d="M350,150 L430,150" className="tec-river tec-river--offset" />
        <line x1={0} y1={150} x2={800} y2={150} className="tec-fault" />
        <text x={120} y={100} className="tec-arrow">◀ ◀ ◀</text><text x={620} y={210} className="tec-arrow">▶ ▶ ▶</text>
        <SvgTerm term="transform" onTerm={onTerm} x={560} y={144}>Sesar transform (dilihat dari atas) ⓘ</SvgTerm>
        <text x={455} y={190} className="sim-label">Sungai ikut tergeser</text>
        <SvgTerm term="sanandreas" onTerm={onTerm} x={20} y={28}>Contoh: San Andreas ⓘ</SvgTerm>
        <SvgTerm term="palukoro" onTerm={onTerm} x={220} y={28}>Palu–Koro ⓘ</SvgTerm>
        <SvgTerm term="sesarsumatra" onTerm={onTerm} x={330} y={28}>Sesar Sumatra ⓘ</SvgTerm>
        <text x={20} y={285} className="sim-label">Lempeng berpapasan; kerak tidak bertambah atau berkurang. Gempanya dangkal.</text>
      </>}
    </svg>
  )
}

/** Real USGS hypocentres under Java (105°–115° BT), plotted by distance north of the trench against depth. */
export function BenioffProfile({ onTerm }: { onTerm: OnTerm }) {
  const [pts, setPts] = useState<[number, number, number, number, number][] | null>(null)
  useEffect(() => {
    let active = true
    loadTectonicData().then(d => {
      if (active) setPts(d.quakes.filter(q => q[0] >= 105 && q[0] <= 115 && q[1] >= -12.5 && q[1] <= -3))
    }).catch(() => { /* leave the chart empty */ })
    return () => { active = false }
  }, [])
  const W = 800, H = 330, L = 60, T = 40, PW = 710, PH = 260
  const TRENCH = -10.4                       // approximate trench latitude south of central Java
  const kmOf = (lat: number) => (lat - TRENCH) * 111
  const x = (km: number) => L + (km + 220) / 1220 * PW
  const y = (d: number) => T + d / 700 * PH
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="sim-diagram" role="img"
      aria-label={`Penampang ${pts?.length ?? 0} gempa M5,5 ke atas di bawah Jawa: makin ke utara makin dalam`}>
      <rect x={L} y={T} width={PW} height={PH} fill="#f6f6ef" stroke="#dce3d9" />
      {[0, 100, 200, 300, 400, 500, 600, 700].map(d => (
        <g key={d}><line x1={L} x2={L + PW} y1={y(d)} y2={y(d)} className="tec-grid" /><text x={L - 8} y={y(d) + 4} textAnchor="end" className="sim-label sim-axis">{d}</text></g>
      ))}
      {[-200, 0, 200, 400, 600, 800, 1000].map(k => (
        <g key={k}><line x1={x(k)} x2={x(k)} y1={T} y2={T + PH} className="tec-grid" /><text x={x(k)} y={T + PH + 16} textAnchor="middle" className="sim-label sim-axis">{k}</text></g>
      ))}
      <text x={L + PW / 2} y={H - 4} textAnchor="middle" className="sim-label sim-axis">Jarak ke utara dari palung (km) →</text>
      <text x={14} y={T + PH / 2} transform={`rotate(-90 14 ${T + PH / 2})`} textAnchor="middle" className="sim-label sim-axis">Kedalaman (km)</text>
      <rect x={x(kmOf(-8.6))} y={T - 12} width={x(kmOf(-6.1)) - x(kmOf(-8.6))} height={10} fill="#9c8a6b" />
      <text x={(x(kmOf(-8.6)) + x(kmOf(-6.1))) / 2} y={T - 16} textAnchor="middle" className="sim-label">Pulau Jawa</text>
      <path d={`M${x(0)},${T - 2} l-6,-10 l12,0 Z`} fill="#c2255c" />
      <SvgTerm term="palungjawa" onTerm={onTerm} x={x(0) - 10} y={T - 16} textAnchor="end">Palung ⓘ</SvgTerm>
      {pts?.map((q, i) => (
        <circle key={i} cx={x(kmOf(q[1]))} cy={y(q[2])} r={Math.max(2.2, (q[3] - 5) * 2.4)} fill={depthColor(q[2])} fillOpacity={0.65} stroke="#fff" strokeWidth={0.5} />
      ))}
      <SvgTerm term="benioff" onTerm={onTerm} x={x(520)} y={y(170)}>Zona Wadati–Benioff ⓘ</SvgTerm>
      <text x={L + PW - 6} y={T + PH - 8} textAnchor="end" className="sim-label sim-axis">{pts ? `${pts.length} gempa M≥5,5 (USGS, 1990–2026), 105°–115° BT` : 'Memuat data…'}</text>
    </svg>
  )
}
