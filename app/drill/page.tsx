'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, ArrowRight, ClipboardList, Lock, Zap } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { getUserStatus } from '../lib/checkAkses'
import { requiredAccess, type AccessLevel } from '../lib/membership'
import { PageLoading, WorkspaceHeader } from '../components/atlas'
import { ExamResults, ExamScreen, type ExamScore, type Question } from '../components/exam'
import { dayKey, drillAllowed, FREE_DRILL_DAYS } from '../dashboard/engagement'

const DRILL_SIZE = 10
const MAX_REVIEW = 5

type Blocked = { reason: 'done' | 'trial'; due?: number }

export default function DrillPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [blocked, setBlocked] = useState<Blocked | null>(null)
  const [questions, setQuestions] = useState<Question[]>([])
  const [reviewIds, setReviewIds] = useState<Set<number>>(new Set())
  const [answers, setAnswers] = useState<Record<number, string>>({})
  // Practice mode: a checked question is locked and shows its explanation right away.
  const [checked, setChecked] = useState<Record<number, boolean>>({})
  const [index, setIndex] = useState(0)
  const [score, setScore] = useState<ExamScore | null>(null)
  // First-timers (no tryout yet) are pointed to the free tryout after the drill.
  const [firstTryout, setFirstTryout] = useState<{ id: number; nama: string } | null>(null)

  useEffect(() => {
    let active = true
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/login'); return }
      const access: AccessLevel = await getUserStatus(user.id)
      const { data: drills } = await supabase.from('drill_harian').select('tanggal').order('tanggal', { ascending: false }).limit(60)
      const days = (drills ?? []).map(row => row.tanggal as string)
      if (!drillAllowed(access, days)) {
        const trialOver = access === 'gratis' && days.length >= FREE_DRILL_DAYS
        const [dueTo, duePd] = trialOver ? await Promise.all([
          supabase.from('soal_salah').select('soal_id', { count: 'exact', head: true }),
          supabase.from('soal_pendalaman_salah').select('soal_id', { count: 'exact', head: true }),
        ]) : [null, null]
        if (!active) return
        setBlocked(trialOver ? { reason: 'trial', due: (dueTo?.count ?? 0) + (duePd?.count ?? 0) } : { reason: 'done' })
        setLoading(false)
        return
      }
      // Mistakes due for review first (spaced repetition), then a random mix of tryout and pendalaman questions
      // from packages this account can open (RLS limits both to the account's class).
      // Pendalaman questions get negative ids on the client so they never collide with tryout ids.
      const today = dayKey(new Date())
      const [dueTo, duePd] = await Promise.all([
        supabase.from('soal_salah').select('soal_id, jatuh_tempo').lte('jatuh_tempo', today).order('jatuh_tempo').limit(MAX_REVIEW),
        supabase.from('soal_pendalaman_salah').select('soal_id, jatuh_tempo').lte('jatuh_tempo', today).order('jatuh_tempo').limit(MAX_REVIEW),
      ])
      const due = [
        ...(dueTo.data ?? []).map(row => ({ id: row.soal_id as number, at: row.jatuh_tempo as string })),
        ...(duePd.data ?? []).map(row => ({ id: -(row.soal_id as number), at: row.jatuh_tempo as string })),
      ].sort((a, b) => a.at.localeCompare(b.at)).slice(0, MAX_REVIEW)
      const toIds = due.filter(d => d.id > 0).map(d => d.id)
      const pdIds = due.filter(d => d.id < 0).map(d => -d.id)
      const [reviewTo, reviewPd] = await Promise.all([
        toIds.length ? supabase.from('soal').select('*').in('id', toIds) : Promise.resolve({ data: [] }),
        pdIds.length ? supabase.from('soal_pendalaman').select('*').in('id', pdIds) : Promise.resolve({ data: [] }),
      ])
      const reviewList = [
        ...((reviewTo.data ?? []) as Question[]),
        ...((reviewPd.data ?? []) as Question[]).map(q => ({ ...q, id: -q.id })),
      ]
      const { data: random } = await supabase.rpc('drill_soal_campur', {
        p_n: DRILL_SIZE - reviewList.length, p_kecuali_to: toIds, p_kecuali_pendalaman: pdIds,
      })
      const fresh = ((random ?? []) as (Question & { sumber: 'to' | 'pendalaman' })[])
        .map(({ sumber, ...q }) => (sumber === 'pendalaman' ? { ...q, id: -q.id } : q))
      const [{ count: tryouts }, { data: packages }] = await Promise.all([
        supabase.from('hasil_to').select('id', { count: 'exact', head: true }).eq('user_id', user.id),
        supabase.from('paket_to').select('id, nama, akses, is_premium, kategori').eq('status', 'aktif').order('urutan'),
      ])
      const free = (packages ?? []).find(p => requiredAccess(p) === 'gratis' && (p.kategori ?? 'latihan') !== 'prediksi')
      if (!active) return
      if (!tryouts && free) setFirstTryout({ id: free.id as number, nama: free.nama as string })
      setReviewIds(new Set(reviewList.map(q => q.id)))
      setQuestions([...reviewList, ...fresh])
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
    const to = (ids: number[]) => ids.filter(id => id > 0)
    const pd = (ids: number[]) => ids.filter(id => id < 0).map(id => -id)
    await Promise.all([
      supabase.rpc('catat_jawaban_soal', { p_benar: to(right), p_salah: to(wrong) }),
      supabase.rpc('catat_jawaban_pendalaman', { p_benar: pd(right), p_salah: pd(wrong) }),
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
          <h1 className="atlas-title">{blocked.reason === 'done' ? 'Mantap, sampai besok!' : `Coba gratis ${FREE_DRILL_DAYS} hari sudah selesai`}</h1>
          <p className="mt-3 text-sm leading-relaxed text-gray-600">
            {blocked.reason === 'done' ? 'Kembali besok untuk menjaga hari beruntunmu. Soal yang tadi salah akan muncul lagi untuk diulang.'
              : `${blocked.due ? `${blocked.due} soal yang pernah kamu jawab salah masih tersimpan dan menunggu diulang. ` : ''}Paket Pemula ke atas bisa drill setiap hari, dan soal yang salah terus muncul lagi sampai kamu kuasai.`}
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {blocked.reason === 'trial' && <Link href="/dashboard?tab=paket" className="atlas-button atlas-button--primary">Lihat paket</Link>}
            <Link href="/dashboard" className="atlas-button"><ArrowLeft size={16} aria-hidden="true" /> Dashboard</Link>
          </div>
        </section>
      </main>
    </>
  )

  if (score) return (
    <ExamResults mode="Latihan" title={`Drill harian · ${reviewIds.size} soal ulangan + ${questions.length - reviewIds.size} soal baru`}
      score={score} questions={questions} answers={answers}
      offer={firstTryout && <section className="first-next mt-6" aria-labelledby="first-next-title">
        <ClipboardList size={22} aria-hidden="true" className="shrink-0" />
        <div className="grow">
          <p className="first-steps-eyebrow">Langkah berikutnya</p>
          <h2 id="first-next-title">Pemanasan selesai. Siap coba tryout pertamamu?</h2>
          <p>{firstTryout.nama}: 100 soal model OSN-K, gratis. Setelah selesai kamu dapat peringkat, analisis per bab, dan pembahasan tiap soal.</p>
        </div>
        <Link href={`/tryout/${firstTryout.id}`} className="atlas-button atlas-button--primary">Mulai tryout <ArrowRight size={15} aria-hidden="true" /></Link>
      </section>} />
  )

  return (
    <ExamScreen mode="Latihan" title="Drill harian" topic={reviewIds.size ? `${reviewIds.size} soal pertama: soal yang dulu kamu jawab salah` : 'Soal acak dari paket tryout dan pendalaman sesuai kelas paketmu'}
      questions={questions} answers={answers} index={index} onNavigate={setIndex} onFinish={finish}
      checked={checked} onCheck={id => setChecked(previous => ({ ...previous, [id]: true }))}
      onAnswer={(id, answer) => { if (!checked[id]) setAnswers(previous => ({ ...previous, [id]: answer })) }} />
  )
}
