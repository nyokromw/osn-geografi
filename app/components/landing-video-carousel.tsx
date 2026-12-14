'use client'

import { useState } from 'react'
import { ChevronLeft, ChevronRight, ExternalLink, Play } from 'lucide-react'
import { parseVideoSource, videoProviderName, videoWatchUrl } from '../lib/video-source'
import { VideoEmbed, VideoThumb } from './video-embed'
import type { LandingVideo } from '../lib/landing-videos'


export function LandingVideoCarousel({ videos }: { videos: LandingVideo[] }) {
  const items = videos.flatMap(video => {
    const source = parseVideoSource(video.youtube_id)
    return source ? [{ ...video, source }] : []
  })
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const video = items[index] ?? items[0]
  if (!video) return null

  function select(position: number) {
    const next = (position + items.length) % items.length
    if (next === index) return
    setPlaying(false)
    setIndex(next)
  }

  return (
    <section className="landing-videos" aria-label="Contoh video pembelajaran" aria-roledescription="karusel">
      <figure className="landing-video-frame">
        <div className="landing-video-cover">
          {playing ? (
            <div className="absolute inset-0"><VideoEmbed key={video.posisi} source={video.source} title={video.judul} thumbnail={video.thumbnail_url} /></div>
          ) : (
            <button type="button" className="landing-video-play" aria-label={'Putar ' + video.judul} onClick={() => setPlaying(true)}>
              <VideoThumb source={video.source} src={video.thumbnail_url} alt="" fetchPriority={index === 0 ? 'high' : 'auto'} />
              {!video.thumbnail_url && <span className="landing-video-badge">Contoh video</span>}
              <span className="landing-video-play-icon"><Play size={26} fill="currentColor" aria-hidden="true" /></span>
            </button>
          )}
          {items.length > 1 && !playing && <>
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
