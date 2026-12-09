'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { ArrowLeft, Pause, Play } from 'lucide-react'
import { WorkspaceHeader } from '../../components/atlas'
import { ClimateMap, CELL_COLORS, legendGradient, type Layers } from './climate-map'
import { WalkerSection, ThreeCells } from './diagrams'
import { impacts, monthNames, type ClimateState, type Enso, type Iod } from './climate-model'
import { glossary, type TermKey } from './glossary'
import { lessons } from './lessons'
import { ChapterNav, LessonPanel, QuizCard, Segmented, TermDialog, TermGrid, useDone } from '../shared'
import '../simulasi.css'

const layerNames: Record<keyof Layers, string> = {
  cells: 'Sabuk sel', pressure: 'Sabuk tekanan', sst: 'Suhu laut', anomaly: 'Anomali', wind: 'Angin', itcz: 'ITCZ', impacts: 'Dampak hujan',
}
export default function LabIklimPage() {
  const [lessonIndex, setLessonIndex] = useState(0)
  const [stepIndex, setStepIndex] = useState(0)
  const lesson = lessons[lessonIndex]
  const [state, setState] = useState<ClimateState>({ month: 3, enso: 0, iod: 0 })
  const [layers, setLayers] = useState<Layers>({ ...lesson.layers, ...lesson.steps[0].layers })
  const [playing, setPlaying] = useState(false)
  const [animate, setAnimate] = useState(true)
  const [termKey, setTermKey] = useState<string | null>(null)
  const setTerm = (t: TermKey | string | null) => setTermKey(t)
  const [done, markDone] = useDone('lab-iklim-selesai')

  useEffect(() => {
    if (!playing) return
    const t = window.setInterval(() => setState(s => ({ ...s, month: s.month % 12 + 1 })), 1400)
    return () => window.clearInterval(t)
  }, [playing])

  const goStep = (li: number, si: number) => {
    const l = lessons[li], step = l.steps[si]
    setLessonIndex(li); setStepIndex(si)
    if (si === 0) setLayers({ ...l.layers, ...step.layers })
    else if (step.layers) setLayers(prev => ({ ...prev, ...step.layers }))
    if (step.set) setState(s => ({ ...s, ...(si === 0 ? { enso: 0, iod: 0 } : {}), ...step.set }))
    setPlaying(Boolean(step.play))
  }
  const set = (patch: Partial<ClimateState>) => setState(s => ({ ...s, ...patch }))
  const step = lesson.steps[stepIndex]
  return (
    <>
      <WorkspaceHeader title="Simulasi">
        <Link href="/simulasi" className="atlas-button"><ArrowLeft size={16} aria-hidden="true" /><span className="hidden sm:inline">Semua simulasi</span></Link>
      </WorkspaceHeader>
      <main className="atlas-container atlas-work-content sim-page">
        <header className="sim-head">
          <span className="dash-eyebrow">Simulasi · Atmosfer & Iklim</span>
          <h1 className="atlas-title">Lab Iklim Bumi</h1>
          <p>Belajar sendiri langkah demi langkah. Ikuti tiap bab, tekan <b>Lanjut</b>, dan peta akan bergerak menyesuaikan. Istilah yang <span className="sim-inline-term sim-inline-term--demo">bergaris bawah</span> bisa diklik untuk melihat penjelasannya.</p>
        </header>

        <ChapterNav chapters={lessons} current={lessonIndex} done={done} onPick={i => goStep(i, 0)} />
        <LessonPanel chapter={lessonIndex} step={stepIndex} steps={lesson.steps.length} title={step.title} text={step.text}
          onTerm={setTerm} onStep={i => goStep(lessonIndex, i)} />

        <section className="sim-controls" aria-label="Pengaturan simulasi">
          <div className="sim-month">
            <label htmlFor="sim-month">Bulan: <strong>{monthNames[state.month - 1]}</strong></label>
            <div className="sim-month-row">
              <button type="button" className="atlas-button" onClick={() => setPlaying(p => !p)} aria-label={playing ? 'Jeda pergantian bulan' : 'Putar pergantian bulan'}>
                {playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
              </button>
              <input id="sim-month" type="range" min={1} max={12} step={1} value={state.month}
                onChange={e => { setPlaying(false); set({ month: Number(e.target.value) }) }} />
            </div>
            <div className="sim-month-ticks" aria-hidden="true">{monthNames.map(m => <span key={m}>{m.slice(0, 3)}</span>)}</div>
          </div>
          {lesson.controls.enso && <Segmented<Enso> label="Samudra Pasifik" value={state.enso} onChange={enso => set({ enso })}
            options={[[-1, 'La Niña'], [0, 'Normal'], [1, 'El Niño']]} />}
          {lesson.controls.iod && <Segmented<Iod> label="Samudra Hindia" value={state.iod} onChange={iod => set({ iod })}
            options={[[-1, 'IOD −'], [0, 'Netral'], [1, 'IOD +']]} />}
        </section>

        <section className="sim-map-card" aria-label="Peta simulasi">
          <div className="sim-layer-bar">
            <div className="sim-layers" role="group" aria-label="Lapisan peta">
              {lesson.toggles.map(key => (
                <label key={key}><input type="checkbox" checked={layers[key]} disabled={key === 'anomaly' && !layers.sst}
                  onChange={() => setLayers(l => ({ ...l, [key]: !l[key] }))} /> {layerNames[key]}</label>
              ))}
            </div>
            <button type="button" className="atlas-button sim-anim-btn" onClick={() => setAnimate(a => !a)}>
              {animate ? <><Pause size={15} aria-hidden="true" /> Diamkan angin</> : <><Play size={15} aria-hidden="true" /> Gerakkan angin</>}
            </button>
          </div>
          <ClimateMap resetKey={`${lessonIndex}-${stepIndex}`} viewKey={lesson.view} state={state} layers={layers} animate={animate} tags={lesson.tags(state)} onTerm={setTerm} showIod={Boolean(lesson.controls.iod)} />
          <div className="sim-legend">
            {layers.cells && (
              <div className="sim-legend-cells">
                {(['hadley', 'ferrel', 'polar'] as const).map(k => (
                  <button key={k} type="button" onClick={() => setTerm(k)}><i style={{ background: CELL_COLORS[k] }} /> Sel {glossary[k].title.split(' (')[0].replace('Sel ', '')}</button>
                ))}
                {layers.pressure && <span className="sim-legend-belt"><b data-p="T">T</b> tekanan tinggi <b data-p="R">R</b> tekanan rendah</span>}
              </div>
            )}
            {layers.sst && !layers.cells && (
              <div className="sim-legend-scale">
                <span>{layers.anomaly ? 'Anomali suhu muka laut (beda dari normal)' : 'Suhu muka laut'}</span>
                <i style={{ background: legendGradient(layers.anomaly) }} />
                <small>{layers.anomaly ? <><b>−2,5°C lebih dingin</b><b>normal</b><b>+2,5°C lebih hangat</b></> : <><b>21°C</b><b>26°C</b><b>31°C</b></>}</small>
              </div>
            )}
            <p className="sim-source">
              Tombol di atas peta bisa diklik. Peta dasar: <a className="atlas-link" href="https://www.naturalearthdata.com/" target="_blank" rel="noreferrer">Natural Earth</a> 1:50 juta.
              Angin, suhu laut, dan ITCZ adalah model sederhana versi buku teks yang ditempatkan pada koordinat sebenarnya, bukan data pengamatan harian.
            </p>
          </div>
        </section>

        {lesson.diagram === 'cells' && (
          <section className="atlas-card sim-panel" aria-labelledby="sim-cells">
            <h2 id="sim-cells">Model tiga sel dari kutub ke kutub</h2>
            <p className="sim-panel-lead">Ini adalah gambar &quot;potongan samping&quot; atmosfer. Garis putus-putus bergerak searah aliran udara. Klik nama sel, sabuk tekanan, atau angin untuk penjelasan.</p>
            <div className="sim-diagram-scroll"><ThreeCells state={state} onTerm={setTerm} /></div>
          </section>
        )}

        {lesson.diagram === 'walker' && (
          <section className="atlas-card sim-panel" aria-labelledby="sim-walker">
            <h2 id="sim-walker">Penampang khatulistiwa: udara di atas, laut di bawah</h2>
            <p className="sim-panel-lead">☁️ Awan = udara naik dan hujan. ☀️ Matahari = udara turun dan kering. Lapisan oranye adalah air hangat, biru adalah air dingin.</p>
            <div className="sim-diagram-scroll"><WalkerSection state={state} onTerm={setTerm} /></div>
          </section>
        )}

        {lesson.impacts && (
          <section className="atlas-card sim-panel" aria-labelledby="sim-impact">
            <h2 id="sim-impact">Dampak curah hujan saat ini</h2>
            <ul className="sim-impacts sim-impacts--grid">
              {impacts(state).map(p => (
                <li key={p.key} data-tone={p.rain > 0 ? 'wet' : p.rain < 0 ? 'dry' : 'normal'}>
                  <strong>{p.name}</strong>
                  <span className="sim-impact-tag">{p.rain > 0 ? 'Lebih basah' : p.rain < 0 ? 'Lebih kering' : 'Normal'}</span>
                  <small>{p.note}</small>
                </li>
              ))}
            </ul>
          </section>
        )}

        <TermGrid glossary={glossary} terms={lesson.terms} onTerm={setTerm} />
        <QuizCard key={lesson.key} id={lesson.key} title={lesson.title} quiz={lesson.quiz} onPassed={() => markDone(lesson.key)}
          next={lessonIndex < lessons.length - 1 ? { label: `Bab berikutnya: ${lessons[lessonIndex + 1].title}`, go: () => { goStep(lessonIndex + 1, 0); window.scrollTo({ top: 0, behavior: 'smooth' }) } } : undefined} />
      </main>
      <TermDialog glossary={glossary} term={termKey} onClose={() => setTerm(null)} onTerm={setTerm} />
    </>
  )
}
