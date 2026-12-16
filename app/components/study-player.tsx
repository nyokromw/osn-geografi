'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { Maximize, Minimize, Pause, Play, RotateCcw, RotateCw } from 'lucide-react'
import { loadYouTubeApi, YTState, type YTPlayer } from '../lib/youtube-api'

const SPEEDS = [1, 1.25, 1.5, 2, 0.75]
const HIDE_AFTER = 3000

type Phase = 'loading' | 'cover' | 'tap-video' | 'started' | 'ended' | 'failed'

const fmt = (seconds: number) => {
  const s = Math.max(0, Math.floor(seconds || 0))
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60
  return (h ? h + ':' + String(m).padStart(2, '0') : String(m)) + ':' + String(r).padStart(2, '0')
}

type FsDoc = Document & { webkitFullscreenElement?: Element | null; webkitExitFullscreen?: () => Promise<void> | void }
type FsEl = HTMLElement & { webkitRequestFullscreen?: () => Promise<void> | void }
type LockableOrientation = ScreenOrientation & { lock?: (o: string) => Promise<void>; unlock?: () => void }

/**
 * YouTube player for studying: YouTube's own title bar, "more videos" panel and end screen
 * are cropped out of view, with our own controls (speed, ±10 s, fullscreen that turns landscape).
 */
export function StudyPlayer({ videoId, title, thumbnail, autoPlay = true, onStart }: {
  videoId: string; title: string; thumbnail?: string; autoPlay?: boolean
  /** Called once playback first starts (e.g. so a carousel can hide its arrows). */
  onStart?: () => void
}) {
  const wrap = useRef<HTMLDivElement>(null)
  const host = useRef<HTMLDivElement>(null)
  const player = useRef<YTPlayer | null>(null)
  const hideTimer = useRef<number | undefined>(undefined)
  const tapTimer = useRef<number | undefined>(undefined)
  // A tap on the cover before the player is ready: start as soon as it is.
  const wantPlay = useRef(false)
  const startedOnce = useRef(false)
  const onStartRef = useRef(onStart)
  useEffect(() => { onStartRef.current = onStart }, [onStart])
  const [phase, setPhase] = useState<Phase>('loading')
  const [playing, setPlaying] = useState(false)
  const [time, setTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [speed, setSpeed] = useState(1)
  const [full, setFull] = useState(false)
  const [controls, setControls] = useState(true)

  // Create the YouTube player.
  useEffect(() => {
    const box = host.current
    if (!box) return
    let cancelled = false
    let poll: number | undefined
    const target = document.createElement('div')
    box.appendChild(target)
    loadYouTubeApi().then(YT => {
      if (cancelled) return
      player.current = new YT.Player(target, {
        videoId,
        host: 'https://www.youtube-nocookie.com',
        width: '100%', height: '100%',
        playerVars: {
          autoplay: autoPlay ? 1 : 0, controls: 0, rel: 0, playsinline: 1, iv_load_policy: 3,
          disablekb: 1, fs: 0, modestbranding: 1, cc_load_policy: 0, origin: window.location.origin,
        },
        events: {
          onReady: ({ target: p }) => {
            if (cancelled) return
            setDuration(p.getDuration() || 0)
            setPhase(current => current === 'loading' ? 'cover' : current)
            if (autoPlay || wantPlay.current) p.playVideo()
            if (wantPlay.current) {
              // Same iPhone fallback as start(): let the next tap reach YouTube's own button.
              tapTimer.current = window.setTimeout(() => {
                const state = player.current?.getPlayerState()
                if (state !== YTState.playing && state !== YTState.buffering) setPhase(c => c === 'cover' ? 'tap-video' : c)
              }, 1200)
            }
            poll = window.setInterval(() => {
              const pl = player.current
              if (!pl) return
              setTime(pl.getCurrentTime() || 0)
              const d = pl.getDuration()
              if (d) setDuration(d)
            }, 250)
          },
          onStateChange: ({ data }) => {
            if (cancelled) return
            setPlaying(data === YTState.playing || data === YTState.buffering)
            if (data === YTState.playing || data === YTState.buffering) {
              window.clearTimeout(tapTimer.current)
              setPhase('started')
              if (!startedOnce.current) { startedOnce.current = true; onStartRef.current?.() }
            } else if (data === YTState.ended) setPhase('ended')
          },
          onError: () => { if (!cancelled) setPhase('failed') },
        },
      })
      const iframe = box.querySelector('iframe')
      iframe?.setAttribute('title', 'Video YouTube — ' + title)
    }).catch(() => { if (!cancelled) setPhase('failed') })
    return () => {
      cancelled = true
      window.clearInterval(poll)
      window.clearTimeout(tapTimer.current)
      try { player.current?.destroy() } catch { /* already gone */ }
      player.current = null
      box.replaceChildren()
    }
  }, [videoId, autoPlay, title])

  const poke = useCallback(() => {
    setControls(true)
    window.clearTimeout(hideTimer.current)
    hideTimer.current = window.setTimeout(() => setControls(false), HIDE_AFTER)
  }, [])

  // Once playback starts, fade the controls out after a moment (they stay while paused).
  useEffect(() => {
    if (!playing) return
    window.clearTimeout(hideTimer.current)
    hideTimer.current = window.setTimeout(() => setControls(false), HIDE_AFTER)
    return () => window.clearTimeout(hideTimer.current)
  }, [playing])

  const start = () => {
    const p = player.current
    if (!p || phase === 'loading') { wantPlay.current = true; return }
    p.playVideo()
    // Some phones (iPhone) only start a YouTube video from a tap inside the YouTube frame.
    // If nothing starts, let the next tap go straight to YouTube's own play button.
    window.clearTimeout(tapTimer.current)
    tapTimer.current = window.setTimeout(() => {
      const state = player.current?.getPlayerState()
      if (state !== YTState.playing && state !== YTState.buffering) setPhase(c => c === 'cover' ? 'tap-video' : c)
    }, 1200)
  }

  const toggle = () => {
    const p = player.current
    if (!p) return
    if (playing) p.pauseVideo()
    else p.playVideo()
    poke()
  }

  const seekBy = (delta: number) => {
    const p = player.current
    if (!p) return
    const next = Math.min(Math.max(0, p.getCurrentTime() + delta), duration || Infinity)
    p.seekTo(next, true)
    setTime(next)
    poke()
  }

  const seekTo = (value: number) => {
    player.current?.seekTo(value, true)
    setTime(value)
    poke()
  }

  const cycleSpeed = () => {
    const p = player.current
    if (!p) return
    const available = p.getAvailablePlaybackRates?.() ?? SPEEDS
    const options = SPEEDS.filter(s => available.includes(s))
    const next = options[(options.indexOf(speed) + 1) % options.length] ?? 1
    p.setPlaybackRate(next)
    setSpeed(next)
    poke()
  }

  const replay = () => {
    player.current?.seekTo(0, true)
    player.current?.playVideo()
  }

  // Fullscreen: native where possible, then turn the screen to landscape.
  // iPhone has no element fullscreen; there the player fills the page and is drawn
  // rotated while the phone is upright (CSS), so turning the phone sideways fits it.
  const enterFull = async () => {
    const el = wrap.current as FsEl | null
    if (!el) return
    setFull(true)
    try {
      if (el.requestFullscreen) await el.requestFullscreen({ navigationUI: 'hide' })
      else if (el.webkitRequestFullscreen) await el.webkitRequestFullscreen()
    } catch { /* fall back to the in-page fullscreen */ }
    try { await (screen.orientation as LockableOrientation | undefined)?.lock?.('landscape') } catch { /* not supported */ }
    poke()
  }

  const exitFull = useCallback(() => {
    setFull(false)
    try { (screen.orientation as LockableOrientation | undefined)?.unlock?.() } catch { /* ignore */ }
    const doc = document as FsDoc
    if (doc.fullscreenElement) void doc.exitFullscreen().catch(() => {})
    else if (doc.webkitFullscreenElement) void doc.webkitExitFullscreen?.()
  }, [])

  useEffect(() => {
    if (!full) return
    const doc = document as FsDoc
    const wasNative = () => Boolean(doc.fullscreenElement || doc.webkitFullscreenElement)
    let native = false
    const onChange = () => {
      if (wasNative()) native = true
      else if (native) exitFull()
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      // Keep Escape from also closing the surrounding <dialog>.
      event.preventDefault()
      event.stopPropagation()
      exitFull()
    }
    const overflow = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    document.addEventListener('fullscreenchange', onChange)
    document.addEventListener('webkitfullscreenchange', onChange)
    document.addEventListener('keydown', onKey, true)
    return () => {
      document.documentElement.style.overflow = overflow
      document.removeEventListener('fullscreenchange', onChange)
      document.removeEventListener('webkitfullscreenchange', onChange)
      document.removeEventListener('keydown', onKey, true)
    }
  }, [full, exitFull])

  useEffect(() => () => {
    try { (screen.orientation as LockableOrientation | undefined)?.unlock?.() } catch { /* ignore */ }
  }, [])

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (phase !== 'started') return
    if (event.target instanceof HTMLInputElement) return
    if (event.key === ' ' || event.key === 'k') { event.preventDefault(); toggle() }
    else if (event.key === 'ArrowLeft') { event.preventDefault(); seekBy(-10) }
    else if (event.key === 'ArrowRight') { event.preventDefault(); seekBy(10) }
    else if (event.key === 'f') { event.preventDefault(); if (full) exitFull(); else void enterFull() }
  }

  const progress = duration ? Math.min(100, (time / duration) * 100) : 0
  const showControls = phase === 'started' && (controls || !playing)

  if (phase === 'failed') {
    return (
      <div className="sp">
        <div className="sp-screen">
          <iframe className="sp-fallback" src={'https://www.youtube-nocookie.com/embed/' + videoId + '?playsinline=1&rel=0'}
            title={'Video YouTube — ' + title} referrerPolicy="strict-origin-when-cross-origin"
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
        </div>
      </div>
    )
  }

  return (
    <div ref={wrap} className={'sp' + (full ? ' sp--full' : '')} data-phase={phase} data-controls={showControls ? 'on' : 'off'}
      role="region" aria-label={'Pemutar video: ' + title} tabIndex={-1} onKeyDown={onKeyDown}>
      <div className="sp-screen">
        <div className="sp-box">
          <div ref={host} className="sp-host" />
        </div>

        {phase === 'started' && (
          <button type="button" className="sp-tap" tabIndex={-1} aria-hidden="true"
            onClick={() => { if (!playing) toggle(); else if (controls) setControls(false); else poke() }}
            onDoubleClick={event => {
              const rect = event.currentTarget.getBoundingClientRect()
              const x = full && rect.height > rect.width ? event.clientY - rect.top : event.clientX - rect.left
              const size = full && rect.height > rect.width ? rect.height : rect.width
              seekBy(x < size / 2 ? -10 : 10)
            }} />
        )}

        {(phase === 'loading' || phase === 'cover') && (
          <button type="button" className="sp-cover" onClick={start} aria-busy={phase === 'loading'} aria-label={'Putar ' + title}>
            {thumbnail && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={thumbnail} alt="" />
            )}
            <span className="sp-big">{phase === 'loading' ? <span className="sp-spin" aria-hidden="true" /> : <Play size={28} fill="currentColor" aria-hidden="true" />}</span>
          </button>
        )}

        {phase === 'tap-video' && <p className="sp-hint" role="status">Ketuk tombol play di tengah video</p>}

        {phase === 'ended' && (
          <div className="sp-end">
            <button type="button" className="sp-replay" onClick={replay}><RotateCcw size={18} aria-hidden="true" /> Tonton lagi</button>
            {full && <button type="button" className="sp-replay sp-replay--ghost" onClick={exitFull}>Keluar layar penuh</button>}
          </div>
        )}

        {phase === 'started' && (
          <div className="sp-ui" aria-hidden={!showControls} inert={!showControls}>
            <div className="sp-center">
              <button type="button" className="sp-round" onClick={() => seekBy(-10)} aria-label="Mundur 10 detik">
                <RotateCcw size={22} aria-hidden="true" /><span>10</span>
              </button>
              <button type="button" className="sp-round sp-round--main" onClick={toggle} aria-label={playing ? 'Jeda' : 'Putar'}>
                {playing ? <Pause size={30} fill="currentColor" aria-hidden="true" /> : <Play size={30} fill="currentColor" aria-hidden="true" />}
              </button>
              <button type="button" className="sp-round" onClick={() => seekBy(10)} aria-label="Maju 10 detik">
                <RotateCw size={22} aria-hidden="true" /><span>10</span>
              </button>
            </div>
            <div className="sp-bar">
              <span className="sp-time">{fmt(time)} / {fmt(duration)}</span>
              <input type="range" className="sp-seek" min={0} max={Math.max(1, Math.floor(duration))} step={1}
                value={Math.floor(time)} onChange={event => seekTo(Number(event.target.value))}
                aria-label="Posisi video" aria-valuetext={fmt(time) + ' dari ' + fmt(duration)}
                style={{ '--sp-progress': progress + '%' } as React.CSSProperties} />
              <button type="button" className="sp-chip" onClick={cycleSpeed} aria-label={'Kecepatan ' + speed + 'x, ketuk untuk ganti'}>
                {speed}x
              </button>
              <button type="button" className="sp-icon" onClick={() => (full ? exitFull() : void enterFull())}
                aria-label={full ? 'Keluar layar penuh' : 'Layar penuh'}>
                {full ? <Minimize size={20} aria-hidden="true" /> : <Maximize size={20} aria-hidden="true" />}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
