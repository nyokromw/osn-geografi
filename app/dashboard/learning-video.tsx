'use client'

import { useId, useRef, useState } from 'react'
import { ChevronDown, Clock3, ExternalLink, Lock, Play, Sparkles, X } from 'lucide-react'
import { accessLabels, accessRank, requiredAccess, type AccessLevel } from '../lib/membership'
import { parseVideoSource, videoProviderName, videoWatchUrl, type VideoSource } from '../lib/video-source'
import { VideoEmbed, VideoThumb } from '../components/video-embed'

export type LearningVideo = {
  id: number
  judul: string
  youtube_id: string | null
  kode?: string | null
  deskripsi?: string | null
  urutan?: number | null
  topik_id?: number | null
  akses?: string | null
  is_premium?: boolean | null
  aktif?: boolean | null
  topik_materi?: { nama: string } | null
  tahap?: string | null
  level?: string | null
  prasyarat?: string | null
  /** Tier that unlocks this video (from katalog_video). */
  akses_video?: AccessLevel | null
  /** Published, but the account's plan does not include it yet; the link is withheld. */
  terkunci?: boolean | null
}

type Topic = { id: number; nama: string; urutan?: number | null }

/** A video row is "coming soon" while it has no valid YouTube or Google Drive link yet. */
export const isComingSoon = (video: LearningVideo) => !video.terkunci && !parseVideoSource(video.youtube_id)

const isConcept = (video: LearningVideo) => /-V00$/.test(video.kode ?? '') || /^konsep dasar/i.test(video.judul)
const seqNo = (video: LearningVideo) => { const m = /^B\d{2}-(\d{2})$/.exec(video.kode ?? ''); return m ? Number(m[1]) : null }
const codeNo = (kode: string) => { const m = /^B\d{2}-(\d{2})$/.exec(kode); return m ? Number(m[1]) : null }
const cleanTitle = (judul: string) => judul.replace(/^konsep dasar:\s*/i, '')

function VideoPlayer({ video, source, dialog, titleId, playing, onClose }: {
  video: LearningVideo; source: VideoSource; dialog: React.RefObject<HTMLDialogElement | null>; titleId: string; playing: boolean; onClose: () => void
}) {
  return (
    <dialog ref={dialog} aria-labelledby={titleId} onClose={onClose}
      className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%_-_1.5rem)] max-w-4xl overflow-y-auto rounded-2xl border-0 bg-forest-800 p-0 text-[#fff7e7] shadow-2xl backdrop:bg-[#0f1f18]/75">
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <h2 id={titleId} className="text-base font-bold">{video.kode ? video.kode + ' · ' : ''}{video.judul}</h2>
        <form method="dialog">
          <button type="submit" className="atlas-button" aria-label="Tutup pemutar video"><X size={18} aria-hidden="true" /></button>
        </form>
      </div>
      <div className="bg-black">
        {playing && <VideoEmbed source={source} title={video.judul} />}
      </div>
      {video.deskripsi && <p className="px-4 pt-3 text-sm text-[#fff7e7]/80">{video.deskripsi}</p>}
      <div className="flex justify-end px-4 py-3">
        <a href={videoWatchUrl(source)} target="_blank" rel="noreferrer"
          className="inline-flex items-center gap-1.5 text-sm font-semibold hover:underline">
          Buka di {videoProviderName(source)} <ExternalLink size={14} aria-hidden="true" />
        </a>
      </div>
    </dialog>
  )
}

function usePlayer() {
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const [playing, setPlaying] = useState(false)
  const open = () => {
    if (!dialog.current || dialog.current.open) return
    dialog.current.showModal()
    setPlaying(true)
  }
  return { dialog, titleId, playing, open, close: () => setPlaying(false) }
}

/** Compact "play" button that opens the same player dialog, for linking a video from elsewhere. */
export function VideoChip({ video }: { video: LearningVideo }) {
  const player = usePlayer()
  const source = parseVideoSource(video.youtube_id)
  if (!source) return null
  return (
    <>
      <button type="button" className="video-chip" aria-haspopup="dialog" onClick={player.open}>
        <Play size={13} fill="currentColor" aria-hidden="true" /> {cleanTitle(video.judul)}
      </button>
      <VideoPlayer video={video} source={source} dialog={player.dialog} titleId={player.titleId} playing={player.playing} onClose={player.close} />
    </>
  )
}

export function LearningVideoCard({ video, lookup, onUpgrade }: { video: LearningVideo; lookup?: Map<string, LearningVideo>; onUpgrade?: () => void }) {
  const player = usePlayer()
  const source = parseVideoSource(video.youtube_id)
  const access = video.akses_video ?? requiredAccess(video, true)
  const concept = isConcept(video)
  const no = seqNo(video)
  const prereq = (video.prasyarat ?? '').split(',').map(s => s.trim()).filter(Boolean)
  const meta = (
    <>
      <div className="video-meta-row">
        {no !== null && <span className="video-no">#{no}</span>}
        {concept && <span className="video-kind" data-kind="concept">Konsep Dasar</span>}
        {video.level && <span className="video-level">{video.level}</span>}
      </div>
      <h3>{cleanTitle(video.judul)}</h3>
      {video.deskripsi && <p className="video-desc">{video.deskripsi}</p>}
      {prereq.length > 0 && (
        <p className="video-prereq">Tonton dulu: {prereq.map((k, i) => { const v = lookup?.get(k); const n = codeNo(k); return <span key={k}>{i ? ', ' : ''}{n !== null ? '#' + n : k}{v ? ' ' + cleanTitle(v.judul) : ''}</span> })}</p>
      )}
    </>
  )

  if (video.terkunci) {
    return (
      <article className="learn-card video-locked" aria-label={video.judul + ' — terkunci'}>
        <div className="video-thumb video-soon-thumb" aria-hidden="true">
          <span className="video-soon-code">{no !== null ? '#' + no : video.kode ?? 'Video'}</span>
          <span className="video-soon-badge"><Lock size={14} /> Terkunci</span>
        </div>
        <div className="learn-card-body">
          {meta}
          <div className="learn-card-foot">
            <span className="access-badge" data-access={access}>{accessLabels[access]}</span>
            {onUpgrade
              ? <button type="button" onClick={onUpgrade} className="atlas-link inline-flex items-center gap-1 text-sm"><Lock size={14} aria-hidden="true" /> Buka dengan {accessLabels[access]}</button>
              : <span className="video-soon-note">Buka dengan {accessLabels[access]}</span>}
          </div>
        </div>
      </article>
    )
  }

  if (!source) {
    return (
      <article className="learn-card video-soon" aria-label={video.judul + ' — segera tayang'}>
        <div className="video-thumb video-soon-thumb" aria-hidden="true">
          <span className="video-soon-code">{no !== null ? '#' + no : video.kode ?? 'Video'}</span>
          <span className="video-soon-badge"><Clock3 size={14} /> Segera tayang</span>
        </div>
        <div className="learn-card-body">
          {meta}
          <div className="learn-card-foot">
            <span className="video-soon-note">Sedang diproduksi</span>
          </div>
        </div>
      </article>
    )
  }

  return (
    <article className="learn-card">
      <button type="button" className="video-thumb" aria-label={'Putar ' + video.judul} aria-haspopup="dialog" onClick={player.open}>
        <VideoThumb source={source} alt="" loading="lazy" />
        <span className="video-thumb-play"><Play size={22} fill="currentColor" aria-hidden="true" /></span>
        {video.kode
          ? <span className="video-thumb-topic">{video.kode}</span>
          : video.topik_materi?.nama && <span className="video-thumb-topic">{video.topik_materi.nama}</span>}
      </button>
      <div className="learn-card-body">
        {meta}
        <div className="learn-card-foot">
          <span className="access-badge" data-access={access}>{accessLabels[access]}</span>
          <button type="button" aria-haspopup="dialog" onClick={player.open} className="atlas-link inline-flex items-center gap-1 text-sm">
            <Play size={14} aria-hidden="true" /> Tonton
          </button>
        </div>
      </div>
      <VideoPlayer video={video} source={source} dialog={player.dialog} titleId={player.titleId} playing={player.playing} onClose={player.close} />
    </article>
  )
}

function Spotlight({ video }: { video: LearningVideo }) {
  const player = usePlayer()
  const source = parseVideoSource(video.youtube_id)
  if (!source) return null
  return (
    <section className="video-spotlight" aria-label="Video terbaru">
      <button type="button" className="video-spotlight-thumb" onClick={player.open} aria-haspopup="dialog" aria-label={'Putar ' + video.judul}>
        <VideoThumb source={source} alt="" />
        <span className="video-thumb-play"><Play size={26} fill="currentColor" aria-hidden="true" /></span>
      </button>
      <div className="video-spotlight-body">
        <span className="video-spotlight-eyebrow"><Sparkles size={14} aria-hidden="true" /> Baru tayang{video.kode ? ' · ' + video.kode : ''}</span>
        <h3>{video.judul}</h3>
        {video.deskripsi && <p>{video.deskripsi}</p>}
        <button type="button" onClick={player.open} aria-haspopup="dialog" className="atlas-button atlas-button--primary video-spotlight-cta">
          <Play size={16} fill="currentColor" aria-hidden="true" /> Tonton sekarang
        </button>
      </div>
      <VideoPlayer video={video} source={source} dialog={player.dialog} titleId={player.titleId} playing={player.playing} onClose={player.close} />
    </section>
  )
}

function groupByStage(items: LearningVideo[]): [string, LearningVideo[]][] {
  const out: [string, LearningVideo[]][] = []
  for (const v of items) {
    const st = v.tahap ?? ''
    if (out.length && out[out.length - 1][0] === st) out[out.length - 1][1].push(v)
    else out.push([st, [v]])
  }
  return out
}

/** Student video library: grouped per chapter, live videos first-class, the rest shown as "segera tayang". */
export function VideoLibrary({ videos, topics, initialBab, onUpgrade }: { videos: LearningVideo[]; topics: Topic[]; initialBab?: number; onUpgrade?: () => void }) {
  const [bab, setBab] = useState<number | 'semua'>(() => initialBab && videos.some(v => v.topik_id === initialBab) ? initialBab : 'semua')
  const [liveOnly, setLiveOnly] = useState(false)

  const order = new Map(topics.map((t, i) => [t.id, t.urutan ?? i + 1]))
  const groups = new Map<number, LearningVideo[]>()
  for (const v of videos) {
    const key = v.topik_id ?? 0
    groups.set(key, [...(groups.get(key) ?? []), v])
  }
  const chapterIds = [...groups.keys()].sort((a, b) => (order.get(a) ?? 999) - (order.get(b) ?? 999))
  const topicName = (id: number) => topics.find(t => t.id === id)?.nama ?? groups.get(id)?.[0]?.topik_materi?.nama ?? 'Lainnya'
  const live = videos.filter(v => !isComingSoon(v))
  const newest = live.filter(v => !v.terkunci).sort((a, b) => b.id - a.id)[0]
  const locked = live.filter(v => v.terkunci)
  const lockedTier = locked.reduce<AccessLevel | null>((low, v) => {
    const tier = v.akses_video ?? 'platinum'
    return !low || accessRank[tier] < accessRank[low] ? tier : low
  }, null)
  const shownIds = bab === 'semua' ? chapterIds : chapterIds.filter(id => id === bab)
  const lookup = new Map(videos.filter(v => v.kode).map(v => [v.kode as string, v]))

  return (
    <div className="video-library">
      <div className="video-series">
        <div>
          <span className="dash-eyebrow">Seri Video Konsep OSN Geografi</span>
          <p className="video-series-stat"><strong>{live.length}</strong> dari {videos.length} video sudah tayang</p>
        </div>
        <div className="video-series-bar" role="img" aria-label={`${live.length} dari ${videos.length} video sudah tayang`}>
          <span style={{ width: `${videos.length ? Math.max(2, (live.length / videos.length) * 100) : 0}%` }} />
        </div>
      </div>

      {locked.length > 0 && (
        <div className="video-locked-note">
          <Lock size={16} aria-hidden="true" />
          <p><strong>{live.length - locked.length} dari {live.length} video tayang</strong> bisa kamu tonton. {locked.length} video lainnya terbuka mulai paket {accessLabels[lockedTier ?? 'platinum']}.</p>
          {onUpgrade && <button type="button" className="atlas-button atlas-button--primary" onClick={onUpgrade}>Lihat paket</button>}
        </div>
      )}

      {newest && bab === 'semua' && <Spotlight video={newest} />}

      <div className="video-toolbar">
        <div role="group" aria-label="Filter bab" className="learn-filter">
          <button type="button" aria-pressed={bab === 'semua'} onClick={() => setBab('semua')}>Semua bab</button>
          {chapterIds.map(id => (
            <button key={id} type="button" aria-pressed={bab === id} onClick={() => setBab(id)} title={topicName(id)}>
              {order.has(id) ? 'Bab ' + order.get(id) : topicName(id)}
            </button>
          ))}
        </div>
        <label className="video-bab-select">
          <span className="sr-only">Pilih bab</span>
          <select value={String(bab)} onChange={e => setBab(e.target.value === 'semua' ? 'semua' : Number(e.target.value))}>
            <option value="semua">Semua bab</option>
            {chapterIds.map(id => (
              <option key={id} value={id}>{order.has(id) ? `Bab ${order.get(id)} · ` : ''}{topicName(id)}</option>
            ))}
          </select>
        </label>
        <label className="video-live-toggle">
          <input type="checkbox" checked={liveOnly} onChange={e => setLiveOnly(e.target.checked)} /> Sudah tayang saja
        </label>
      </div>

      {shownIds.map(id => {
        const all = (groups.get(id) ?? []).slice().sort((a, b) => (a.urutan ?? 0) - (b.urutan ?? 0))
        const items = liveOnly ? all.filter(v => !isComingSoon(v)) : all
        const done = all.filter(v => !isComingSoon(v)).length
        const soon = liveOnly ? [] : all.filter(isComingSoon)
        if (!items.length) return null
        return (
          <section key={id} className="video-chapter" aria-labelledby={'bab-' + id}>
            <header className="video-chapter-head">
              <div>
                {order.has(id) && <span className="video-chapter-num">Bab {order.get(id)}</span>}
                <h3 id={'bab-' + id}>{topicName(id)}</h3>
              </div>
              <span className="video-chapter-progress" data-done={done === all.length}>
                {done}/{all.length} tayang
              </span>
            </header>
            {groupByStage(items.filter(v => !isComingSoon(v))).map(([stage, vids]) => (
              <div key={stage || 'semua'} className="video-stage">
                {stage && <h4 className="video-stage-head">{stage}</h4>}
                <div className="learn-grid video-grid">
                  {vids.map(v => <LearningVideoCard key={v.id} video={v} lookup={lookup} onUpgrade={onUpgrade} />)}
                </div>
              </div>
            ))}
            {soon.length > 0 && (
              <details className="video-soon-list" open={done === 0 && bab !== 'semua'}>
                <summary>
                  <Clock3 size={15} aria-hidden="true" />
                  <span><strong>{soon.length} video segera tayang</strong> di bab ini</span>
                  <ChevronDown size={16} className="video-soon-chevron" aria-hidden="true" />
                </summary>
                <ol>
                  {soon.map(v => {
                    const n = seqNo(v)
                    return (
                      <li key={v.id}>
                        <span className="video-soon-no">{n !== null ? '#' + n : v.kode ?? '•'}</span>
                        <span>{cleanTitle(v.judul)}{isConcept(v) && <em> · Konsep dasar</em>}</span>
                      </li>
                    )
                  })}
                </ol>
              </details>
            )}
          </section>
        )
      })}
      {shownIds.every(id => !(groups.get(id) ?? []).some(v => !liveOnly || !isComingSoon(v))) && (
        <div className="learn-empty">{liveOnly ? 'Belum ada video yang tayang di bab ini.' : 'Belum ada video tersedia.'}</div>
      )}
    </div>
  )
}

