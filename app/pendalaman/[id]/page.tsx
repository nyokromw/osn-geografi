'use client'
import { useEffect, useState, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { supabase } from '../../lib/supabase'
import { getUserStatus } from '../../lib/checkAkses'
import { bisaAkses, requiredAccess } from '../../lib/membership'
import { Notice, PageLoading } from '../../components/atlas'
import { ExamResults, ExamScreen, type ExamScore, type Question } from '../../components/exam'
import { UpgradeOffer } from '../../components/upgrade-offer'
import type { AccessLevel } from '../../lib/membership'

export default function PendalamanPage() {
  const params = useParams()
  const router = useRouter()
  const paketId = Number(params.id)

  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)
  const [paket, setPaket] = useState<any>(null)
  const [soalList, setSoalList] = useState<Question[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
const [jawaban, setJawaban] = useState<Record<number, string>>(() => {
  if (typeof window !== 'undefined') {
    const saved = localStorage.getItem(`pendalaman-${paketId}`)
    return saved ? JSON.parse(saved) : {}
  }
  return {}
})
  // Practice mode: checked questions are locked and show their explanation immediately.
  const [checked, setChecked] = useState<Record<number, boolean>>(() => {
    if (typeof window === 'undefined') return {}
    try { return JSON.parse(localStorage.getItem(`pendalaman-cek-${paketId}`) ?? '{}') } catch { return {} }
  })
  const [conceptHref, setConceptHref] = useState<string>()
  const [submitted, setSubmitted] = useState(false)
  const [hasil, setHasil] = useState<ExamScore | null>(null)
  useEffect(() => {
  if (Object.keys(jawaban).length > 0) {
    localStorage.setItem(`pendalaman-${paketId}`, JSON.stringify(jawaban))
  }
}, [jawaban, paketId])
  const [userId, setUserId] = useState<string | null>(null)
  const [access, setAccess] = useState<AccessLevel>('gratis')

  useEffect(() => {
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/login'); return }
      setUserId(user.id)

      const [{ data: p }, statusUser] = await Promise.all([
        supabase.from('paket_pendalaman').select('*, topik_materi(nama)').eq('id', paketId).single(),
        getUserStatus(user.id),
      ])
      if (!p || p.status !== 'aktif') { router.push('/dashboard'); return }

      // Cek akses
      if (!bisaAkses(statusUser, requiredAccess(p))) {
        router.push('/dashboard?akses=ditolak')
        return
      }

      setAccess(statusUser)
      setPaket(p)
      
      const { data: soal, error: soalError } = await supabase
        .from('soal_pendalaman')
        .select('*')
        .eq('paket_id', paketId)
        .order('id')
      if (soalError) throw soalError
      setSoalList(soal || [])
      setLoading(false)
      if (p.topik_id) {
        void supabase.from('video_pembelajaran').select('id', { count: 'exact', head: true })
          .eq('topik_id', p.topik_id).not('youtube_id', 'is', null).neq('youtube_id', '')
          .then(({ count }) => { if (count) setConceptHref(`/dashboard?tab=video&bab=${p.topik_id}`) })
      }
    }
    void init().catch(() => { setLoadError(true); setLoading(false) })
  }, [paketId])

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
    await supabase.from('hasil_pendalaman').insert({
      user_id: userId,
      paket_id: paketId,
      total_soal: soalList.length,
      poin_benar: benar,
      poin_salah: salah,
      poin_kosong: kosong,
      total_poin: totalPoin,
    })
    setHasil({ benar, salah, kosong, totalPoin })
    localStorage.removeItem(`pendalaman-${paketId}`)
    localStorage.removeItem(`pendalaman-cek-${paketId}`)
    setSubmitted(true)
  }, [userId, paket, soalList, jawaban, paketId])

  if (loading) return <PageLoading>Memuat soal…</PageLoading>
  if (loadError) return <main className="atlas-container atlas-work-content">
    <Notice error>Soal gagal dimuat. Periksa koneksi, lalu coba lagi.</Notice>
    <button type="button" className="atlas-button mt-4" onClick={() => window.location.reload()}>Coba lagi</button>
  </main>

  const title = paket?.nama || 'Latihan'
  const back = paket?.topik_id ? `/dashboard?tab=pendalaman&bab=${paket.topik_id}` : '/dashboard?tab=pendalaman'
  if (submitted && hasil) return (
    <ExamResults mode="Latihan" title={title} score={hasil} questions={soalList} answers={jawaban}
      offer={<UpgradeOffer access={access} mode="Latihan" />} backHref={back} backLabel="Kembali ke daftar latihan" />
  )

  return (
    <ExamScreen mode="Latihan" title={title} backHref={back} topic={paket?.topik_materi?.nama} questions={soalList} answers={jawaban}
      index={currentIndex} onNavigate={setCurrentIndex} onFinish={handleSubmit}
      checked={checked} conceptHref={conceptHref}
      onCheck={id => setChecked(previous => {
        const next = { ...previous, [id]: true }
        try { localStorage.setItem(`pendalaman-cek-${paketId}`, JSON.stringify(next)) } catch { /* storage unavailable */ }
        return next
      })}
      onAnswer={(id, answer) => { if (!checked[id]) setJawaban(previous => ({ ...previous, [id]: answer })) }} />
  )
}
