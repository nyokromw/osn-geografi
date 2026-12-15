'use client'

// Building blocks shared by every guided simulation: chapter tabs, step panel, glossary pop-up, term list and quiz.
import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Lightbulb, Map as MapIcon, RotateCcw, Trophy, X, XCircle } from 'lucide-react'

export type Term = {
  title: string
  group: string
  short: string
  analogy?: string
  why: string[]
  map?: string
  osn?: string
  related?: string[]
}
export type Glossary = Record<string, Term>
export type Question = { q: string; options: string[]; answer: number; why: string }

/** Renders text with [[term|label]] markers as buttons that open the glossary. */
export function Rich({ text, onTerm }: { text: string; onTerm: (t: string) => void }) {
  const parts: ReactNode[] = []
  const re = /\[\[(\w+)\|([^\]]+)\]\]/g
  let last = 0, m: RegExpExecArray | null
  while ((m = re.exec(text))) {
    parts.push(text.slice(last, m.index))
    const key = m[1]
    parts.push(<button key={m.index} type="button" className="sim-inline-term" onClick={() => onTerm(key)}>{m[2]}</button>)
    last = m.index + m[0].length
  }
  parts.push(text.slice(last))
  return <>{parts.map((p, i) => <Fragment key={i}>{p}</Fragment>)}</>
}

export function Segmented<T extends number | string>({ label, value, options, onChange }: { label: string; value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return (
    <fieldset className="sim-seg">
      <legend>{label}</legend>
      <div>{options.map(([v, name]) => <button key={name} type="button" aria-pressed={value === v} onClick={() => onChange(v)}>{name}</button>)}</div>
    </fieldset>
  )
}

export function TermDialog({ glossary, term, onClose, onTerm }: { glossary: Glossary; term: string | null; onClose: () => void; onTerm: (t: string) => void }) {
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
            {t.related.filter(r => glossary[r]).map(r => <button key={r} type="button" onClick={() => onTerm(r)}>{glossary[r].title.split(' (')[0]}</button>)}
          </div>}
        </div>
      )}
    </dialog>
  )
}

export function ChapterNav({ chapters, current, done, onPick }: { chapters: { key: string; title: string; short: string }[]; current: number; done: string[]; onPick: (i: number) => void }) {
  return (
    <nav className="sim-chapters" aria-label="Bab" style={{ gridTemplateColumns: `repeat(${chapters.length}, minmax(0, 1fr))` }}>
      {chapters.map((l, i) => (
        <button key={l.key} type="button" aria-current={i === current ? 'step' : undefined} onClick={() => onPick(i)}>
          <span className="sim-chapter-no">{done.includes(l.key) ? <CheckCircle2 size={16} aria-label="Selesai" /> : i + 1}</span>
          <span><strong>{l.title}</strong><small>{l.short}</small></span>
        </button>
      ))}
    </nav>
  )
}

export function LessonPanel({ chapter, step, steps, title, text, onTerm, onStep }: {
  chapter: number; step: number; steps: number; title: string; text: string; onTerm: (t: string) => void; onStep: (i: number) => void
}) {
  const last = step === steps - 1
  // On phones the map sits above this panel: bring it back into view so the change is visible.
  const go = (i: number) => {
    onStep(i)
    if (!window.matchMedia('(max-width: 760px)').matches) return
    const map = document.querySelector<HTMLElement>('.sim-page > .sim-map-card > :first-child')
    if (map && map.getBoundingClientRect().top < 72) map.scrollIntoView({ block: 'start', behavior: 'smooth' })
  }
  return (
    <section className="sim-lesson" aria-live="polite" aria-labelledby="sim-step-title">
      <div className="sim-lesson-progress" aria-hidden="true">
        {Array.from({ length: steps }, (_, i) => <i key={i} data-on={i <= step} onClick={() => go(i)} />)}
      </div>
      <span className="sim-lesson-count">Bab {chapter + 1} · Langkah {step + 1} dari {steps}</span>
      <h2 id="sim-step-title">{title}</h2>
      <p><Rich text={text} onTerm={onTerm} /></p>
      <div className="sim-lesson-nav">
        <button type="button" className="atlas-button" disabled={step === 0} onClick={() => go(step - 1)}>
          <ArrowLeft size={16} aria-hidden="true" /> Sebelumnya
        </button>
        {!last && <button type="button" className="atlas-button atlas-button--primary" onClick={() => go(step + 1)}>
          Lanjut <ArrowRight size={16} aria-hidden="true" />
        </button>}
        {last && <a href="#sim-quiz" className="atlas-button atlas-button--primary">Cek pemahaman <ArrowRight size={16} aria-hidden="true" /></a>}
      </div>
    </section>
  )
}

export function TermGrid({ glossary, terms, onTerm }: { glossary: Glossary; terms: string[]; onTerm: (t: string) => void }) {
  return (
    <section className="atlas-card sim-panel" aria-labelledby="sim-terms">
      <h2 id="sim-terms"><BookOpen size={18} aria-hidden="true" /> Kamus istilah bab ini</h2>
      <div className="sim-term-grid">
        {terms.map(k => (
          <button key={k} type="button" onClick={() => onTerm(k)}>
            <strong>{glossary[k].title}</strong><span>{glossary[k].short}</span>
          </button>
        ))}
      </div>
    </section>
  )
}

/** Quiz for one chapter. Reports when every answer is right so the chapter can be marked done. */
export function QuizCard({ id, title, quiz, onPassed, next }: { id: string; title: string; quiz: Question[]; onPassed: () => void; next?: { label: string; go: () => void } }) {
  const [picked, setPicked] = useState<Record<number, number>>({})
  const score = quiz.filter((q, i) => picked[i] === q.answer).length
  const answered = quiz.every((_, i) => picked[i] !== undefined)
  const passed = answered && score === quiz.length
  useEffect(() => { if (passed) onPassed() }, [passed]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <section className="atlas-card sim-panel" id="sim-quiz" aria-labelledby="sim-quiz-title" key={id}>
      <h2 id="sim-quiz-title">Cek pemahaman · {title} <span className="sim-score">{score}/{quiz.length}</span></h2>
      <ol className="sim-quiz">
        {quiz.map((item, i) => {
          const choice = picked[i]
          return (
            <li key={item.q}>
              <p>{item.q}</p>
              <div className="sim-quiz-options">
                {item.options.map((opt, j) => {
                  const st = choice === undefined ? undefined : j === item.answer ? 'right' : choice === j ? 'wrong' : undefined
                  return (
                    <button key={opt} type="button" data-state={st} aria-pressed={choice === j} onClick={() => setPicked(p => ({ ...p, [i]: j }))}>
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
        {answered && <button type="button" className="atlas-button" onClick={() => setPicked({})}><RotateCcw size={15} aria-hidden="true" /> Ulangi kuis</button>}
        {answered && next && <button type="button" className="atlas-button atlas-button--primary" onClick={next.go}>{next.label} <ArrowRight size={16} aria-hidden="true" /></button>}
      </div>
    </section>
  )
}

/** Chapters finished (all quiz answers right), remembered in this browser only. */
export function useDone(storageKey: string) {
  const [done, setDone] = useState<string[]>([])
  useEffect(() => {
    let saved: string[] = []
    try { saved = JSON.parse(localStorage.getItem(storageKey) || '[]') } catch { /* storage unavailable */ }
    const t = window.setTimeout(() => setDone(saved), 0)
    return () => window.clearTimeout(t)
  }, [storageKey])
  const mark = (key: string) => setDone(prev => {
    if (prev.includes(key)) return prev
    const next = [...prev, key]
    try { localStorage.setItem(storageKey, JSON.stringify(next)) } catch { /* storage unavailable */ }
    return next
  })
  return [done, mark] as const
}

/** SVG text that opens a glossary pop-up. */
export function SvgTerm({ term, onTerm, children, className, ...rest }: {
  term: string; onTerm: (t: string) => void; children: ReactNode; x: number; y: number; className?: string; textAnchor?: 'start' | 'middle' | 'end'
}) {
  return (
    <text {...rest} className={`${className ?? 'sim-label'} sim-term`} role="button" tabIndex={0} onClick={() => onTerm(term)}
      onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onTerm(term) } }}>{children}</text>
  )
}
