'use client'

import Link from 'next/link'
import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Lightbulb, Map as MapIcon, Pause, Play, RotateCcw, Trophy, X, XCircle } from 'lucide-react'
import { WorkspaceHeader } from '../../components/atlas'
import { ClimateMap, CELL_COLORS, legendGradient, type Layers } from './climate-map'
import { WalkerSection, ThreeCells } from './diagrams'
import { impacts, monthNames, type ClimateState, type Enso, type Iod } from './climate-model'
import { glossary, type TermKey } from './glossary'
import { lessons } from './lessons'
import '../simulasi.css'

const layerNames: Record<keyof Layers, string> = {
  cells: 'Sabuk sel', pressure: 'Sabuk tekanan', sst: 'Suhu laut', anomaly: 'Anomali', wind: 'Angin', itcz: 'ITCZ', impacts: 'Dampak hujan',
}
const DONE_KEY = 'lab-iklim-selesai'

/** Renders text with [[term|label]] markers as buttons that open the glossary. */
function Rich({ text, onTerm }: { text: string; onTerm: (t: TermKey) => void }) {
  const parts: ReactNode[] = []
  const re = /\[\[(\w+)\|([^\]]+)\]\]/g
  let last = 0, m: RegExpExecArray | null
  while ((m = re.exec(text))) {
    parts.push(text.slice(last, m.index))
    const key = m[1] as TermKey
    parts.push(<button key={m.index} type="button" className="sim-inline-term" onClick={() => onTerm(key)}>{m[2]}</button>)
    last = m.index + m[0].length
  }
  parts.push(text.slice(last))
  return <>{parts.map((p, i) => <Fragment key={i}>{p}</Fragment>)}</>
}

function Segmented<T extends number>({ label, value, options, onChange }: { label: string; value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return (
    <fieldset className="sim-seg">
      <legend>{label}</legend>
      <div>{options.map(([v, name]) => <button key={name} type="button" aria-pressed={value === v} onClick={() => onChange(v)}>{name}</button>)}</div>
    </fieldset>
  )
}

function TermDialog({ term, onClose, onTerm }: { term: TermKey | null; onClose: () => void; onTerm: (t: TermKey) => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (term && !d.open) d.showModal()
    if (!term && d.open) d.close()
  }, [term])
  const t = term ? glossary[term] : null
  return (
    <dialog ref={ref} className="sim-dialog" aria-labelledby="sim-dialog-title" onClose={onClose}
      onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      {t && (
        <div className="sim-dialog-body">
          <div className="sim-dialog-head">
            <span className="dash-eyebrow">{t.group}</span>
            <button type="button" className="sim-dialog-close" onClick={onClose} aria-label="Tutup"><X size={18} aria-hidden="true" /></button>
          </div>
          <h2 id="sim-dialog-title">{t.title}</h2>
          <p className="sim-dialog-short">{t.short}</p>
          {t.analogy && <p className="sim-dialog-analogy"><Lightbulb size={16} aria-hidden="true" /> <span>{t.analogy}</span></p>}
          <h3>Bagaimana terjadinya?</h3>
          <ol className="sim-dialog-steps">{t.why.map(w => <li key={w}>{w}</li>)}</ol>
          {t.map && <p className="sim-dialog-note"><MapIcon size={15} aria-hidden="true" /> <span><b>Di simulasi:</b> {t.map}</span></p>}
          {t.osn && <p className="sim-dialog-note sim-dialog-note--osn"><Trophy size={15} aria-hidden="true" /> <span><b>Catatan OSN:</b> {t.osn}</span></p>}
          {t.related && <div className="sim-dialog-related"><span>Lihat juga:</span>
            {t.related.map(r => <button key={r} type="button" onClick={() => onTerm(r)}>{glossary[r].title.split(' (')[0]}</button>)}
          </div>}
        </div>
      )}
    </dialog>
  )
}

export default function LabIklimPage() {
  const [lessonIndex, setLessonIndex] = useState(0)
  const [stepIndex, setStepIndex] = useState(0)
  const lesson = lessons[lessonIndex]
  const [state, setState] = useState<ClimateState>({ month: 3, enso: 0, iod: 0 })
  const [layers, setLayers] = useState<Layers>({ ...lesson.layers, ...lesson.steps[0].layers })
  const [playing, setPlaying] = useState(false)
  const [animate, setAnimate] = useState(true)
  const [term, setTerm] = useState<TermKey | null>(null)
  const [picked, setPicked] = useState<Record<string, number>>({})
  const [done, setDone] = useState<string[]>([])

  useEffect(() => {
    let saved: string[] = []
    try { saved = JSON.parse(localStorage.getItem(DONE_KEY) || '[]') } catch { /* storage unavailable */ }
    const t = window.setTimeout(() => setDone(saved), 0)
    return () => window.clearTimeout(t)
  }, [])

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
  const last = stepIndex === lesson.steps.length - 1
  const quizKey = (i: number) => `${lesson.key}-${i}`
  const score = lesson.quiz.filter((q, i) => picked[quizKey(i)] === q.answer).length
  const answered = lesson.quiz.every((_, i) => picked[quizKey(i)] !== undefined)

  useEffect(() => {
    if (!answered || score !== lesson.quiz.length || done.includes(lesson.key)) return
    const next = [...done, lesson.key]
    try { localStorage.setItem(DONE_KEY, JSON.stringify(next)) } catch { /* storage unavailable */ }
    const t = window.setTimeout(() => setDone(next), 0)
    return () => window.clearTimeout(t)
  }, [answered, score, lesson, done])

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

        <nav className="sim-chapters" aria-label="Bab">
          {lessons.map((l, i) => (
            <button key={l.key} type="button" aria-current={i === lessonIndex ? 'step' : undefined} onClick={() => goStep(i, 0)}>
              <span className="sim-chapter-no">{done.includes(l.key) ? <CheckCircle2 size={16} aria-label="Selesai" /> : i + 1}</span>
              <span><strong>{l.title}</strong><small>{l.short}</small></span>
            </button>
          ))}
        </nav>

        <section className="sim-lesson" aria-live="polite" aria-labelledby="sim-step-title">
          <div className="sim-lesson-progress" aria-hidden="true">
            {lesson.steps.map((_, i) => <i key={i} data-on={i <= stepIndex} onClick={() => goStep(lessonIndex, i)} />)}
          </div>
          <span className="sim-lesson-count">Bab {lessonIndex + 1} · Langkah {stepIndex + 1} dari {lesson.steps.length}</span>
          <h2 id="sim-step-title">{step.title}</h2>
          <p><Rich text={step.text} onTerm={setTerm} /></p>
          <div className="sim-lesson-nav">
            <button type="button" className="atlas-button" disabled={stepIndex === 0} onClick={() => goStep(lessonIndex, stepIndex - 1)}>
              <ArrowLeft size={16} aria-hidden="true" /> Sebelumnya
            </button>
            {!last && <button type="button" className="atlas-button atlas-button--primary" onClick={() => goStep(lessonIndex, stepIndex + 1)}>
              Lanjut <ArrowRight size={16} aria-hidden="true" />
            </button>}
            {last && <a href="#sim-quiz" className="atlas-button atlas-button--primary">Cek pemahaman <ArrowRight size={16} aria-hidden="true" /></a>}
          </div>
        </section>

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
          <ClimateMap viewKey={lesson.view} state={state} layers={layers} animate={animate} tags={lesson.tags(state)} onTerm={setTerm} showIod={Boolean(lesson.controls.iod)} />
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

        <section className="atlas-card sim-panel" aria-labelledby="sim-terms">
          <h2 id="sim-terms"><BookOpen size={18} aria-hidden="true" /> Kamus istilah bab ini</h2>
          <div className="sim-term-grid">
            {lesson.terms.map(k => (
              <button key={k} type="button" onClick={() => setTerm(k)}>
                <strong>{glossary[k].title}</strong><span>{glossary[k].short}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="atlas-card sim-panel" id="sim-quiz" aria-labelledby="sim-quiz-title">
          <h2 id="sim-quiz-title">Cek pemahaman · {lesson.title} <span className="sim-score">{score}/{lesson.quiz.length}</span></h2>
          <ol className="sim-quiz">
            {lesson.quiz.map((item, i) => {
              const choice = picked[quizKey(i)]
              return (
                <li key={item.q}>
                  <p>{item.q}</p>
                  <div className="sim-quiz-options">
                    {item.options.map((opt, j) => {
                      const st = choice === undefined ? undefined : j === item.answer ? 'right' : choice === j ? 'wrong' : undefined
                      return (
                        <button key={opt} type="button" data-state={st} aria-pressed={choice === j} onClick={() => setPicked(p => ({ ...p, [quizKey(i)]: j }))}>
                          {st === 'right' && <CheckCircle2 size={15} aria-hidden="true" />}{st === 'wrong' && <XCircle size={15} aria-hidden="true" />}{opt}
                        </button>
                      )
                    })}
                  </div>
                  {choice !== undefined && <p className="sim-quiz-why" role="status">{choice === item.answer ? 'Benar. ' : 'Belum tepat. '}{item.why}</p>}
                </li>
              )
            })}
          </ol>
          <div className="sim-quiz-end">
            {answered && <button type="button" className="atlas-button" onClick={() => setPicked(p => Object.fromEntries(Object.entries(p).filter(([k]) => !k.startsWith(lesson.key + '-'))))}>
              <RotateCcw size={15} aria-hidden="true" /> Ulangi kuis</button>}
            {answered && lessonIndex < lessons.length - 1 && (
              <button type="button" className="atlas-button atlas-button--primary" onClick={() => { goStep(lessonIndex + 1, 0); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>
                Bab berikutnya: {lessons[lessonIndex + 1].title} <ArrowRight size={16} aria-hidden="true" />
              </button>
            )}
          </div>
        </section>
      </main>
      <TermDialog term={term} onClose={() => setTerm(null)} onTerm={setTerm} />
    </>
  )
}
