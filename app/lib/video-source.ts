import { getYouTubeVideoId } from './youtube'

/**
 * A playable video. Both kinds are stored in the same `youtube_id` column, so the RLS rules
 * (a row with no link is "segera tayang") keep working unchanged:
 *   - YouTube: the 11-character video ID, e.g. `UAPce7ywdeI`
 *   - Google Drive: `drive:` + the file ID, e.g. `drive:1AbC…`
 */
export type VideoSource = { kind: 'youtube'; id: string } | { kind: 'drive'; id: string }

const driveHosts = new Set(['drive.google.com', 'docs.google.com'])
const driveId = /^[A-Za-z0-9_-]{25,80}$/
const drivePrefix = 'drive:'

function getDriveFileId(text: string): string | null {
  if (text.startsWith(drivePrefix)) {
    const id = text.slice(drivePrefix.length)
    return driveId.test(id) ? id : null
  }
  let url: URL
  try {
    url = new URL(text)
  } catch {
    // A bare Drive file ID (YouTube IDs are always 11 characters, so the two never collide).
    return driveId.test(text) ? text : null
  }
  if (url.protocol !== 'https:' || !driveHosts.has(url.hostname) || url.username || url.password || url.port) return null
  const id = url.pathname.match(/\/file\/(?:u\/\d+\/)?d\/([^/]+)/)?.[1]
    ?? (/^\/(?:open|uc)$/.test(url.pathname) ? url.searchParams.get('id') : null)
  return id && driveId.test(id) ? id : null
}

/** Accepts a stored value or anything an admin might paste (YouTube/Drive link or bare ID). */
export function parseVideoSource(value: unknown): VideoSource | null {
  if (typeof value !== 'string') return null
  const text = value.trim()
  if (!text) return null
  const youtube = getYouTubeVideoId(text)
  if (youtube) return { kind: 'youtube', id: youtube }
  const drive = getDriveFileId(text)
  return drive ? { kind: 'drive', id: drive } : null
}

/** The value to save in the `youtube_id` column. */
export const storedVideoSource = (source: VideoSource) =>
  source.kind === 'drive' ? drivePrefix + source.id : source.id

export const hasVideo = (value: unknown) => parseVideoSource(value) !== null

export function videoThumbnail(source: VideoSource, size: 'md' | 'hq' = 'hq') {
  return source.kind === 'youtube'
    ? 'https://img.youtube.com/vi/' + source.id + '/' + (size === 'md' ? 'mqdefault' : 'hqdefault') + '.jpg'
    // Works only while the file is shared as "Anyone with the link"; callers fall back on error.
    : 'https://drive.google.com/thumbnail?id=' + encodeURIComponent(source.id) + '&sz=w' + (size === 'md' ? 640 : 1280)
}

export function videoWatchUrl(source: VideoSource) {
  return source.kind === 'youtube'
    ? 'https://www.youtube.com/watch?v=' + source.id
    : 'https://drive.google.com/file/d/' + encodeURIComponent(source.id) + '/view'
}

export const driveEmbedUrl = (id: string) => 'https://drive.google.com/file/d/' + encodeURIComponent(id) + '/preview'

export const videoProviderName = (source: VideoSource) => source.kind === 'youtube' ? 'YouTube' : 'Google Drive'
