'use client'

import Link from 'next/link'
import { useEffect, useState, type ReactNode } from 'react'
import { ArrowRight, BookOpen, Flame, Layers3, ListChecks, Lock } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { accessLabels, type AccessLevel } from '../lib/membership'
import { hasVideo } from '../lib/video-source'
import { VideoChip, type LearningVideo } from './learning-video'

type Materi = {
  id: number; urutan: number; nama: string; frekuensi: 'sangat_sering' | 'sering' | 'kadang' | 'pendukung'
  bentuk: string | null; subbab: string | null; halaman_modul: number | null
  total: number; terbuka: number; akses_berikut: AccessLevel | null
  /** Extra questions each higher plan opens (cumulative), e.g. { premium: 3, platinum: 6 }. */
  tambahan: Partial<Record<AccessLevel, number>> | null
}

const frekuensiLabel: Record<Materi['frekuensi'], string> = {
  sangat_sering: 'Sangat sering muncul', sering: 'Sering muncul', kadang: 'Kadang muncul', pendukung: 'Materi pendukung',
}

/**
 * Inside one chapter: practice by materi (ordered by how often it appears in OSN papers) or by package.
 * Chapters without materi data show the package view only.
 */
export function MateriSection({ topikId, onUpgrade, paketView }: {
  topikId: number; onUpgrade: (access: AccessLevel) => void; paketView: ReactNode
}) {
  const [materi, setMateri] = useState<Materi[] | null>(null)
  const [modulId, setModulId] = useState<number | null>(null)
  const [videos, setVideos] = useState<Map<number, LearningVideo[]>>(new Map())
  // Remember the chosen view, so coming back from a practice keeps "Per paket" open.
  const [view, setViewState] = useState<'materi' | 'paket'>(() => {
    try { return sessionStorage.getItem('pendalaman-view') === 'paket' ? 'paket' : 'materi' } catch { return 'materi' }
  })
  const setView = (next: 'materi' | 'paket') => {
    setViewState(next)
    try { sessionStorage.setItem('pendalaman-view', next) } catch { /* storage unavailable */ }
  }

  useEffect(() => {
    let active = true
    void Promise.all([
      supabase.rpc('ringkasan_materi', { p_topik: topikId }),
      // Only Platinum can read the module (RLS); for others this stays null and no module link is shown.
      supabase.from('modul_materi').select('id').eq('topik_id', topikId).eq('aktif', true).eq('akses', 'platinum').limit(1),
      supabase.from('materi_pendalaman').select('id, video_ids').eq('topik_id', topikId),
    ]).then(async ([rows, modul, links]) => {
      if (!active) return
      setMateri((rows.data ?? []) as Materi[])
      setModulId((modul.data?.[0]?.id as number | undefined) ?? null)
      const linked = (links.data ?? []) as { id: number; video_ids: number[] }[]
      const ids = [...new Set(linked.flatMap(l => l.video_ids))]
      if (!ids.length) return
      // RLS returns only videos the account may watch; unpublished ones (no video link) are skipped.
      const { data } = await supabase.from('video_pembelajaran').select('id, judul, kode, youtube_id, deskripsi').in('id', ids)
      if (!active) return
      const byId = new Map(((data ?? []) as LearningVideo[]).filter(v => hasVideo(v.youtube_id)).map(v => [v.id, v]))
      setVideos(new Map(linked.map(l => [l.id, l.video_ids.flatMap(id => byId.get(id) ?? [])])))
    })
    return () => { active = false }
  }, [topikId])

  if (materi === null) return <p className="text-sm text-gray-500">Memuat…</p>
  if (!materi.length) return <>{paketView}</>

  return (
    <div>
      <div className="materi-switch" role="tablist" aria-label="Tampilan latihan">
        <button type="button" role="tab" aria-selected={view === 'materi'} onClick={() => setView('materi')}>
          <ListChecks size={15} aria-hidden="true" /> Per materi
        </button>
        <button type="button" role="tab" aria-selected={view === 'paket'} onClick={() => setView('paket')}>
          <Layers3 size={15} aria-hidden="true" /> Per paket
        </button>
      </div>

      {view === 'paket' ? paketView : <>
        <p className="materi-intro">
          Diurutkan dari materi yang paling sering muncul di soal OSN-K dan OSN-P 2024–2025 serta OSN Nasional 2026.
          Mulailah dari yang teratas.
        </p>
        <ol className="materi-list">
          {materi.map(m => {
            // "Premium +3 · Platinum +6"; a plan that adds nothing over the one before it is left out.
            const extras = (['pemula', 'premium', 'platinum'] as const)
              .map(level => [level, m.tambahan?.[level] ?? 0] as const)
              .filter(([, n], i, all) => n > 0 && n !== (all[i - 1]?.[1] ?? 0))
            return (
              <li key={m.id} className="materi-card" data-freq={m.frekuensi}>
                <div className="materi-card-head">
                  <span className="materi-freq">{m.frekuensi === 'sangat_sering' && <Flame size={13} aria-hidden="true" />}{frekuensiLabel[m.frekuensi]}</span>
                  {m.subbab && <span className="materi-subbab">Subbab {m.subbab}</span>}
                </div>
                <h3>{m.nama}</h3>
                {m.bentuk && <p className="materi-bentuk">{m.bentuk}</p>}
                <p className="materi-count">
                  {m.terbuka ? `${m.terbuka} soal siap dikerjakan`
                    : m.akses_berikut && m.tambahan?.[m.akses_berikut]
                      ? `${m.tambahan[m.akses_berikut]} soal + pembahasan menunggu di ${accessLabels[m.akses_berikut]}`
                      : 'Belum ada soal di paketmu'}
                  {extras.length > 0 && <span className="materi-extra">
                    Terkunci: {extras.map(([level, n]) => `${accessLabels[level]} +${n}`).join(' · ')} soal
                  </span>}
                </p>
                <div className="materi-actions">
                  {m.terbuka > 0 ? (
                    <Link href={`/pendalaman/materi/${m.id}`} prefetch={false} className="atlas-button atlas-button--primary">
                      Latihan <ArrowRight size={15} aria-hidden="true" />
                    </Link>
                  ) : m.akses_berikut ? (
                    <button type="button" className="atlas-button" onClick={() => onUpgrade(m.akses_berikut!)}>
                      <Lock size={15} aria-hidden="true" /> Buka {m.tambahan?.[m.akses_berikut] ? `${m.tambahan[m.akses_berikut]} soal` : 'materi ini'} dengan {accessLabels[m.akses_berikut]}
                    </button>
                  ) : null}
                  {modulId && m.halaman_modul && (
                    <Link href={`/modul/${modulId}?halaman=${m.halaman_modul}`} prefetch={false} className="atlas-button">
                      <BookOpen size={15} aria-hidden="true" /> Baca di modul
                    </Link>
                  )}
                </div>
                {(videos.get(m.id)?.length ?? 0) > 0 && (
                  <div className="materi-videos">
                    <span>Video konsep</span>
                    {videos.get(m.id)!.map(v => <VideoChip key={v.id} video={v} />)}
                  </div>
                )}
              </li>
            )
          })}
        </ol>
      </>}
    </div>
  )
}
