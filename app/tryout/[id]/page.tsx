'use client'
import { useEffect, useState, useCallback, useRef } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { History, Play, RotateCcw } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { getUserStatus } from '../../lib/checkAkses'
import { bisaAkses, requiredAccess } from '../../lib/membership'
import { Notice, PageLoading, WorkspaceHeader } from '../../components/atlas'
import { ExamResults, ExamScreen, formatTime, type ExamScore, type Question, type SaveState } from '../../components/exam'
import { UpgradeOffer } from '../../components/upgrade-offer'
import { NextStep, RankCard, type Rank } from '../../components/next-step'
import { Leaderboard } from '../../components/leaderboard'
import type { AccessLevel } from '../../lib/membership'

type Answers = Record<number, string>
type SavedProgress = { jawaban: Answers; nomor: number; sisa_detik: number; updated_at?: string | null }

const localKey = (id: number) => `tryout-${id}`
const localTimeKey = (id: number) => `tryout-time-${id}`
const localIndexKey = (id: number) => `tryout-index-${id}`

function readLocal(id: number): SavedProgress | null {
  try {
    const answers = localStorage.getItem(localKey(id))
    const time = Number(localStorage.getItem(localTimeKey(id)))
    if (!answers || !(time > 0)) return null
    return { jawaban: JSON.parse(answers), nomor: Number(localStorage.getItem(localIndexKey(id))) || 0, sisa_detik: time }
  } catch { return null }
}
function clearLocal(id: number) {
  try { [localKey(id), localTimeKey(id), localIndexKey(id)].forEach(key => localStorage.removeItem(key)) } catch { /* storage unavailable */ }
}

export default function TryoutPage() {
  const params = useParams()
  const router = useRouter()
  const paketId = Number(params.id)

  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)
  const [paket, setPaket] = useState<any>(null)
  const [soalList, setSoalList] = useState<Question[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [jawaban, setJawaban] = useState<Answers>({})
  const [timeLeft, setTimeLeft] = useState(0)
  const [started, setStarted] = useState(false)
  const [resumeOffer, setResumeOffer] = useState<SavedProgress | null>(null)
  const [submitted, setSubmitted] = useState(false)
  const [hasil, setHasil] = useState<ExamScore | null>(null)
  const [topics, setTopics] = useState<Record<number, string>>()
  const [userId, setUserId] = useState<string | null>(null)
  const [access, setAccess] = useState<AccessLevel>('gratis')
  const [saveState, setSaveState] = useState<SaveState>({ status: 'idle' })
  const [rank, setRank] = useState<Rank | null>(null)

  // The latest progress, for saves fired from timers and page-hide events.
  const latest = useRef({ jawaban, currentIndex, timeLeft, started, submitted })
  useEffect(() => { latest.current = { jawaban, currentIndex, timeLeft, started, submitted } })

  useEffect(() => {
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/login'); return }
      setUserId(user.id)

      const [{ data: p }, statusUser] = await Promise.all([
        supabase.from('paket_to').select('*').eq('id', paketId).single(),
        getUserStatus(user.id),
      ])
      if (!p || p.status !== 'aktif') { router.push('/dashboard'); return }

      if (!bisaAkses(statusUser, requiredAccess(p))) {
        router.push('/dashboard?akses=ditolak')
        return
      }
      setAccess(statusUser)
      setPaket(p)

      const [{ data: soal, error: soalError }, { data: saved }] = await Promise.all([
        supabase.from('soal').select('*').eq('paket_id', paketId).order('id'),
        supabase.from('progres_tryout').select('jawaban, nomor, sisa_detik, updated_at')
          .eq('user_id', user.id).eq('paket_id', paketId).maybeSingle(),
      ])
      if (soalError) throw soalError
      setSoalList(soal || [])

      // Server progress wins (it follows the student across devices); this browser's copy is a fallback.
      const progress = (saved && saved.sisa_detik > 0 ? saved as SavedProgress : null) ?? readLocal(p.id)
      if (progress && Object.keys(progress.jawaban ?? {}).length + progress.nomor > 0) {
        setResumeOffer(progress)
      } else {
        clearLocal(p.id)
        setTimeLeft((p.durasi_menit || 120) * 60)
        setStarted(true)
      }
      setLoading(false)
    }
    void init().catch(() => { setLoadError(true); setLoading(false) })
  }, [paketId]) // eslint-disable-line react-hooks/exhaustive-deps

  const saveProgress = useCallback(async () => {
    const { jawaban: answers, currentIndex: nomor, timeLeft: sisa, started: running, submitted: done } = latest.current
    if (!userId || !running || done || sisa <= 0) return true
    try {
      localStorage.setItem(localKey(paketId), JSON.stringify(answers))
      localStorage.setItem(localTimeKey(paketId), String(sisa))
      localStorage.setItem(localIndexKey(paketId), String(nomor))
    } catch { /* storage unavailable */ }
    setSaveState(state => ({ ...state, status: 'saving' }))
    const { error } = await supabase.from('progres_tryout').upsert({
      user_id: userId, paket_id: paketId, jawaban: answers, nomor, sisa_detik: sisa, updated_at: new Date().toISOString(),
    })
    setSaveState(error ? { status: 'error' } : { status: 'saved', at: new Date() })
    return !error
  }, [userId, paketId])

  // Autosave: shortly after each answer, every 30 s, and when the tab is hidden or closed.
  useEffect(() => {
    if (!started || submitted) return
    const t = window.setTimeout(() => { void saveProgress() }, 1500)
    return () => window.clearTimeout(t)
  }, [jawaban, currentIndex, started, submitted, saveProgress])
  useEffect(() => {
    if (!started || submitted) return
    const interval = window.setInterval(() => { void saveProgress() }, 30000)
    const hide = () => { if (document.visibilityState === 'hidden') void saveProgress() }
    document.addEventListener('visibilitychange', hide)
    window.addEventListener('pagehide', hide)
    return () => { window.clearInterval(interval); document.removeEventListener('visibilitychange', hide); window.removeEventListener('pagehide', hide) }
  }, [started, submitted, saveProgress])

  const handleSubmit = useCallback(async () => {
    if (!userId || !paket) return
    let benar = 0, salah = 0, kosong = 0
    soalList.forEach(s => {
      const j = jawaban[s.id]
      if (!j) kosong++
      else if (j === s.jawaban_benar) benar++
      else salah++
    })
    const totalPoin = (benar * 4) + (salah * -1)
    await supabase.from('hasil_to').insert({
      user_id: userId,
      paket_id: paketId,
      total_soal: soalList.length,
      poin_benar: benar,
      poin_salah: salah,
      poin_kosong: kosong,
      skor: benar,
      total_poin: totalPoin,
    })
    clearLocal(paketId)
    // Wrong and blank answers go to the mistake bank for the daily drill; then fetch the ranking.
    const right = soalList.filter(s => jawaban[s.id] === s.jawaban_benar).map(s => s.id)
    const wrong = soalList.filter(s => jawaban[s.id] !== s.jawaban_benar).map(s => s.id)
    const [, , ranking] = await Promise.all([
      supabase.from('progres_tryout').delete().eq('user_id', userId).eq('paket_id', paketId),
      supabase.rpc('catat_jawaban_soal', { p_benar: right, p_salah: wrong }),
      supabase.rpc('peringkat_tryout', { p_paket: paketId }),
    ])
    if (ranking.data) setRank(ranking.data as Rank)
    if (soalList.some(s => s.topik_id)) {
      const { data } = await supabase.from('topik_materi').select('id, nama')
      if (data) setTopics(Object.fromEntries(data.map(t => [t.id, t.nama])))
    }
    setHasil({ benar, salah, kosong, totalPoin })
    setSubmitted(true)
  }, [userId, paket, soalList, jawaban, paketId])

  // The clock only runs while the tryout is open; a saved tryout keeps its remaining time.
  useEffect(() => {
    if (loading || !started || submitted || !soalList.length) return
    if (timeLeft <= 0) { handleSubmit(); return }
    try { localStorage.setItem(localTimeKey(paketId), String(timeLeft)) } catch { /* storage unavailable */ }
    const t = setTimeout(() => setTimeLeft(p => p - 1), 1000)
    return () => clearTimeout(t)
  }, [timeLeft, loading, started, submitted, handleSubmit, paketId, soalList.length])

  const saveAndExit = useCallback(async () => {
    const ok = await saveProgress()
    if (ok) router.push('/dashboard?tab=tryout&tersimpan=' + paketId)
  }, [saveProgress, router, paketId])

  if (loading) return <PageLoading>Memuat soal…</PageLoading>
  if (loadError) return <main className="atlas-container atlas-work-content">
    <Notice error>Soal gagal dimuat. Periksa koneksi, lalu coba lagi.</Notice>
    <button type="button" className="atlas-button mt-4" onClick={() => window.location.reload()}>Coba lagi</button>
  </main>

  const title = paket?.nama || 'Tryout'
  if (submitted && hasil) return (
    <ExamResults mode="Tryout" title={title} score={hasil} questions={soalList} answers={jawaban} topics={topics}
      offer={<>{rank && <><RankCard rank={rank} /><div className="atlas-card mt-4 p-4 sm:p-5"><Leaderboard paketId={paketId} limit={10} more /></div></>}<NextStep score={hasil} /><UpgradeOffer access={access} mode="Tryout" /></>} />
  )

  if (resumeOffer && !started) {
    const answered = Object.keys(resumeOffer.jawaban ?? {}).length
    return (
      <>
        <WorkspaceHeader title="Tryout" />
        <main className="atlas-container atlas-work-content">
          <section className="atlas-card mx-auto max-w-xl p-6 sm:p-8" aria-labelledby="resume-title">
            <span className="dash-eyebrow"><History size={13} aria-hidden="true" className="mr-1 inline" />Tryout tersimpan</span>
            <h1 id="resume-title" className="atlas-title">{title}</h1>
            <dl className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-forest-50 p-4"><dt className="text-xs text-gray-600">Sudah dijawab</dt>
                <dd className="text-2xl font-bold tabular-nums">{answered}<span className="text-base font-semibold text-gray-500">/{soalList.length}</span></dd></div>
              <div className="rounded-xl bg-forest-50 p-4"><dt className="text-xs text-gray-600">Sisa waktu</dt>
                <dd className="text-2xl font-bold tabular-nums">{formatTime(resumeOffer.sisa_detik)}</dd></div>
            </dl>
            <p className="mt-4 text-sm text-gray-600">Waktu berhenti selama tryout disimpan. Lanjutkan dari soal nomor {Math.min(resumeOffer.nomor + 1, soalList.length)}.</p>
            <div className="mt-6 flex flex-wrap gap-2">
              <button type="button" className="atlas-button atlas-button--primary grow" onClick={() => {
                setJawaban(resumeOffer.jawaban ?? {})
                setCurrentIndex(Math.min(resumeOffer.nomor, Math.max(0, soalList.length - 1)))
                setTimeLeft(resumeOffer.sisa_detik)
                setStarted(true)
              }}><Play size={16} aria-hidden="true" /> Lanjutkan tryout</button>
              <button type="button" className="atlas-button grow" onClick={async () => {
                if (!window.confirm('Mulai ulang dari awal? Jawaban yang tersimpan akan dihapus.')) return
                clearLocal(paketId)
                if (userId) await supabase.from('progres_tryout').delete().eq('user_id', userId).eq('paket_id', paketId)
                setJawaban({}); setCurrentIndex(0)
                setTimeLeft((paket?.durasi_menit || 120) * 60)
                setResumeOffer(null); setStarted(true)
              }}><RotateCcw size={16} aria-hidden="true" /> Mulai ulang</button>
            </div>
          </section>
        </main>
      </>
    )
  }

  return (
    <ExamScreen mode="Tryout" title={title} timeLeft={timeLeft} questions={soalList} answers={jawaban}
      index={currentIndex} onNavigate={setCurrentIndex} onFinish={handleSubmit}
      onSaveExit={saveAndExit} saveState={saveState}
      onAnswer={(id, answer) => setJawaban(previous => ({ ...previous, [id]: answer }))} />
  )
}
