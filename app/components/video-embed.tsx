'use client'

import { useState, type ImgHTMLAttributes } from 'react'
import { Video } from 'lucide-react'
import { StudyPlayer } from './study-player'
import { driveEmbedUrl, videoThumbnail, type VideoSource } from '../lib/video-source'

/** Plays a YouTube video in our study player, or a Google Drive file in Drive's own player. */
export function VideoEmbed({ source, title, thumbnail, autoPlay = true, onStart }: {
  source: VideoSource; title: string; thumbnail?: string | null; autoPlay?: boolean; onStart?: () => void
}) {
  if (source.kind === 'youtube') {
    return <StudyPlayer videoId={source.id} title={title} thumbnail={thumbnail || videoThumbnail(source)} autoPlay={autoPlay} onStart={onStart} />
  }
  return (
    <div className="drive-player">
      <iframe src={driveEmbedUrl(source.id)} title={'Video Google Drive · ' + title}
        referrerPolicy="strict-origin-when-cross-origin" allow="autoplay; encrypted-media; fullscreen" allowFullScreen />
    </div>
  )
}

/**
 * Video thumbnail. Drive thumbnails only load while the file is shared publicly,
 * so a failed image falls back to a neutral placeholder instead of a broken icon.
 */
export function VideoThumb({ source, src, size = 'hq', ...img }: {
  source: VideoSource; src?: string | null; size?: 'md' | 'hq'
} & Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'>) {
  const url = src || videoThumbnail(source, size)
  const [failed, setFailed] = useState<string | null>(null)
  if (failed === url) {
    return <span className={'video-thumb-fallback ' + (img.className ?? '')} role={img.alt ? 'img' : undefined} aria-label={img.alt || undefined}>
      <Video size={28} aria-hidden="true" />
    </span>
  }
  // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
  return <img {...img} src={url} onError={() => setFailed(url)} />
}
