'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { ArrowLeft, Clock, Mountain, Pause, Play, Timer } from 'lucide-react'
import { WorkspaceHeader } from '../../components/atlas'
import { TsunamiMap, type ViewKey } from './tsunami-map'
import { Shoaling, TsunamiBirth } from './diagrams'
import { FREE_PLACES, SCENARIOS, fmtMin, greenHeight, loadGrid, nearestSea, speedKmh, speedMs, travelTime, type Grid, type GridName, type Place, type Source } from './tsunami-model'
import { glossary } from './glossary'
import { lessons } from './lessons'
import { ChapterNav, LessonPanel, QuizCard, Rich, TermDialog, TermGrid, useDone } from '../shared'
import '../simulasi.css'

const FRONT: Record<ViewKey, number> = { hindia: 10, indonesia: 5, jawa: 3, sunda: 1.5 }
const ISO: Record<ViewKey, number> = { hindia: 60, indonesia: 30, jawa: 10, sunda: 5 }
const MAX_T = { aceh: 480, pangandaran: 90, selatsunda: 40, bebas: 180 }
const MENTAWAI = { lon: 100.08, lat: -3.49 }

export default function LabTsunamiPage() {
  const [lessonIndex, setLessonIndex] = useState(0)
  const [stepIndex, setStepIndex] = useState(0)
  const lesson = lessons[lessonIndex]
  const step = lesson.steps[stepIndex]
  const [time, setTime] = useState(step.time ?? 0)
  const [playing, setPlaying] = useState(Boolean(step.play))
  const [free, setFree] = useState(MENTAWAI)
  const [pickMsg, setPickMsg] = useState<string | null>(null)
  const [depth, setDepth] = useState(4000)
  const [termKey, setTermKey] = useState<string | null>(null)
  const [done, markDone] = useDone('lab-tsunami-selesai')

  const key = step.scenario
  const gridName: GridName = key && key !== 'bebas' ? SCENARIOS[key].grid : 'indonesia'
  const source: Source | null = !key ? null : key === 'bebas' ? { line: [[free.lon, free.lat]] } : SCENARIOS[key].source
  const maxT = key ? MAX_T[key] : 0
  const sourceId = source ? `${gridName}|${source.line.flat().join(',')}` : ''

  const [field, setField] = useState<{ id: string; T: Float32Array; grid: Grid } | null>(null)
  useEffect(() => {
    if (!source) return
    let active = true
    loadGrid(gridName).then(g => {
      // Let the browser paint first; the travel-time sweep takes a moment on slow phones.
      window.setTimeout(() => { if (active) setField({ id: sourceId, T: travelTime(g, source), grid: g }) }, 0)
    })
    return () => { active = false }
  }, [sourceId]) // eslint-disable-line react-hooks/exhaustive-deps
  const T = field && field.id === sourceId ? field.T : null

  useEffect(() => {
    if (!playing || !maxT) return
    const id = window.setInterval(() => setTime(t => {
      if (t >= maxT) { setPlaying(false); return t }
      return Math.min(maxT, t + maxT / 240)
    }), 50)
    return () => window.clearInterval(id)
  }, [playing, maxT])

  const goStep = (li: number, si: number) => {
    const s = lessons[li].steps[si]
    setLessonIndex(li); setStepIndex(si)
    setTime(s.time ?? 0); setPlaying(Boolean(s.play)); setPickMsg(null)
  }

  const places = useMemo(() => {
    const base: Place[] = !key ? [] : key === 'bebas' ? FREE_PLACES : SCENARIOS[key].places
    return base.map(p => {
      if (!T || !field) return { ...p, arrival: undefined as number | undefined }
      const i = nearestSea(field.grid, p.lon, p.lat)
      return { ...p, arrival: i >= 0 ? T[i] : Infinity }
    })
  }, [key, T, field])

  const pick = (lon: number, lat: number, sea: boolean) => {
    if (!sea) { setPickMsg('Itu daratan. Klik di laut untuk menaruh gempa.'); return }
    setFree({ lon: Math.round(lon * 100) / 100, lat: Math.round(lat * 100) / 100 })
    setPickMsg(null); setTime(0); setPlaying(true)
  }
  const nearest = [...places].filter(p => p.arrival !== undefined && Number.isFinite(p.arrival)).sort((a, b) => a.arrival! - b.arrival!)

  return (
    <>
      <WorkspaceHeader title="Simulasi">
        <Link href="/simulasi" className="atlas-button"><ArrowLeft size={16} aria-hidden="true" /><span className="hidden sm:inline">Semua simulasi</span></Link>
      </WorkspaceHeader>
      <main className="atlas-container atlas-work-content sim-page">
        <header className="sim-head">
          <span className="dash-eyebrow">Simulasi · Mitigasi bencana</span>
          <h1 className="atlas-title">Lab Tsunami: dari Gempa ke Pantai</h1>
          <p>Belajar sendiri langkah demi langkah: bagaimana tsunami terbentuk, mengapa ia secepat pesawat jet, apa yang terjadi di pantai, dan bagaimana menyelamatkan diri. Penjalaran tsunami dihitung dari kedalaman laut sungguhan. Istilah yang <span className="sim-inline-term sim-inline-term--demo">bergaris bawah</span> dan label di peta bisa diklik.</p>
        </header>

        <ChapterNav chapters={lessons} current={lessonIndex} done={done} onPick={i => goStep(i, 0)} />
        <LessonPanel chapter={lessonIndex} step={stepIndex} steps={lesson.steps.length} title={step.title} text={step.text}
          onTerm={setTermKey} onStep={i => goStep(lessonIndex, i)} />

        {key && (
          <section className="sim-controls qk-controls ts-controls" aria-label="Waktu sejak gempa">
            <div className="sim-month">
              <label htmlFor="ts-time">Waktu sejak {key === 'selatsunda' ? 'longsor' : 'gempa'}: <strong>{fmtMin(time)}</strong></label>
              <div className="sim-month-row">
                <button type="button" className="atlas-button" onClick={() => { if (time >= maxT) setTime(0); setPlaying(p => !p) }}
                  aria-label={playing ? 'Jeda tsunami' : 'Putar tsunami'}>
                  {playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
                </button>
                <input id="ts-time" type="range" min={0} max={maxT} step={maxT / 240} value={time} onChange={e => { setPlaying(false); setTime(Number(e.target.value)) }} />
              </div>
              {!T && <small className="ts-busy">Menghitung penjalaran tsunami…</small>}
            </div>
            <ul className="qk-arrivals" aria-label="Waktu tiba tsunami">
              {(key === 'bebas' ? nearest.slice(0, 5) : places).map(p => (
                <li key={p.name}>
                  <strong>{p.name}</strong>
                  <span data-on={p.arrival !== undefined && time >= p.arrival}>{p.arrival === undefined ? '…' : `model ${fmtMin(p.arrival)}`}</span>
                  {step.observed && p.observed && <small>tercatat {p.observed}</small>}
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="sim-map-card" aria-label="Peta simulasi">
          <TsunamiMap resetKey={`${lessonIndex}-${stepIndex}`} viewKey={step.view} gridName={gridName} T={T} time={time}
            frontBand={FRONT[step.view]} isoStep={step.iso ? ISO[step.view] : null} showBathy source={source} places={places}
            tags={step.tags} onTerm={setTermKey} onPick={key === 'bebas' ? pick : undefined} />
          {pickMsg && <p className="ts-pick-msg" role="status">{pickMsg}</p>}
          <div className="sim-legend tec-legend">
            <div className="tec-legend-row">
              <button type="button" onClick={() => setTermKey('batimetri')}><i className="tec-legend-line ts-legend-bathy" /> Kedalaman laut 0 → 10.000 m</button>
              {source && <button type="button" onClick={() => setTermKey(key === 'selatsunda' ? 'longsor' : 'megathrust')}><i className="qk-legend-star" aria-hidden="true">★</i> {key === 'selatsunda' ? 'Sumber longsor' : 'Pusat gempa'}{source.line.length > 1 ? ' & patahan' : ''}</button>}
              {source && <button type="button" onClick={() => setTermKey('tsunami')}><i className="tec-legend-line" style={{ background: '#d6336c' }} /> Muka gelombang tsunami</button>}
              {source && <button type="button" onClick={() => setTermKey('tsunami')}><i className="tec-legend-line" style={{ background: 'rgba(240,140,0,.45)' }} /> Sudah dilewati gelombang</button>}
              {step.iso && source && <button type="button" onClick={() => setTermKey('isokron')}><i className="tec-legend-line" style={{ background: '#1b322b' }} /> Isokron tiap {ISO[step.view]} menit</button>}
            </div>
            <p className="sim-source">
              Peta dan kedalaman laut: <a className="atlas-link" href="https://www.naturalearthdata.com/" target="_blank" rel="noreferrer">Natural Earth</a> (batimetri 10m). Pusat gempa: katalog USGS.
              {source && ' Waktu tiba dihitung dengan c = √(g·d) di setiap sel peta (±11 km untuk peta Indonesia, ±28 km untuk Samudra Hindia), jadi hasilnya perkiraan dan bukan peringatan resmi.'}
            </p>
          </div>
        </section>

        {lesson.diagrams.includes('birth') && (
          <section className="atlas-card sim-panel" aria-labelledby="ts-birth">
            <h2 id="ts-birth">Bagaimana gempa membuat tsunami?</h2>
            <p className="sim-panel-lead">Penampang zona subduksi. Animasi berulang setiap 11 detik. Klik label untuk penjelasan.</p>
            <div className="sim-diagram-scroll"><TsunamiBirth onTerm={setTermKey} /></div>
          </section>
        )}

        {lesson.diagrams.includes('speed') && (
          <section className="atlas-card sim-panel" aria-labelledby="ts-speed">
            <h2 id="ts-speed">Hitung sendiri: c = √(g · d)</h2>
            <label className="ts-depth">
              <span>Kedalaman laut: <strong>{depth.toLocaleString('id-ID')} m</strong></span>
              <input type="range" min={0} max={100} step={1} value={Math.round(Math.log10(depth / 10) / Math.log10(800) * 100)}
                onChange={e => setDepth(Math.round(10 * Math.pow(800, Number(e.target.value) / 100) / (depth > 1000 ? 100 : 10)) * (depth > 1000 ? 100 : 10))} />
            </label>
            <div className="ts-speed-grid">
              <div><small>c = √(9,81 × {depth.toLocaleString('id-ID')})</small><strong>{speedMs(depth).toLocaleString('id-ID', { maximumFractionDigits: 0 })} m/detik</strong></div>
              <div><small>× 3,6</small><strong>{speedKmh(depth).toLocaleString('id-ID', { maximumFractionDigits: 0 })} km/jam</strong></div>
              <div><small>Jakarta → Surabaya (±660 km)</small><strong>{fmtMin(660 / speedKmh(depth) * 60)}</strong></div>
              <div><small>Tinggi bila 1 m di 4.000 m (hukum Green)</small><strong>{greenHeight(1, 4000, depth).toLocaleString('id-ID', { maximumFractionDigits: 1 })} m</strong></div>
            </div>
            <p className="sim-panel-lead"><Rich onTerm={setTermKey} text="Pembanding: pesawat jet ±800–900 km/jam, mobil di jalan tol ±100 km/jam, pelari cepat ±25 km/jam. Bahkan di kedalaman 10 m, tsunami (±36 km/jam) tetap lebih cepat dari orang berlari, jadi jangan menunggu melihat gelombangnya. Lihat [[kecepatan|rumus kecepatan]]." /></p>
          </section>
        )}

        {lesson.diagrams.includes('shoaling') && (
          <section className="atlas-card sim-panel" aria-labelledby="ts-shoal">
            <h2 id="ts-shoal">Dari laut dalam ke pantai</h2>
            <p className="sim-panel-lead">Puncak gelombang bergerak dari kiri ke kanan. Angka di bawah dihitung dengan c = √(g·d) dan hukum Green.</p>
            <div className="sim-diagram-scroll"><Shoaling onTerm={setTermKey} /></div>
          </section>
        )}

        {lesson.diagrams.includes('free') && (
          <section className="atlas-card sim-panel" aria-labelledby="ts-free">
            <h2 id="ts-free">Hasil gempa pilihanmu</h2>
            <p className="sim-panel-lead">Pusat gempa: {Math.abs(free.lat).toFixed(2)}°{free.lat < 0 ? 'LS' : 'LU'}, {free.lon.toFixed(2)}°BT. Klik laut di peta untuk memindahkannya. Waktu tiba di 12 kota pantai, dari yang tercepat:</p>
            <ol className="ts-free-list">
              {nearest.map(p => (
                <li key={p.name} data-level={p.arrival! < 20 ? 'red' : p.arrival! < 60 ? 'orange' : 'green'}>
                  <strong>{p.name}</strong><span>{fmtMin(p.arrival!)}</span>
                  <small>{p.arrival! < 20 ? 'Tsunami lokal: evakuasi mandiri tanpa menunggu sirene' : p.arrival! < 60 ? 'Ada waktu untuk peringatan BMKG, tetapi segera mengungsi' : 'Waktu cukup untuk peringatan dini dan evakuasi teratur'}</small>
                </li>
              ))}
            </ol>
            <p className="sim-panel-lead">Kota yang tidak tercantum terlindung daratan dari sumber gempa ini atau berada di luar peta.</p>
          </section>
        )}

        {lesson.diagrams.includes('evac') && (
          <section className="atlas-card sim-panel" aria-labelledby="ts-evac">
            <h2 id="ts-evac"><button type="button" className="sim-inline-term" onClick={() => setTermKey('evakuasimandiri')}>Evakuasi mandiri 20-20-20</button></h2>
            <ol className="ts-evac">
              <li><Timer size={22} aria-hidden="true" /><strong>20 detik</strong><span>Gempa terasa kuat atau lama (± 20 detik atau lebih)? Itu peringatan alami.</span></li>
              <li><Clock size={22} aria-hidden="true" /><strong>20 menit</strong><span>Segera menjauhi pantai, jangan menunggu sirene atau melihat laut surut.</span></li>
              <li><Mountain size={22} aria-hidden="true" /><strong>20 meter</strong><span>Menuju tempat setinggi minimal 20 m, atau naik ke tempat evakuasi sementara.</span></li>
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
