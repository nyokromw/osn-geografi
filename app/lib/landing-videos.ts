import { videoThumbnail, type VideoSource } from './video-source'

export const landingVideoSlots = [1, 2, 3] as const

export type LandingVideo = {
  posisi: (typeof landingVideoSlots)[number]
  judul: string
  /** YouTube ID or `drive:<file ID>`; see video-source.ts. */
  youtube_id: string
  thumbnail_url?: string | null
}

export function landingThumbnail(video: Pick<LandingVideo, 'thumbnail_url'>, source: VideoSource, size: 'md' | 'hq' = 'hq') {
  return video.thumbnail_url || videoThumbnail(source, size)
}

export const thumbnailPattern = /^(\/[A-Za-z0-9._/-]+|https:\/\/\S+)$/
