'use client'

import Link from 'next/link'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, Check, ChevronLeft, ChevronRight, CircleCheck, CircleX, Clock3, CloudCheck, LayoutGrid, Lightbulb, ListChecks, Maximize2, PlayCircle, Save, X } from 'lucide-react'
import { WorkspaceHeader } from './atlas'

const options = ['a', 'b', 'c', 'd', 'e'] as const

export type Question = {
  id: number
  pertanyaan: string
  jawaban_benar: string
  pembahasan?: string | null
  gambar_url?: string | null
  topik_id?: number | null
} & Partial<Record<`pilihan_${typeof options[number]}`, string | null>>

export type ExamScore = { benar: number; salah: number; kosong: number; totalPoin: number }
type ExamMode = 'Tryout' | 'Latihan'
type Answers = Record<number, string>
export type SaveState = { status: 'idle' | 'saving' | 'saved' | 'error'; at?: Date }

export function formatTime(seconds: number) {
  return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
    .map(value => String(value).padStart(2, '0')).join(':')
}

function ExamDialog({ title, close, children, large = false }: {
  title: string; close: () => void; children: ReactNode; large?: boolean
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog ref={ref} className={'atlas-dialog ' + (large ? 'atlas-dialog--large' : '')}
      onCancel={event => { event.preventDefault(); close() }} aria-label={title}>
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 className="font-semibold">{title}</h2>
        <button type="button" className="atlas-button shrink-0" onClick={close} aria-label="Tutup">
          <X size={18} aria-hidden="true" />
        </button>
      </div>
      {children}
    </dialog>
  )
}

export function ExamScreen({ mode, title, topic, timeLeft, questions, answers, index, onNavigate, onAnswer, onFinish, onSaveExit, saveState, checked, onCheck, conceptHref, backHref = '/dashboard' }: {
  mode: ExamMode
  title: string
  topic?: string
  timeLeft?: number
  questions: Question[]
  answers: Answers
  index: number
  onNavigate: (index: number) => void
  onAnswer: (questionId: number, answer: string) => void
  onFinish: () => Promise<void>
  /** Tryout only: save answers + remaining time on the server and leave; resume later on any device. */
  onSaveExit?: () => Promise<void>
  saveState?: SaveState
  /** Practice mode: questions whose answer has been checked (locked, explanation shown). */
  checked?: Record<number, boolean>
  /** Practice mode: lock the current answer and show the explanation right away. */
  onCheck?: (questionId: number) => void
  /** Practice mode: where the chapter's concept videos are, if any are live. */
  conceptHref?: string
  /** Where "Keluar" leads, e.g. back to the chapter's practice list. */
  backHref?: string
}) {
  const [zoom, setZoom] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const saveAndExit = async () => {
    if (!onSaveExit || leaving) return
    setLeaving(true)
    try { await onSaveExit() } finally { setLeaving(false) }
  }
  const [confirm, setConfirm] = useState(false)
  const [saving, setSaving] = useState(false)
  const [sheet, setSheet] = useState(false)
  const sheetRef = useRef<HTMLElement>(null)
  // Phone question list opens as a bottom sheet: close it with Escape and bring the current number into view.
  useEffect(() => {
    if (!sheet) return
    sheetRef.current?.querySelector<HTMLElement>('[data-current="true"]')?.scrollIntoView({ block: 'center' })
    const key = (event: KeyboardEvent) => { if (event.key === 'Escape') setSheet(false) }
    document.addEventListener('keydown', key)
    return () => document.removeEventListener('keydown', key)
  }, [sheet])
  const go = (target: number) => {
    setSheet(false)
    onNavigate(target)
    // On a phone the next question should start at its first line, not where the last one was scrolled to.
    window.scrollTo({ top: 0, behavior: 'auto' })
  }
  const current = questions[index]
  const answered = questions.filter(item => !!answers[item.id]).length
  const remaining = questions.length - answered

  if (!current) return (
    <>
      <WorkspaceHeader title={mode} />
      <main className="atlas-container atlas-work-content">
        <section className="atlas-card max-w-xl p-6">
          <h1 className="atlas-title">Soal belum tersedia</h1>
          <p className="mt-2 text-gray-500">Pilih paket lain untuk melanjutkan latihan.</p>
          <Link href={backHref} className="atlas-button atlas-button--primary mt-5">Kembali</Link>
        </section>
      </main>
    </>
  )

  const progress = Math.round((index + 1) / questions.length * 100)
  const instant = !!onCheck
  const isChecked = !!checked?.[current.id]
  const result = (question: Question) => !checked?.[question.id] ? undefined
    : !answers[question.id] ? 'skip' : answers[question.id] === question.jawaban_benar ? 'right' : 'wrong'
  const checkedCount = questions.filter(question => checked?.[question.id]).length
  const rightCount = questions.filter(question => result(question) === 'right').length
  const currentResult = result(current)
  const check = (id: number) => {
    onCheck?.(id)
    // Bring the verdict and explanation into view; on a phone they sit below the options.
    window.setTimeout(() => document.getElementById('review-' + id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60)
  }
  return (
    <div className="atlas-exam">
      <header className="atlas-topbar">
        <div className="atlas-container atlas-topbar-inner atlas-exam-top">
          {onSaveExit ? (
            <button type="button" className="atlas-link inline-flex items-center gap-1.5 whitespace-nowrap text-sm" disabled={leaving} onClick={saveAndExit}>
              <Save size={16} aria-hidden="true" /> {leaving ? 'Menyimpan…' : <><span className="atlas-exam-long">Simpan & keluar</span><span className="atlas-exam-short">Simpan</span></>}
            </button>
          ) : (
            <Link href={backHref} className="atlas-link inline-flex items-center gap-1.5 whitespace-nowrap text-sm">
              <ArrowLeft size={17} aria-hidden="true" /> Keluar
            </Link>
          )}
          <div className="min-w-0 border-l border-gray-200 pl-3">
            <p className="atlas-exam-name">{title}</p>
            {topic && <p className="atlas-exam-topic text-xs text-gray-500">{topic}</p>}
          </div>
          {timeLeft !== undefined ? (
            <span className={'atlas-exam-timer rounded-lg px-2 py-1.5 font-bold sm:px-3 ' +
              (timeLeft < 300 ? 'bg-red-100 text-red-700' : 'bg-forest-100 text-forest-800')}
              role="timer" aria-label="Waktu tersisa">
              <Clock3 size={16} className="shrink-0" aria-hidden="true" /> {formatTime(timeLeft)}
            </span>
          ) : (
            <span className="rounded-md bg-forest-100 px-2 py-1.5 text-xs font-semibold text-forest-800">Latihan</span>
          )}
        </div>
      </header>
      <div className="atlas-container atlas-exam-grid">
        <main className="atlas-exam-question atlas-card p-4 sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
            <p className="text-sm font-semibold text-gray-600">Soal {index + 1} dari {questions.length}</p>
            <div className="flex items-center gap-2">
              <div className="atlas-exam-progress h-1.5 overflow-hidden rounded-full bg-gray-200"
                role="progressbar" aria-label="Posisi soal" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
                <div className="h-full rounded-full bg-forest-500" style={{ width: progress + '%' }} />
              </div>
              <span className="text-xs tabular-nums text-gray-500">{progress}%</span>
            </div>
          </div>
          <h1 className="mb-4 whitespace-pre-line text-lg leading-relaxed font-semibold sm:text-xl">{current.pertanyaan}</h1>
          {current.gambar_url && (
            <button className="mb-4 block w-full rounded-lg border border-gray-200 p-2 text-sm text-gray-600"
              type="button" onClick={() => setZoom(true)} aria-label="Perbesar gambar soal">
              {/* Images uploaded by the admin can be hosted on external domains. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={current.gambar_url} alt="Gambar soal" className="mx-auto max-h-[28rem] w-full object-contain" />
              <span className="mt-2 flex items-center justify-center gap-2">
                <Maximize2 size={14} aria-hidden="true" /> Perbesar gambar
              </span>
            </button>
          )}
          <div className="grid gap-2" aria-label="Pilihan jawaban" role="group">
            {options.map(option => {
              const value = current['pilihan_' + option as keyof Question]
              const letter = option.toUpperCase()
              const selected = answers[current.id] === letter
              if (!value) return null
              if (isChecked) {
                const correct = current.jawaban_benar === letter
                const state = correct ? 'right' : selected ? 'wrong' : 'other'
                return (
                  <div key={letter} className="atlas-exam-answer atlas-exam-answer--checked flex items-center gap-3 rounded-lg border px-3 py-2.5 text-sm" data-state={state}>
                    <span className="atlas-exam-letter grid size-7 shrink-0 place-items-center rounded-full font-bold">{letter}</span>
                    <span className="min-w-0 break-words">{value}</span>
                    {correct && <span className="atlas-exam-tag ml-auto"><CircleCheck size={15} aria-hidden="true" /> Benar</span>}
                    {state === 'wrong' && <span className="atlas-exam-tag ml-auto"><CircleX size={15} aria-hidden="true" /> Pilihanmu</span>}
                  </div>
                )
              }
              return (
                <button key={letter} type="button" aria-pressed={selected} onClick={() => onAnswer(current.id, letter)}
                  className={'atlas-exam-answer flex items-center gap-3 rounded-lg border px-3 py-2.5 text-left text-sm ' +
                    (selected ? 'border-forest-500 bg-forest-50 text-forest-800' : 'border-gray-200 text-gray-700 hover:border-forest-300 hover:bg-forest-50')}>
                  <span className={'grid size-7 shrink-0 place-items-center rounded-full font-bold ' +
                    (selected ? 'bg-forest-600 text-white' : 'bg-gray-100 text-gray-600')}>{letter}</span>
                  <span className="min-w-0 break-words">{value}</span>
                  {selected && <Check size={16} aria-hidden="true" className="ml-auto shrink-0 text-forest-600" />}
                </button>
              )
            })}
          </div>
          {instant && !isChecked && (
            <div className="atlas-exam-check mt-4">
              <button type="button" className="atlas-button atlas-button--primary" disabled={!answers[current.id]} onClick={() => check(current.id)}>
                <Check size={16} aria-hidden="true" /> Periksa jawaban
              </button>
              <button type="button" className="atlas-link text-sm" onClick={() => check(current.id)}>
                {answers[current.id] ? 'Lihat pembahasan' : 'Belum tahu? Lihat pembahasan'}
              </button>
            </div>
          )}
          {instant && isChecked && (
            <section className="atlas-exam-review mt-4" data-result={currentResult} aria-live="polite" aria-labelledby={'review-' + current.id}>
              <h2 id={'review-' + current.id} className="atlas-exam-review-head">
                {currentResult === 'right' ? <><CircleCheck size={20} aria-hidden="true" /> Benar! +4 poin</>
                  : currentResult === 'wrong' ? <><CircleX size={20} aria-hidden="true" /> Belum tepat (−1). Jawaban benar: {current.jawaban_benar}</>
                  : <><Lightbulb size={20} aria-hidden="true" /> Dilewati (0). Jawaban benar: {current.jawaban_benar}</>}
              </h2>
              {current.pembahasan
                ? <div className="atlas-exam-review-body"><strong>Pembahasan</strong><p>{current.pembahasan}</p></div>
                : <p className="atlas-exam-review-body">Pembahasan untuk soal ini belum tersedia.</p>}
              {conceptHref && (
                <Link href={conceptHref} target="_blank" className="atlas-exam-review-video">
                  <PlayCircle size={18} aria-hidden="true" /> Masih bingung? Tonton video konsep bab ini
                </Link>
              )}
            </section>
          )}
          <div className="atlas-exam-inline-nav mt-5 flex flex-wrap items-center justify-between gap-2">
            <button type="button" className="atlas-button" disabled={index === 0} onClick={() => onNavigate(index - 1)}>
              <ArrowLeft size={15} className="hidden sm:block" aria-hidden="true" /> Sebelumnya
            </button>
            <button type="button" className="atlas-button atlas-button--primary" disabled={index + 1 === questions.length}
              onClick={() => onNavigate(index + 1)}>Selanjutnya <ArrowRight size={15} className="hidden sm:block" aria-hidden="true" /></button>
          </div>
        </main>
        {sheet && <div className="atlas-exam-backdrop" onClick={() => setSheet(false)} aria-hidden="true" />}
        <aside ref={sheetRef} className="atlas-exam-nav atlas-card" id="nomor-soal" aria-labelledby="exam-nav-title" data-open={sheet || undefined}
          role={sheet ? 'dialog' : undefined} aria-modal={sheet || undefined}>
          <div className="flex items-center justify-between gap-2">
            <h2 id="exam-nav-title" className="flex items-center gap-2 font-bold">
              <ListChecks size={18} className="text-forest-600" aria-hidden="true" /> Daftar soal
            </h2>
            <button type="button" className="atlas-exam-sheet-close" aria-label="Tutup daftar soal" onClick={() => setSheet(false)}>
              <X size={20} aria-hidden="true" />
            </button>
          </div>
          <p className="atlas-exam-legend">
            {instant ? <><span><i data-kind="right" /> Benar</span><span><i data-kind="wrong" /> Salah</span><span><i data-kind="done" /> Belum diperiksa</span></>
              : <span><i data-kind="done" /> Dijawab</span>}
            <span><i data-kind="empty" /> Kosong</span><span><i data-kind="current" /> Sekarang</span>
          </p>
          <div className="atlas-exam-numbers mt-3 grid grid-cols-5 gap-1.5">
            {questions.map((question, number) => (
              <button key={question.id} type="button" onClick={() => go(number)}
                aria-current={index === number ? 'step' : undefined} data-current={index === number} data-answered={!!answers[question.id] || undefined} data-result={result(question)}
                aria-label={'Soal ' + (number + 1) + (answers[question.id] ? ', sudah dijawab' : ', belum dijawab')}
                className={'atlas-exam-number min-h-9 rounded-md border border-gray-200 text-sm font-semibold tabular-nums ' +
                  (answers[question.id] ? 'bg-forest-100 text-forest-800' : 'bg-white text-gray-600 hover:bg-gray-100')}>
                {number + 1}
              </button>
            ))}
          </div>
          <p className="mt-4 text-sm text-gray-600"><strong className="text-forest-800">{answered}</strong> dari {questions.length} terjawab</p>
          {instant && checkedCount > 0 && <p className="mt-1 text-sm text-gray-600"><strong className="text-forest-800">{rightCount}</strong> benar dari {checkedCount} yang sudah diperiksa</p>}
          {onSaveExit && <>
            <button className="atlas-button mt-4 w-full" type="button" disabled={leaving} onClick={saveAndExit}>
              <Save size={16} aria-hidden="true" /> {leaving ? 'Menyimpan…' : 'Simpan & lanjut nanti'}
            </button>
            <p className="mt-2 flex items-center gap-1.5 text-xs text-gray-500" role="status">
              {saveState?.status === 'error' ? <span className="text-red-700">Gagal menyimpan ke server. Jawaban tetap tersimpan di perangkat ini.</span>
                : saveState?.status === 'saving' ? 'Menyimpan…'
                : saveState?.at ? <><CloudCheck size={14} aria-hidden="true" /> Tersimpan otomatis {saveState.at.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</>
                : 'Jawaban tersimpan otomatis. Waktu berhenti saat kamu keluar.'}
            </p>
          </>}
          <button className={'atlas-button mt-4 w-full' + (onSaveExit ? ' atlas-button--primary' : '')} type="button" onClick={() => { setSheet(false); setConfirm(true) }}>
            Selesaikan {mode.toLowerCase()}
          </button>
        </aside>
      </div>
      <nav className="atlas-exam-bar" aria-label="Navigasi soal">
        <button type="button" className="atlas-button" disabled={index === 0} onClick={() => go(index - 1)} aria-label="Soal sebelumnya">
          <ChevronLeft size={20} aria-hidden="true" />
        </button>
        <button type="button" className="atlas-button atlas-exam-bar-list" onClick={() => setSheet(true)} aria-haspopup="dialog" aria-expanded={sheet}>
          <LayoutGrid size={17} aria-hidden="true" />
          <span><strong>{index + 1}</strong>/{questions.length}</span>
          <small>{answered} dijawab</small>
        </button>
        {index + 1 < questions.length ? (
          <button type="button" className="atlas-button atlas-button--primary" onClick={() => go(index + 1)}>
            Lanjut <ChevronRight size={20} aria-hidden="true" />
          </button>
        ) : (
          <button type="button" className="atlas-button atlas-button--primary" onClick={() => setConfirm(true)}>
            Selesai <Check size={18} aria-hidden="true" />
          </button>
        )}
      </nav>
      {zoom && current.gambar_url && (
        <ExamDialog title="Gambar soal" close={() => setZoom(false)} large>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={current.gambar_url} alt="Gambar soal yang diperbesar" className="mx-auto max-h-[75vh] object-contain" />
        </ExamDialog>
      )}
      {confirm && (
        <ExamDialog title={'Selesaikan ' + mode.toLowerCase() + '?'} close={() => { if (!saving) setConfirm(false) }}>
          <p className="text-sm text-gray-600">
            Kamu sudah menjawab {answered} dari {questions.length} soal.
            {remaining > 0 && <strong className="ml-1 text-clay-500">{remaining} soal masih kosong.</strong>}
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <button className="atlas-button grow" type="button" disabled={saving} onClick={() => setConfirm(false)}>Lanjutkan</button>
            <button className="atlas-button atlas-button--primary grow" type="button" disabled={saving}
              onClick={async () => {
                if (saving) return
                setSaving(true)
                try { await onFinish() } finally { setSaving(false) }
              }}>{saving ? 'Menyimpan…' : 'Kirim jawaban'}</button>
          </div>
        </ExamDialog>
      )}
    </div>
  )
}

type ReviewFilter = 'salah' | 'kosong' | 'benar' | 'semua'
const PAGE = 20

/** Per-chapter accuracy, weakest first. Only for packages whose questions are tagged with a chapter. */
function TopicBreakdown({ questions, answers, topics }: { questions: Question[]; answers: Answers; topics: Record<number, string> }) {
  const [all, setAll] = useState(false)
  const tagged = questions.filter(q => q.topik_id && topics[q.topik_id])
  if (tagged.length < questions.length / 2) return null
  const rows = Object.values(tagged.reduce<Record<number, { id: number; name: string; right: number; total: number }>>((acc, q) => {
    const row = acc[q.topik_id!] ??= { id: q.topik_id!, name: topics[q.topik_id!], right: 0, total: 0 }
    row.total++
    if (answers[q.id] === q.jawaban_benar) row.right++
    return acc
  }, {})).map(r => ({ ...r, pct: Math.round(r.right / r.total * 100) })).sort((a, b) => a.pct - b.pct || b.total - a.total)
  return (
    <section className="atlas-card exam-topics mt-6" aria-labelledby="topics-title">
      <span className="dash-eyebrow">Analisis per bab</span>
      <h2 id="topics-title" className="text-lg font-bold">Bab yang perlu kamu kuatkan</h2>
      <p className="mt-1 text-sm text-gray-600">Diurutkan dari akurasi terendah. Mulai latihan dari bab paling atas.</p>
      <ol>
        {(all ? rows : rows.slice(0, 5)).map((r, i) => (
          <li key={r.id} data-weak={i < 3 && r.pct < 60 ? true : undefined}>
            <div className="exam-topic-head"><strong>{r.name}</strong><span>{r.right}/{r.total} benar · {r.pct}%</span></div>
            <div className="exam-topic-bar" aria-hidden="true"><i style={{ width: `${Math.max(2, r.pct)}%` }} data-level={r.pct >= 70 ? 'good' : r.pct >= 40 ? 'mid' : 'low'} /></div>
            {i < 3 && r.pct < 60 && <Link href={`/dashboard?tab=pendalaman&bab=${r.id}`} className="atlas-link exam-topic-link">Latihan bab ini <ArrowRight size={14} aria-hidden="true" /></Link>}
          </li>
        ))}
      </ol>
      {rows.length > 5 && <button type="button" className="atlas-link mt-3 text-sm font-semibold" aria-expanded={all} onClick={() => setAll(v => !v)}>
        {all ? 'Tampilkan 5 bab terlemah saja' : `Lihat semua ${rows.length} bab`}
      </button>}
    </section>
  )
}

export function ExamResults({ mode, title, score, questions, answers, offer, topics, backHref, backLabel }: {
  mode: ExamMode; title: string; score: ExamScore; questions: Question[]; answers: Answers; offer?: ReactNode; topics?: Record<number, string>
  /** Practice: return to the chapter's practice list instead of the dashboard home. */
  backHref?: string; backLabel?: string
}) {
  // The exam screen is usually scrolled to the question list when it is submitted; start the result at the score.
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'auto' }) }, [])
  const total = questions.length || score.benar + score.salah + score.kosong
  const accuracy = total ? Math.round(score.benar / total * 100) : 0
  const stateOf = (q: Question): Exclude<ReviewFilter, 'semua'> => !answers[q.id] ? 'kosong' : answers[q.id] === q.jawaban_benar ? 'benar' : 'salah'
  const counts = { salah: score.salah, kosong: score.kosong, benar: score.benar, semua: total }
  const [filter, setFilter] = useState<ReviewFilter>(score.salah ? 'salah' : score.kosong ? 'kosong' : 'semua')
  const [shown, setShown] = useState(PAGE)
  const items = questions.map((q, index) => ({ q, index, state: stateOf(q) })).filter(item => filter === 'semua' || item.state === filter)
  const optionText = (q: Question, letter?: string) => letter ? q[`pilihan_${letter.toLowerCase()}` as `pilihan_${typeof options[number]}`] : null
  return (
    <>
      <WorkspaceHeader title={'Hasil ' + mode.toLowerCase()} />
      <main className="atlas-container atlas-work-content">
        <section className="atlas-exam-result mx-auto">
          <h1 className="atlas-title">{mode} selesai</h1>
          <p className="mt-2 text-gray-500">{title}</p>
          <div className="exam-score mt-5">
            <div className="exam-score-ring" style={{ ['--pct' as string]: accuracy }} aria-hidden="true"><span>{accuracy}%</span></div>
            <div>
              <p className="exam-score-label">Total poin</p>
              <p className="exam-score-value">{score.totalPoin}<small> dari maks. {total * 4}</small></p>
              <p className="exam-score-note">{score.benar} benar dari {total} soal · akurasi {accuracy}%</p>
            </div>
          </div>
          <dl className="atlas-stat-strip mt-4">
            {[
              ['Benar (+4)', score.benar],
              ['Salah (−1)', score.salah],
              ['Kosong (0)', score.kosong],
              ['Soal', total],
            ].map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}
          </dl>
          {topics && <TopicBreakdown questions={questions} answers={answers} topics={topics} />}
          {offer}
          <section className="mt-6" aria-labelledby="review-title">
            <h2 className="atlas-subtitle mb-3" id="review-title">Pembahasan</h2>
            <div className="exam-review-filter" role="group" aria-label="Tampilkan soal">
              {(['salah', 'kosong', 'benar', 'semua'] as const).map(f => (
                <button key={f} type="button" aria-pressed={filter === f} data-kind={f} disabled={!counts[f]}
                  onClick={() => { setFilter(f); setShown(PAGE) }}>
                  {f === 'semua' ? 'Semua' : f[0].toUpperCase() + f.slice(1)} <span>{counts[f]}</span>
                </button>
              ))}
            </div>
            <ol className="grid gap-2">
              {items.slice(0, shown).map(({ q: question, index, state }) => {
                const answer = answers[question.id]
                const color = state === 'kosong' ? 'text-gray-600 bg-gray-100' : state === 'benar' ? 'text-forest-800 bg-forest-100' : 'text-red-700 bg-red-100'
                const mine = optionText(question, answer), right = optionText(question, question.jawaban_benar)
                return (
                  <li key={question.id} className="atlas-card p-4">
                    <div className="flex gap-3">
                      <span className={'grid size-7 shrink-0 place-items-center rounded-full text-xs font-semibold ' + color}>{index + 1}</span>
                      <p className="whitespace-pre-line text-sm font-semibold">{question.pertanyaan}</p>
                    </div>
                    {question.gambar_url && (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img src={question.gambar_url} alt="Gambar soal" className="mx-auto mt-3 max-h-80 w-full object-contain" loading="lazy" />
                    )}
                    <div className="exam-review-answers">
                      {state !== 'benar' && <p data-kind={state}><span>Jawaban kamu</span><strong>{answer ? `${answer}${mine ? '. ' + mine : ''}` : 'Kosong'}</strong></p>}
                      <p data-kind="benar"><span>Jawaban benar</span><strong>{question.jawaban_benar}{right ? '. ' + right : ''}</strong></p>
                    </div>
                    {question.pembahasan && <p className="mt-3 whitespace-pre-line border-t border-gray-200 pt-3 text-sm text-gray-600">{question.pembahasan}</p>}
                  </li>
                )
              })}
            </ol>
            {items.length > shown && <button type="button" className="atlas-button mt-3 w-full" onClick={() => setShown(n => n + PAGE)}>
              Tampilkan {Math.min(PAGE, items.length - shown)} soal berikutnya <span className="text-gray-500">({items.length - shown} tersisa)</span>
            </button>}
          </section>
          <Link href={backHref ?? '/dashboard'} className="atlas-button atlas-button--primary mt-6">
            <ArrowLeft size={17} aria-hidden="true" /> {backLabel ?? 'Kembali ke dashboard'}
          </Link>
        </section>
      </main>
    </>
  )
}
