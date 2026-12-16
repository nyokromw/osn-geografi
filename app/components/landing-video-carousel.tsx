'use client'

import { useEffect, useRef, useState } from 'react'
import { preconnect } from 'react-dom'
import { ChevronLeft, ChevronRight, ExternalLink, Play } from 'lucide-react'
import { parseVideoSource, videoProviderName, videoWatchUrl } from '../lib/video-source'
import { loadYouTubeApi } from '../lib/youtube-api'
import { VideoEmbed, VideoThumb } from './video-embed'
import type { LandingVideo } from '../lib/landing-videos'

/**
 * Sample videos on the landing page. The YouTube player is prepared while the section
 * scrolls into view, so pressing play starts the video right away instead of after
 * loading the YouTube script and player (which took several seconds).
 */
export function LandingVideoCarousel({ videos }: { videos: LandingVideo[] }) {
  const items = videos.flatMap(video => {
    const source = parseVideoSource(video.youtube_id)
    return source ? [{ ...video, source }] : []
  })
  const root = useRef<HTMLElement>(null)
  const [index, setIndex] = useState(0)
  const [warm, setWarm] = useState(false)
  const [clicked, setClicked] = useState(false)
  const [started, setStarted] = useState(false)
  const video = items[index] ?? items[0]

  useEffect(() => {
    const el = root.current
    if (!el || warm) return
    if (!('IntersectionObserver' in window)) { queueMicrotask(() => setWarm(true)); return }
    const io = new IntersectionObserver(entries => {
      if (entries.some(e => e.isIntersecting)) setWarm(true)
    }, { rootMargin: '700px 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [warm])

  useEffect(() => {
    if (!warm) return
    for (const host of ['https://www.youtube-nocookie.com', 'https://www.youtube.com', 'https://i.ytimg.com', 'https://www.google.com']) {
      preconnect(host, { crossOrigin: 'anonymous' })
    }
    loadYouTubeApi().catch(() => { /* the player shows its own fallback */ })
  }, [warm])

  if (!video) return null

  function select(position: number) {
    const next = (position + items.length) % items.length
    if (next === index) return
    setStarted(false)
    setClicked(false)
    setIndex(next)
  }

  // YouTube: mount the (paused) player early. Google Drive: only on click, its player has no cover.
  const mountPlayer = video.source.kind === 'youtube' ? warm || clicked : clicked

  return (
    <section ref={root} className="landing-videos" aria-label="Contoh video pembelajaran" aria-roledescription="karusel"
      onPointerEnter={() => setWarm(true)} onTouchStart={() => setWarm(true)} onFocus={() => setWarm(true)}>
      <figure className="landing-video-frame">
        <div className="landing-video-cover">
          {mountPlayer ? (
            <div className="absolute inset-0">
              <VideoEmbed key={video.posisi} source={video.source} title={video.judul} thumbnail={video.thumbnail_url}
                autoPlay={clicked} onStart={() => setStarted(true)} />
            </div>
          ) : (
            <button type="button" className="landing-video-play" aria-label={'Putar ' + video.judul} onClick={() => { setWarm(true); setClicked(true) }}>
              <VideoThumb source={video.source} src={video.thumbnail_url} alt="" fetchPriority={index === 0 ? 'high' : 'auto'} />
              {!video.thumbnail_url && <span className="landing-video-badge">Contoh video</span>}
              <span className="landing-video-play-icon"><Play size={26} fill="currentColor" aria-hidden="true" /></span>
            </button>
          )}
          {items.length > 1 && !started && <>
            <button type="button" className="landing-video-arrow" data-side="prev" onClick={() => select(index - 1)} aria-label="Video sebelumnya">
              <ChevronLeft size={20} aria-hidden="true" />
            </button>
            <button type="button" className="landing-video-arrow" data-side="next" onClick={() => select(index + 1)} aria-label="Video berikutnya">
              <ChevronRight size={20} aria-hidden="true" />
            </button>
          </>}
        </div>
        <figcaption className="landing-video-caption">
          <div className="min-w-0">
            {items.length > 1 && <output aria-live="polite">Video {index + 1} dari {items.length}</output>}
            <strong>{video.judul}</strong>
          </div>
          <a href={videoWatchUrl(video.source)} target="_blank" rel="noreferrer">
            {videoProviderName(video.source)} <ExternalLink size={13} aria-hidden="true" />
          </a>
        </figcaption>
      </figure>
      {items.length > 1 && <div className="landing-video-tabs" role="group" aria-label="Pilih video pembelajaran">
        {items.map((item, position) => (
          <button key={item.posisi} type="button" aria-pressed={index === position} onClick={() => select(position)}>
            <VideoThumb source={item.source} src={item.thumbnail_url} size="md" alt="" loading="lazy" />
            <span>{item.judul}</span>
          </button>
        ))}
      </div>}
    </section>
  )
}
