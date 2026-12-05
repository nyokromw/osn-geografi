import type { KeyboardEvent, ReactNode } from 'react'
import { itczMean, thermocline, walker, type ClimateState } from './climate-model'
import type { TermKey } from './glossary'

type OnTerm = (t: TermKey) => void
/** SVG text that opens a glossary pop-up. */
function TermText({ term, onTerm, children, ...rest }: { term: TermKey; onTerm: OnTerm; children: ReactNode; x: number; y: number; className?: string; textAnchor?: 'start' | 'middle' | 'end' }) {
  const key = (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onTerm(term) } }
  return <text {...rest} className={`${rest.className ?? 'sim-label'} sim-term`} role="button" tabIndex={0} onClick={() => onTerm(term)} onKeyDown={key}>{children}</text>
}

const W = 800

/** A closed circulation loop: rising at `rise`, flowing aloft toward `sink`, sinking, and returning at the surface. */
function Loop({ rise, sink, top, bottom, strength, tone = 'air' }: { rise: number; sink: number; top: number; bottom: number; strength: number; tone?: string }) {
  const d = `M${rise},${bottom} L${rise},${top} L${sink},${top} L${sink},${bottom} Z`
  const dir = Math.sign(sink - rise)
  const mid = (rise + sink) / 2
  return (
    <g className="sim-loop" data-tone={tone}>
      <path d={d} strokeWidth={1.5 + strength * 2.2} style={{ animationDuration: `${(2.6 / Math.max(0.3, strength)).toFixed(2)}s` }} />
      <path className="sim-loop-head" d={`M${mid + dir * 7},${top} l${-dir * 11},-6 l0,12 Z`} />
      <path className="sim-loop-head" d={`M${mid - dir * 7},${bottom} l${dir * 11},-6 l0,12 Z`} />
    </g>
  )
}

const Cloud = ({ x, y }: { x: number; y: number }) => (
  <g className="sim-cloud" transform={`translate(${x},${y})`}>
    <circle cx={-12} cy={4} r={10} /><circle cx={2} cy={-3} r={13} /><circle cx={16} cy={5} r={9} /><rect x={-22} y={4} width={46} height={10} rx={5} />
    {[-10, 0, 10].map(dx => <line key={dx} x1={dx} y1={18} x2={dx - 4} y2={28} />)}
  </g>
)
const Sun = ({ x, y }: { x: number; y: number }) => (
  <g className="sim-sun" transform={`translate(${x},${y})`}>
    <circle r={8} />
    {Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return <line key={i} x1={Math.cos(a) * 11} y1={Math.sin(a) * 11} x2={Math.cos(a) * 15} y2={Math.sin(a) * 15} /> })}
  </g>
)

/** Equatorial cross-section, 40°E–280°E: Walker cells above, warm layer and thermocline below. */
export function WalkerSection({ state, onTerm }: { state: ClimateState; onTerm: OnTerm }) {
  const x = (lon: number) => 30 + (lon - 40) / 240 * (W - 60)
  const surface = 158, top = 58
  const dy = (m: number) => surface + m / 230 * 92
  const wk = walker(state)
  const indianStrength = state.enso === 1 && state.iod === 0 ? 0.4 : wk.indianStrength

  const cells: { rise: number; sink: number; s: number }[] = [{ rise: wk.indianRise, sink: wk.indianSink, s: indianStrength }]
  if (state.enso === 1) cells.push({ rise: wk.pacificRise, sink: 262, s: 0.55 }, { rise: wk.pacificRise, sink: 118, s: 0.55 })
  else cells.push({ rise: wk.pacificRise, sink: 262, s: wk.pacificStrength })
  const rises = [...new Set(cells.map(c => c.rise))]
  const sinks = [...new Set(cells.map(c => c.sink))]

  const thermo: string[] = []
  for (let lon = 44; lon <= 276; lon += 2) thermo.push(`${x(lon).toFixed(1)},${dy(thermocline(lon, state)).toFixed(1)}`)
  const islands = [[99, 4], [104, 3], [113, 7], [121, 3], [128, 3]]

  return (
    <svg viewBox={`0 0 ${W} 262`} className="sim-diagram" role="img"
      aria-label={`Penampang khatulistiwa: udara naik di sekitar ${rises.map(r => r + '°').join(' dan ')}, turun di ${sinks.map(s => s + '°').join(' dan ')}`}>
      <defs>
        <linearGradient id="sim-warm" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#f3a35f" /><stop offset="1" stopColor="#f6d49b" /></linearGradient>
        <linearGradient id="sim-cold" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#7fb0d3" /><stop offset="1" stopColor="#2e5f8c" /></linearGradient>
      </defs>
      <rect x={0} y={surface} width={W} height={262 - surface} fill="url(#sim-cold)" />
      <path d={`M${x(44)},${surface} L${thermo.join(' L')} L${x(276)},${surface} Z`} fill="url(#sim-warm)" />
      <path d={`M${thermo.join(' L')}`} className="sim-thermo" />
      <text className="sim-label sim-label--light" x={x(205)} y={252}>Air dingin (di bawah termoklin)</text>
      <TermText term="termoklin" onTerm={onTerm} x={x(160)} y={dy(thermocline(160, state)) - 6}>termoklin ⓘ</TermText>
      <TermText term="walker" onTerm={onTerm} x={x(222)} y={top + 30} textAnchor="middle">Sirkulasi Walker ⓘ</TermText>
      <TermText term="upwelling" onTerm={onTerm} x={x(258)} y={surface + 36} textAnchor="middle">upwelling ⓘ</TermText>

      {/* land on the equator: East Africa, the Maritime Continent, South America */}
      <path className="sim-land" d={`M0,${surface} L0,${surface - 26} L${x(42)},${surface - 18} L${x(46)},${surface} Z`} />
      {islands.map(([lon, wdt]) => <path key={lon} className="sim-land" d={`M${x(lon - wdt / 2)},${surface} Q${x(lon)},${surface - 16} ${x(lon + wdt / 2)},${surface} Z`} />)}
      <path className="sim-land" d={`M${x(278)},${surface} L${x(279)},${surface - 30} L${W},${surface - 42} L${W},${surface} Z`} />
      <text className="sim-label" x={8} y={surface - 32}>Afrika</text>
      <text className="sim-label" x={x(103)} y={surface + 18}>Indonesia</text>
      <text className="sim-label" x={W - 98} y={surface - 48}>Amerika Sel.</text>
      <text className="sim-label" x={x(68)} y={surface + 18}>Samudra Hindia</text>
      <text className="sim-label" x={x(190)} y={surface + 18}>Samudra Pasifik</text>

      {cells.map((c, i) => <Loop key={i} rise={x(c.rise)} sink={x(c.sink)} top={top} bottom={surface - 10} strength={c.s} />)}
      {rises.map(r => <Cloud key={r} x={x(r)} y={30} />)}
      {sinks.map(s => <Sun key={s} x={x(s)} y={34} />)}
    </svg>
  )
}

/** Global three-cell model from pole to pole; the ITCZ and the Hadley cells follow the month. */
export function ThreeCells({ state, onTerm }: { state: ClimateState; onTerm: OnTerm }) {
  const x = (lat: number) => 55 + (lat + 90) / 180 * (W - 110)
  const itcz = Math.round(itczMean(state.month))
  const top = 40, bottom = 128
  const cells = [
    { rise: itcz, sink: 30, name: 'Hadley' }, { rise: itcz, sink: -30, name: 'Hadley' },
    { rise: 60, sink: 30, name: 'Ferrel' }, { rise: -60, sink: -30, name: 'Ferrel' },
    { rise: 60, sink: 90, name: 'Polar' }, { rise: -60, sink: -90, name: 'Polar' },
  ]
  const belts: [number, string, string, TermKey][] = [
    [-90, 'T', 'Tinggi kutub', 'kutub'], [-60, 'R', 'Rendah subpolar', 'subpolar'], [-30, 'T', 'Tinggi subtropis', 'subtropis'], [itcz, 'R', 'ITCZ', 'itcz'],
    [30, 'T', 'Tinggi subtropis', 'subtropis'], [60, 'R', 'Rendah subpolar', 'subpolar'], [90, 'T', 'Tinggi kutub', 'kutub'],
  ]
  const winds: [number, string, TermKey][] = [[-75, '← Timuran kutub', 'timuran'], [-45, 'Angin barat →', 'westerlies'], [(itcz - 30) / 2, '← Pasat tenggara', 'pasat'],
    [(itcz + 30) / 2, '← Pasat timur laut', 'pasat'], [45, 'Angin barat →', 'westerlies'], [75, '← Timuran kutub', 'timuran']]
  return (
    <svg viewBox={`0 0 ${W} 210`} className="sim-diagram" role="img"
      aria-label={`Model tiga sel: ITCZ di sekitar ${Math.abs(itcz)}° ${itcz < 0 ? 'LS' : 'LU'}`}>
      <rect x={0} y={bottom + 4} width={W} height={4} className="sim-ground" />
      {cells.map((c, i) => <Loop key={i} rise={x(c.rise)} sink={x(c.sink)} top={top} bottom={bottom - 6} strength={c.name === 'Hadley' ? 1 : 0.7}
        tone={c.name === 'Hadley' ? 'hadley' : c.name === 'Ferrel' ? 'ferrel' : 'polar'} />)}
      {cells.map((c, i) => (
        <TermText key={'n' + i} term={c.name.toLowerCase() as TermKey} onTerm={onTerm} className="sim-label sim-cell-name"
          x={x((c.rise + c.sink) / 2)} y={top - 10} textAnchor="middle">{c.name}</TermText>
      ))}
      {belts.map(([lat, p, name, term]) => (
        <g key={name + lat}>
          <text className="sim-pressure" data-p={p} x={x(lat)} y={bottom + 26} textAnchor="middle">{p}</text>
          <TermText term={term} onTerm={onTerm} x={x(lat)} y={bottom + 42} textAnchor="middle">{name}</TermText>
        </g>
      ))}
      {winds.map(([lat, name, term]) => <TermText key={name + lat} term={term} onTerm={onTerm} className="sim-label sim-wind-name" x={x(lat)} y={bottom - 22} textAnchor="middle">{name}</TermText>)}
      {[-60, -30, 0, 30, 60].map(l => <text key={l} className="sim-label sim-axis" x={x(l)} y={204} textAnchor="middle">{l === 0 ? '0°' : `${Math.abs(l)}° ${l < 0 ? 'LS' : 'LU'}`}</text>)}
    </svg>
  )
}
