'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Lock, Zap } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { getUserStatus } from '../lib/checkAkses'
import type { AccessLevel } from '../lib/membership'
import { PageLoading, WorkspaceHeader } from '../components/atlas'
import { ExamResults, ExamScreen, type ExamScore, type Question } from '../components/exam'
import { dayKey, drillAllowed } from '../dashboard/engagement'

const DRILL_SIZE = 10
const MAX_REVIEW = 5

type Blocked = { reason: 'done' | 'weekly'; next?: string }

export default function DrillPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [blocked, setBlocked] = useState<Blocked | null>(null)
  const [questions, setQuestions] = useState<Question[]>([])
  const [reviewIds, setReviewIds] = useState<Set<number>>(new Set())
  const [answers, setAnswers] = useState<Record<number, string>>({})
  const [index, setIndex] = useState(0)
  const [score, setScore] = useState<ExamScore | null>(null)

  useEffect(() => {
    let active = true
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/login'); return }
      const access: AccessLevel = await getUserStatus(user.id)
      const { data: last } = await supabase.from('drill_harian').select('tanggal').order('tanggal', { ascending: false }).limit(1)
      const lastDrill = (last?.[0]?.tanggal as string | undefined) ?? null
      if (!drillAllowed(access, lastDrill)) {
        if (!active) return
        const next = new Date(Date.parse(lastDrill!) + 7 * 86400000)
        setBlocked(lastDrill === dayKey(new Date()) ? { reason: 'done' }
          : { reason: 'weekly', next: next.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' }) })
        setLoading(false)
        return
      }
      // Mistakes due for review first (spaced repetition), then random questions from packages this account can open.
      const { data: due } = await supabase.from('soal_salah').select('soal_id')
        .lte('jatuh_tempo', dayKey(new Date())).order('jatuh_tempo').limit(MAX_REVIEW)
      const dueIds = (due ?? []).map(row => row.soal_id as number)
      const { data: review } = dueIds.length ? await supabase.from('soal').select('*').in('id', dueIds) : { data: [] }
      const reviewList = (review ?? []) as Question[]
      const { data: random } = await supabase.rpc('drill_soal_acak', {
        p_n: DRILL_SIZE - reviewList.length, p_kecuali: reviewList.map(q => q.id),
      })
      if (!active) return
      setReviewIds(new Set(reviewList.map(q => q.id)))
      setQuestions([...reviewList, ...((random ?? []) as Question[])])
      setLoading(false)
    }
    void init()
    return () => { active = false }
  }, [router])

  async function finish() {
    let benar = 0, salah = 0, kosong = 0
    const right: number[] = [], wrong: number[] = []
    for (const q of questions) {
      const answer = answers[q.id]
      if (!answer) { kosong++; wrong.push(q.id) }
      else if (answer === q.jawaban_benar) { benar++; right.push(q.id) }
      else { salah++; wrong.push(q.id) }
    }
    await Promise.all([
      supabase.rpc('catat_jawaban_soal', { p_benar: right, p_salah: wrong }),
      supabase.from('drill_harian').upsert({ tanggal: dayKey(new Date()), benar, total: questions.length }),
    ])
    setScore({ benar, salah, kosong, totalPoin: benar * 4 - salah })
  }

  if (loading) return <PageLoading>Menyiapkan drill…</PageLoading>

  if (blocked) return (
    <>
      <WorkspaceHeader title="Drill harian" />
      <main className="atlas-container atlas-work-content">
        <section className="atlas-card mx-auto max-w-xl p-6 sm:p-8">
          <span className="dash-eyebrow">{blocked.reason === 'done' ? <><Zap size={13} className="mr-1 inline" aria-hidden="true" />Drill hari ini selesai</>
            : <><Lock size={13} className="mr-1 inline" aria-hidden="true" />Akun gratis</>}</span>
          <h1 className="atlas-title">{blocked.reason === 'done' ? 'Mantap, sampai besok!' : 'Drill berikutnya minggu depan'}</h1>
          <p className="mt-3 text-sm leading-relaxed text-gray-600">
            {blocked.reason === 'done' ? 'Kembali besok untuk menjaga hari beruntunmu. Soal yang tadi salah akan muncul lagi untuk diulang.'
              : `Akun gratis bisa drill sekali seminggu. Drill berikutnya: ${blocked.next}. Paket Pemula ke atas bisa drill setiap hari.`}
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {blocked.reason === 'weekly' && <Link href="/dashboard?tab=paket" className="atlas-button atlas-button--primary">Lihat paket</Link>}
            <Link href="/dashboard" className="atlas-button"><ArrowLeft size={16} aria-hidden="true" /> Dashboard</Link>
          </div>
        </section>
      </main>
    </>
  )

  if (score) return (
    <ExamResults mode="Latihan" title={`Drill harian · ${reviewIds.size} soal ulangan + ${questions.length - reviewIds.size} soal baru`}
      score={score} questions={questions} answers={answers} />
  )

  return (
    <ExamScreen mode="Latihan" title="Drill harian" topic={reviewIds.size ? `${reviewIds.size} soal pertama: soal yang dulu kamu jawab salah` : 'Soal acak dari paket yang bisa kamu akses'}
      questions={questions} answers={answers} index={index} onNavigate={setIndex} onFinish={finish}
      onAnswer={(id, answer) => setAnswers(previous => ({ ...previous, [id]: answer }))} />
  )
}
