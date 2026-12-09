'use client'

import Link from 'next/link'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { ArrowLeft, Pause, Play } from 'lucide-react'
import { WorkspaceHeader } from '../../components/atlas'
import { BanjirMap, type MapPoint } from './banjir-map'
import { HydroChart, Infiltrasi, ProfilCiliwung, type Curve } from './diagrams'
import {
  CELL_KM2, CITIES, DAMS, GAUGES, HORIZON, basinOf, floodDepth, flowAt, fmtHour, fmtQ, hydrograph, landUse, loadDas, robDepth, simulate, snapChannel,
  type Das, type Measures, type Rain,
} from './banjir-model'
import { glossary } from './glossary'
import { PRESETS, lessons } from './lessons'
import { ChapterNav, LessonPanel, QuizCard, Rich, Segmented, TermDialog, TermGrid, useDone } from '../shared'
import '../simulasi.css'

const NO_MEASURES: Measures = { resapan: false, bendungan: false, kanal: false }
const PEAKS = [{ name: 'Gede–Pangrango', lon: 106.97, lat: -6.775 }, { name: 'Salak', lon: 106.73, lat: -6.715 }]
const GAUGE_TONE: Record<string, string> = { katulampa: '#2b8a3e', depok: '#f08c00', manggarai: '#c2255c' }
const ROB_DEFAULT = { level: 0.6, rate: 0, years: 0, tanggul: false }

export default function LabBanjirPage() {
  const [lessonIndex, setLessonIndex] = useState(0)
  const [stepIndex, setStepIndex] = useState(0)
  const lesson = lessons[lessonIndex]
  const step = lesson.steps[stepIndex]
  const [das, setDas] = useState<Das | null>(null)
  const [urban, setUrban] = useState<[number, number, number]>(PRESETS[step.preset ?? 'hijau'])
  const [rain, setRain] = useState<Rain>(step.rain ?? { mmPerHour: 20, hours: 3, where: 'semua' })
  const [measures, setMeasures] = useState<Measures>({ ...NO_MEASURES, ...step.measures })
  const [time, setTime] = useState(step.time ?? 0)
  const [playing, setPlaying] = useState(Boolean(step.play))
  const [rob, setRob] = useState(step.rob ?? ROB_DEFAULT)
  const [calc, setCalc] = useState({ C: 0.5, I: 20, A: 100 })
  const [termKey, setTermKey] = useState<string | null>(null)
  const [done, markDone] = useDone('lab-banjir-selesai')

  useEffect(() => {
    let active = true
    loadDas().then(d => { if (active) setDas(d) })
    return () => { active = false }
  }, [])

  const goStep = (li: number, si: number) => {
    const s = lessons[li].steps[si]
    setLessonIndex(li); setStepIndex(si)
    if (s.preset) setUrban(PRESETS[s.preset])
    if (s.rain) setRain(s.rain)
    setMeasures({ ...NO_MEASURES, ...s.measures })
    setTime(s.time ?? 0); setPlaying(Boolean(s.play))
    if (s.rob) setRob(s.rob)
  }

  useEffect(() => {
    if (!playing || step.mode !== 'banjir') return
    const id = window.setInterval(() => setTime(t => {
      if (t >= HORIZON) { setPlaying(false); return t }
      return Math.min(HORIZON, t + 0.25)
    }), 60)
    return () => window.clearInterval(id)
  }, [playing, step.mode])

  const gauges = useMemo(() => (das ? Object.fromEntries(GAUGES.map(g => [g.key, snapChannel(das, g.lon, g.lat)])) : {}) as Record<string, number>, [das])
  const use = useMemo(() => (das ? landUse(das, { urban }) : null), [das, urban])
  const flooding = step.mode === 'banjir'
  const sim = useMemo(() => (das && use && flooding ? simulate(das, use, rain, measures) : null), [das, use, rain, measures, flooding])
  const baseSim = useMemo(() => (das && flooding && step.compare ? simulate(das, landUse(das, { urban: PRESETS.hijau }), rain, NO_MEASURES) : null), [das, rain, flooding, step.compare])
  const basin = useMemo(() => (das && step.basin && gauges.manggarai !== undefined ? basinOf(das, gauges.manggarai) : null), [das, step.basin, gauges])
  const flood = useMemo(() => (das && sim ? floodDepth(das, sim, time) : null), [das, sim, time])
  const robRes = useMemo(() => (das && step.mode === 'rob' ? robDepth(das, rob.level, rob.rate, rob.years, rob.tanggul) : null), [das, step.mode, rob])
  const fill = useCallback((c: number) => (sim ? flowAt(sim, c, time) / sim.cap[c] : 0), [sim, time])

  const curves = useMemo<Curve[]>(() => {
    if (!sim) return []
    const out: Curve[] = GAUGES.map(g => ({ name: g.name, values: hydrograph(sim, gauges[g.key]), cap: sim.cap[gauges[g.key]], tone: GAUGE_TONE[g.key] }))
    if (baseSim) out.push({ name: 'Manggarai bila lahan hijau', values: hydrograph(baseSim, gauges.manggarai), tone: '#868e96', dashed: true })
    return out
  }, [sim, baseSim, gauges])

  const points: MapPoint[] = useMemo(() => {
    const pts: MapPoint[] = [
      ...CITIES.map(c => ({ name: c.name, lon: c.lon, lat: c.lat, kind: 'city' as const })),
      ...PEAKS.map(p => ({ ...p, kind: 'peak' as const })),
    ]
    if (step.mode !== 'rob') for (const g of GAUGES) {
      const c = gauges[g.key]
      let value: string | undefined, level: MapPoint['level']
      if (sim && c !== undefined) {
        const q = flowAt(sim, c, time), f = q / sim.cap[c]
        value = fmtQ(q); level = f >= 1 ? 'over' : f >= 0.75 ? 'warn' : 'ok'
      }
      pts.push({ name: g.name, lon: g.lon, lat: g.lat, kind: 'gauge', value, level })
    }
    if (flooding && measures.bendungan) for (const d of DAMS) pts.push({ name: d.name.replace('Bendungan ', ''), lon: d.lon, lat: d.lat, kind: 'dam' })
    return pts
  }, [step.mode, gauges, sim, time, flooding, measures.bendungan])

  const floodKm2 = useMemo(() => {
    const d = flooding ? flood : robRes?.depth
    if (!d) return 0
    let c = 0
    for (let i = 0; i < d.length; i++) if (d[i] > 0) c++
    return c * CELL_KM2
  }, [flood, robRes, flooding])

  const setU = (z: number, v: number) => setUrban(u => { const n = [...u] as [number, number, number]; n[z] = v; return n })
  const pct = (v: number) => `${Math.round(v * 100)}%`
  const calcQ = 0.278 * calc.C * calc.I * calc.A

  return (
    <>
      <WorkspaceHeader title="Simulasi">
        <Link href="/simulasi" className="atlas-button"><ArrowLeft size={16} aria-hidden="true" /><span className="hidden sm:inline">Semua simulasi</span></Link>
      </WorkspaceHeader>
      <main className="atlas-container atlas-work-content sim-page">
        <header className="sim-head">
          <span className="dash-eyebrow">Simulasi · Mitigasi bencana</span>
          <h1 className="atlas-title">Lab Banjir dan Tata Guna Lahan</h1>
          <p>Belajar sendiri langkah demi langkah dengan medan asli Jabodetabek: dari mana air banjir Jakarta datang, mengapa alih fungsi lahan memperparah banjir, bagaimana banjir kiriman merambat dari Katulampa ke Manggarai, dan apa yang bisa dilakukan. Istilah yang <span className="sim-inline-term sim-inline-term--demo">bergaris bawah</span> dan label di peta bisa diklik.</p>
        </header>

        <ChapterNav chapters={lessons} current={lessonIndex} done={done} onPick={i => goStep(i, 0)} />
        <LessonPanel chapter={lessonIndex} step={stepIndex} steps={lesson.steps.length} title={step.title} text={step.text}
          onTerm={setTermKey} onStep={i => goStep(lessonIndex, i)} />

        {flooding && (
          <section className="sim-controls bj-controls" aria-label="Pengaturan hujan dan lahan">
            <div className="sim-month">
              <label htmlFor="bj-time">Waktu sejak simulasi dimulai: <strong>jam ke-{time.toLocaleString('id-ID', { maximumFractionDigits: 2 })}</strong>{time >= 1 && time < 1 + rain.hours ? ' · sedang hujan' : ''}</label>
              <div className="sim-month-row">
                <button type="button" className="atlas-button" onClick={() => { if (time >= HORIZON) setTime(0); setPlaying(p => !p) }} aria-label={playing ? 'Jeda' : 'Putar'}>
                  {playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
                </button>
                <input id="bj-time" type="range" min={0} max={HORIZON} step={0.25} value={time} onChange={e => { setPlaying(false); setTime(Number(e.target.value)) }} />
              </div>
              <ul className="qk-arrivals bj-gauges" aria-label="Debit di pos pengamatan">
                {GAUGES.map(g => {
                  const c = gauges[g.key]
                  const q = sim && c !== undefined ? flowAt(sim, c, time) : 0, f = sim && c !== undefined ? q / sim.cap[c] : 0
                  return (
                    <li key={g.key}>
                      <button type="button" className="sim-inline-term" onClick={() => setTermKey(g.term)}>{g.name}</button>
                      <span data-level={f >= 1 ? 'over' : f >= 0.75 ? 'warn' : 'ok'}>{fmtQ(q)}</span>
                      <small>{f >= 1 ? 'meluap' : f >= 0.75 ? 'hampir penuh' : 'aman'} · {Math.round(f * 100)}% kapasitas</small>
                    </li>
                  )
                })}
              </ul>
            </div>
            <div className="bj-sliders">
              <fieldset>
                <legend><button type="button" className="sim-inline-term" onClick={() => setTermKey('alihfungsi')}>Permukiman</button> di DAS</legend>
                <div className="bj-preset">
                  <button type="button" className="atlas-button" onClick={() => setUrban(PRESETS.hijau)}>Skenario hijau</button>
                  <button type="button" className="atlas-button" onClick={() => setUrban(PRESETS.padat)}>Skenario padat</button>
                </div>
                {(['Hulu', 'Tengah', 'Hilir'] as const).map((z, k) => (
                  <label key={z}><span>{z}: <strong>{pct(urban[k])}</strong></span>
                    <input type="range" min={0} max={1} step={0.05} value={urban[k]} onChange={e => setU(k, Number(e.target.value))} /></label>
                ))}
              </fieldset>
              <fieldset>
                <legend><button type="button" className="sim-inline-term" onClick={() => setTermKey('intensitas')}>Hujan</button></legend>
                <label><span>Intensitas: <strong>{rain.mmPerHour} mm/jam</strong></span>
                  <input type="range" min={5} max={60} step={5} value={rain.mmPerHour} onChange={e => setRain(r => ({ ...r, mmPerHour: Number(e.target.value) }))} /></label>
                <label><span>Lama: <strong>{rain.hours} jam</strong> (total {rain.mmPerHour * rain.hours} mm)</span>
                  <input type="range" min={1} max={12} step={1} value={rain.hours} onChange={e => setRain(r => ({ ...r, hours: Number(e.target.value) }))} /></label>
                <Segmented label="Lokasi hujan" value={rain.where} onChange={v => setRain(r => ({ ...r, where: v }))}
                  options={[['semua', 'Merata'], ['hulu', 'Hulu (Bogor–Puncak)'], ['hilir', 'Hilir (Jakarta)']]} />
              </fieldset>
              <fieldset>
                <legend>Mitigasi</legend>
                {([['bendungan', 'Bendungan kering Ciawi & Sukamahi'], ['resapan', 'Sumur resapan & biopori'], ['kanal', 'Kanal & normalisasi di hilir']] as const).map(([k, label]) => (
                  <label key={k} className="bj-check">
                    <input type="checkbox" checked={measures[k]} onChange={e => setMeasures(m => ({ ...m, [k]: e.target.checked }))} />
                    <span>{label}</span>
                    <button type="button" className="bj-info" onClick={() => setTermKey(k)} aria-label={`Penjelasan ${label}`}>ⓘ</button>
                  </label>
                ))}
              </fieldset>
            </div>
          </section>
        )}

        {step.mode === 'rob' && (
          <section className="sim-controls bj-controls bj-controls--rob" aria-label="Pengaturan rob">
            <div className="bj-sliders">
              <fieldset>
                <legend><button type="button" className="sim-inline-term" onClick={() => setTermKey('rob')}>Air pasang</button></legend>
                <label><span>Tinggi pasang: <strong>{rob.level.toLocaleString('id-ID')} m</strong> di atas muka laut rata-rata</span>
                  <input type="range" min={0.2} max={1.5} step={0.1} value={rob.level} onChange={e => setRob(r => ({ ...r, level: Number(e.target.value) }))} /></label>
                <label className="bj-check">
                  <input type="checkbox" checked={rob.tanggul} onChange={e => setRob(r => ({ ...r, tanggul: e.target.checked }))} />
                  <span>Tanggul laut</span>
                  <button type="button" className="bj-info" onClick={() => setTermKey('tanggullaut')} aria-label="Penjelasan tanggul laut">ⓘ</button>
                </label>
              </fieldset>
              <fieldset>
                <legend><button type="button" className="sim-inline-term" onClick={() => setTermKey('penurunantanah')}>Penurunan tanah</button></legend>
                <label><span>Laju di tepi pantai: <strong>{rob.rate} cm/tahun</strong></span>
                  <input type="range" min={0} max={15} step={1} value={rob.rate} onChange={e => setRob(r => ({ ...r, rate: Number(e.target.value) }))} /></label>
                <label><span>Setelah: <strong>{rob.years} tahun</strong> (pesisir turun ±{(rob.rate * rob.years / 100).toLocaleString('id-ID', { maximumFractionDigits: 1 })} m)</span>
                  <input type="range" min={0} max={40} step={1} value={rob.years} onChange={e => setRob(r => ({ ...r, years: Number(e.target.value) }))} /></label>
              </fieldset>
              <div className="bj-stat"><small>Daratan terendam rob (model)</small><strong>±{Math.round(floodKm2).toLocaleString('id-ID')} km²</strong></div>
            </div>
          </section>
        )}

        <section className="sim-map-card" aria-label="Peta simulasi">
          <BanjirMap das={das} viewKey={step.view} resetKey={`${lessonIndex}-${stepIndex}`}
            use={step.showUse ? use : null} flood={flooding ? flood : robRes?.depth ?? null} floodTone={step.mode === 'rob' ? 'rob' : 'river'}
            basin={basin} fill={flooding ? fill : null} points={points} tags={step.tags} onTerm={setTermKey} />
          {!das && <p className="ts-pick-msg" role="status">Memuat data ketinggian…</p>}
          <div className="sim-legend tec-legend">
            <div className="tec-legend-row">
              <button type="button" onClick={() => setTermKey('dem')}><i className="tec-legend-line bj-legend-relief" /> Ketinggian 0 → 3.000 m</button>
              <button type="button" onClick={() => setTermKey(flooding ? 'kapasitas' : 'polaaliran')}><i className="tec-legend-line" style={{ background: '#2f6fd0' }} /> Sungai{flooding ? ' (oranye ≥ 75%, merah meluap)' : ''}</button>
              {step.basin && <button type="button" onClick={() => setTermKey('igir')}><i className="tec-legend-line" style={{ background: '#1b322b' }} /> Batas DAS Ciliwung</button>}
              {step.showUse && <button type="button" onClick={() => setTermKey('alihfungsi')}><i className="tec-legend-line" style={{ background: '#c4483e' }} /> Permukiman</button>}
              {step.showUse && <button type="button" onClick={() => setTermKey('koefisien')}><i className="tec-legend-line" style={{ background: '#b4cd5a' }} /> Kebun & sawah</button>}
              {step.showUse && <button type="button" onClick={() => setTermKey('infiltrasi')}><i className="tec-legend-line" style={{ background: '#226e3c' }} /> Hutan</button>}
              {flooding && <button type="button" onClick={() => setTermKey('banjirluapan')}><i className="tec-legend-line" style={{ background: '#1c7ed6' }} /> Genangan</button>}
              {step.mode === 'rob' && <button type="button" onClick={() => setTermKey('rob')}><i className="tec-legend-line" style={{ background: '#145ca0' }} /> Terendam rob</button>}
              {step.mode !== 'rob' && <button type="button" onClick={() => setTermKey('posduga')}><i className="bj-legend-gauge" aria-hidden="true" /> Pos pengamatan</button>}
            </div>
            <p className="sim-source">
              Ketinggian: SRTM (NASA) melalui <a className="atlas-link" href="https://registry.opendata.aws/terrain-tiles/" target="_blank" rel="noreferrer">AWS Terrain Tiles</a>, kotak ±280 m. Garis pantai: <a className="atlas-link" href="https://www.naturalearthdata.com/" target="_blank" rel="noreferrer">Natural Earth</a>.
              {' '}Sungai, batas DAS, debit, dan genangan dihitung dari ketinggian itu. Tata guna lahan adalah skenario, bukan peta lahan sebenarnya. Ini model belajar, bukan peta rawan banjir resmi. Di dataran pantai yang sangat datar, alur sungai hasil model bisa berbeda dari kenyataan.
            </p>
          </div>
        </section>

        {flooding && sim && lesson.diagrams.includes('hidrograf') && (
          <section className="atlas-card sim-panel" aria-labelledby="bj-hydro">
            <h2 id="bj-hydro"><button type="button" className="sim-inline-term" onClick={() => setTermKey('hidrograf')}>Hidrograf</button> Katulampa → Depok → Manggarai</h2>
            <p className="sim-panel-lead">Debit hasil simulasi di tiga pos. Garis tegak adalah waktu sekarang. {curves.length ? <>Puncak di Manggarai tiba {fmtHour(Math.max(0, curves[2].values.indexOf(Math.max(...curves[2].values)) * 0.25 - 1))} setelah hujan mulai.</> : null}</p>
            <div className="sim-diagram-scroll">
              <HydroChart curves={curves} rain={{ mm: rain.mmPerHour, from: 1, to: 1 + rain.hours }} time={time} onTerm={setTermKey} />
            </div>
          </section>
        )}

        {lesson.diagrams.includes('infiltrasi') && (
          <section className="atlas-card sim-panel" aria-labelledby="bj-infil">
            <h2 id="bj-infil">Ke mana air hujan pergi?</h2>
            <p className="sim-panel-lead">Hujan yang sama di lereng berhutan dan di lereng penuh bangunan. Tebal panah menunjukkan banyaknya air. Klik label untuk penjelasan.</p>
            <div className="sim-diagram-scroll"><Infiltrasi onTerm={setTermKey} /></div>
          </section>
        )}

        {lesson.diagrams.includes('profil') && das && gauges.manggarai !== undefined && (
          <section className="atlas-card sim-panel" aria-labelledby="bj-profil">
            <h2 id="bj-profil">Profil memanjang Ciliwung</h2>
            <p className="sim-panel-lead">Ketinggian dasar lembah di sepanjang alur Ciliwung hasil analisis data ketinggian, dari sumbernya di lereng Gede–Pangrango sampai Teluk Jakarta.</p>
            <div className="sim-diagram-scroll">
              <ProfilCiliwung das={das} outlet={gauges.manggarai} onTerm={setTermKey}
                marks={GAUGES.map(g => ({ name: g.name, cell: gauges[g.key], term: g.term }))} />
            </div>
          </section>
        )}

        {lesson.diagrams.includes('rasional') && (
          <section className="atlas-card sim-panel" aria-labelledby="bj-rasional">
            <h2 id="bj-rasional">Hitung sendiri: <button type="button" className="sim-inline-term" onClick={() => setTermKey('rasional')}>Q = 0,278 · C · I · A</button></h2>
            <div className="bj-calc">
              <label><span><button type="button" className="sim-inline-term" onClick={() => setTermKey('koefisien')}>C</button> = <strong>{calc.C.toLocaleString('id-ID')}</strong></span>
                <input type="range" min={0.05} max={0.95} step={0.05} value={calc.C} onChange={e => setCalc(c => ({ ...c, C: Number(e.target.value) }))} /></label>
              <label><span><button type="button" className="sim-inline-term" onClick={() => setTermKey('intensitas')}>I</button> = <strong>{calc.I} mm/jam</strong></span>
                <input type="range" min={5} max={100} step={5} value={calc.I} onChange={e => setCalc(c => ({ ...c, I: Number(e.target.value) }))} /></label>
              <label><span><button type="button" className="sim-inline-term" onClick={() => setTermKey('das')}>A</button> = <strong>{calc.A} km²</strong></span>
                <input type="range" min={5} max={500} step={5} value={calc.A} onChange={e => setCalc(c => ({ ...c, A: Number(e.target.value) }))} /></label>
            </div>
            <div className="ts-speed-grid">
              <div><small>0,278 × {calc.C.toLocaleString('id-ID')} × {calc.I} × {calc.A}</small><strong>{Math.round(calcQ).toLocaleString('id-ID')} m³/detik</strong></div>
              <div><small>Hutan (C = 0,15), hujan sama</small><strong>{Math.round(0.278 * 0.15 * calc.I * calc.A).toLocaleString('id-ID')} m³/detik</strong></div>
              <div><small>Kota padat (C = 0,85), hujan sama</small><strong>{Math.round(0.278 * 0.85 * calc.I * calc.A).toLocaleString('id-ID')} m³/detik</strong></div>
            </div>
            <p className="sim-panel-lead"><Rich onTerm={setTermKey} text="Dengan hujan dan luas yang sama, mengubah hutan menjadi kota padat menaikkan debit puncak hampir 6 kali lipat. Rumus ini mengandaikan seluruh DAS sudah ikut mengalirkan air (hujan cukup lama); simulasi di atas menghitung lebih teliti dengan [[waktutunda|waktu tempuh]] setiap sel." /></p>
          </section>
        )}

        {lesson.diagrams.includes('mitigasi') && (
          <section className="atlas-card sim-panel" aria-labelledby="bj-mit">
            <h2 id="bj-mit">Mitigasi banjir se-DAS</h2>
            <ol className="bj-mit">
              <li><strong>Hulu</strong><span><Rich onTerm={setTermKey} text="Pertahankan hutan, batasi [[alihfungsi|alih fungsi lahan]] di Puncak, bangun [[bendungan|bendungan kering]] dan [[situ|situ atau embung]]." /></span></li>
              <li><strong>Tengah</strong><span><Rich onTerm={setTermKey} text="[[resapan|Sumur resapan dan biopori]], [[rth|ruang terbuka hijau]], dan larangan membangun di sempadan sungai." /></span></li>
              <li><strong>Hilir</strong><span><Rich onTerm={setTermKey} text="[[kanal|Banjir kanal dan sodetan]], [[normalisasi|normalisasi atau naturalisasi]], pompa, dan [[peringatandini|peringatan dini]]." /></span></li>
              <li><strong>Pesisir</strong><span><Rich onTerm={setTermKey} text="[[tanggullaut|Tanggul laut]] dan menghentikan [[penurunantanah|penyedotan air tanah]] agar tanah tidak terus turun." /></span></li>
            </ol>
          </section>
        )}

        <TermGrid glossary={glossary} terms={lesson.terms} onTerm={setTermKey} />
        <QuizCard key={lesson.key} id={lesson.key} title={lesson.title} quiz={lesson.quiz} onPassed={() => markDone(lesson.key)}
          next={lessonIndex < lessons.length - 1 ? { label: `Bab berikutnya: ${lessons[lessonIndex + 1].title}`, go: () => { goStep(lessonIndex + 1, 0); window.scrollTo({ top: 0, behavior: 'smooth' }) } } : undefined} />
      </main>
      <TermDialog glossary={glossary} term={termKey} onClose={() => setTermKey(null)} onTerm={setTermKey} />
    </>
  )
}
