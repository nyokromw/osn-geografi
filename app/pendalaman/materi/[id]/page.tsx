'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { supabase } from '../../../lib/supabase'
import { getUserStatus } from '../../../lib/checkAkses'
import type { AccessLevel } from '../../../lib/membership'
import { PageLoading, WorkspaceHeader } from '../../../components/atlas'
import { ExamResults, ExamScreen, type ExamScore, type Question } from '../../../components/exam'
import { UpgradeOffer } from '../../../components/upgrade-offer'

type Materi = { id: number; nama: string; topik_id: number; topik_materi: { nama: string } | null }

/** Practice every question of one materi the account can open (RLS filters by package access). */
export default function LatihanMateriPage() {
  const params = useParams()
  const router = useRouter()
  const materiId = Number(params.id)
  const [loading, setLoading] = useState(true)
  const [materi, setMateri] = useState<Materi | null>(null)
  const [questions, setQuestions] = useState<Question[]>([])
  const [access, setAccess] = useState<AccessLevel>('gratis')
  const [answers, setAnswers] = useState<Record<number, string>>({})
  const [checked, setChecked] = useState<Record<number, boolean>>({})
  const [index, setIndex] = useState(0)
  const [score, setScore] = useState<ExamScore | null>(null)

  useEffect(() => {
    let active = true
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/login'); return }
      const [status, { data: m }, { data: soal }] = await Promise.all([
        getUserStatus(user.id),
        supabase.from('materi_pendalaman').select('id, nama, topik_id, topik_materi(nama)').eq('id', materiId).maybeSingle(),
        supabase.from('soal_pendalaman').select('*').eq('materi_id', materiId).order('paket_id').order('id'),
      ])
      if (!active) return
      if (!m) { router.push('/dashboard?tab=pendalaman'); return }
      setAccess(status)
      setMateri(m as unknown as Materi)
      setQuestions((soal ?? []) as Question[])
      setLoading(false)
    }
    void init()
    return () => { active = false }
  }, [materiId, router])

  async function finish() {
    let benar = 0, salah = 0, kosong = 0
    const right: number[] = [], wrong: number[] = []
    for (const q of questions) {
      const answer = answers[q.id]
      if (!answer) { kosong++; wrong.push(q.id) }
      else if (answer === q.jawaban_benar) { benar++; right.push(q.id) }
      else { salah++; wrong.push(q.id) }
    }
    // Wrong and blank answers join the mistake bank, so they come back in the daily drill.
    await supabase.rpc('catat_jawaban_pendalaman', { p_benar: right, p_salah: wrong })
    setScore({ benar, salah, kosong, totalPoin: benar * 4 - salah })
  }

  if (loading || !materi) return <PageLoading>Memuat soal…</PageLoading>
  const back = `/dashboard?tab=pendalaman&bab=${materi.topik_id}`

  if (!questions.length) return (
    <>
      <WorkspaceHeader title="Latihan per materi" />
      <main className="atlas-container atlas-work-content">
        <section className="atlas-card mx-auto max-w-xl p-6">
          <h1 className="atlas-title">{materi.nama}</h1>
          <p className="mt-3 text-sm text-gray-600">Belum ada soal materi ini di paketmu.</p>
          <Link href={back} className="atlas-button mt-5"><ArrowLeft size={16} aria-hidden="true" /> Kembali</Link>
        </section>
      </main>
    </>
  )

  if (score) return (
    <ExamResults mode="Latihan" title={materi.nama} score={score} questions={questions} answers={answers}
      offer={<UpgradeOffer access={access} mode="Latihan" />} backHref={back} backLabel="Kembali ke daftar materi" />
  )

  return (
    <ExamScreen mode="Latihan" title={materi.nama} backHref={back} topic={materi.topik_materi?.nama ?? undefined}
      questions={questions} answers={answers} index={index} onNavigate={setIndex} onFinish={finish}
      checked={checked} onCheck={id => setChecked(previous => ({ ...previous, [id]: true }))}
      onAnswer={(id, answer) => { if (!checked[id]) setAnswers(previous => ({ ...previous, [id]: answer })) }} />
  )
}
