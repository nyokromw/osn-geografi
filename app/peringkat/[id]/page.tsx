'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { PageLoading, WorkspaceHeader } from '../../components/atlas'
import { Leaderboard } from '../../components/leaderboard'

export default function PeringkatPage() {
  const params = useParams()
  const router = useRouter()
  const paketId = Number(params.id)
  const [nama, setNama] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/login'); return }
      const { data } = await supabase.from('paket_to').select('nama').eq('id', paketId).single()
      if (!data) { router.push('/dashboard?tab=tryout'); return }
      if (active) setNama(data.nama as string)
    }
    void init()
    return () => { active = false }
  }, [paketId, router])

  if (!nama) return <PageLoading>Memuat peringkat…</PageLoading>

  return (
    <>
      <WorkspaceHeader title="Peringkat" />
      <main className="atlas-container atlas-work-content">
        <div className="mx-auto flex max-w-2xl flex-col items-start">
          <Link href="/dashboard?tab=tryout" className="atlas-button mb-4 w-fit"><ArrowLeft size={16} aria-hidden="true" /> Tryout</Link>
          <span className="dash-eyebrow block">Peringkat peserta OSNGEO</span>
          <h1 className="atlas-title mb-4">{nama}</h1>
          <div className="atlas-card w-full p-4 sm:p-6">
            <Leaderboard paketId={paketId} limit={50} />
          </div>
          <Link href={`/tryout/${paketId}`} className="atlas-button atlas-button--primary mt-4">Kerjakan paket ini</Link>
        </div>
      </main>
    </>
  )
}
