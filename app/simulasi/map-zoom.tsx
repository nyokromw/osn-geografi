'use client'

// Zoom and pan for the simulation maps. The maps redraw themselves with the transform
// (screen = base × k + offset), so lines and labels stay sharp at every zoom level.
import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react'
import { Maximize2, Minus, Plus } from 'lucide-react'

export type Zoom = { k: number; x: number; y: number }
export const NO_ZOOM: Zoom = { k: 1, x: 0, y: 0 }
const MAX_K = 8

function clamp(z: Zoom, w: number, h: number): Zoom {
  const k = Math.min(MAX_K, Math.max(1, z.k))
  return { k, x: Math.min(0, Math.max(w - w * k, z.x)), y: Math.min(0, Math.max(h - h * k, z.y)) }
}

/**
 * Wheel with Ctrl/⌘ (or trackpad pinch), drag, two-finger pinch and double-click.
 * `resetKey` returns the map to the full view, e.g. when the lesson step changes.
 */
export function useMapZoom(target: RefObject<HTMLDivElement | null>, width: number, height: number, resetKey: string) {
  // `zoom` follows the gesture instantly; `drawn` is what the map last rendered (updated once the gesture pauses).
  const [zoom, setZoom] = useState<Zoom>(NO_ZOOM)
  const [drawn, setDrawn] = useState<Zoom>(NO_ZOOM)
  const [dragging, setDragging] = useState(false)
  const [hint, setHint] = useState(false)
  const live = useRef({ zoom, width, height })
  useEffect(() => { live.current = { zoom, width, height } })

  useEffect(() => {
    if (zoom === drawn) return
    const t = window.setTimeout(() => setDrawn(zoom), dragging ? 160 : 90)
    return () => window.clearTimeout(t)
  }, [zoom, drawn, dragging])

  // Back to the full map when the step or view changes, or the map is resized.
  useEffect(() => {
    const t = window.setTimeout(() => setZoom(NO_ZOOM), 0)
    return () => window.clearTimeout(t)
  }, [resetKey, width, height])

  const zoomAt = (px: number, py: number, factor: number) => setZoom(z => {
    const { width: w, height: h } = live.current
    const k = Math.min(MAX_K, Math.max(1, z.k * factor))
    return clamp({ k, x: px - (px - z.x) * k / z.k, y: py - (py - z.y) * k / z.k }, w, h)
  })

  useEffect(() => {
    const el = target.current
    if (!el) return
    let hintTimer = 0
    const onWheel = (e: WheelEvent) => {
      if (!(e.ctrlKey || e.metaKey)) {
        setHint(true); window.clearTimeout(hintTimer); hintTimer = window.setTimeout(() => setHint(false), 1400)
        return
      }
      e.preventDefault()
      const r = el.getBoundingClientRect()
      zoomAt(e.clientX - r.left, e.clientY - r.top, Math.exp(-Math.max(-50, Math.min(50, e.deltaY)) * 0.006))
    }
    // Pointer drag (pan) and two-finger pinch.
    const pts = new Map<number, { x: number; y: number }>()
    let last: { cx: number; cy: number; d: number } | null = null
    const centre = () => {
      const a = [...pts.values()]
      const cx = a.reduce((s, p) => s + p.x, 0) / a.length, cy = a.reduce((s, p) => s + p.y, 0) / a.length
      const d = a.length > 1 ? Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y) : 0
      return { cx, cy, d }
    }
    const onDown = (e: PointerEvent) => {
      if ((e.target as Element).closest('button')) return
      if (e.pointerType === 'mouse' && e.button !== 0) return
      // One finger at full view keeps scrolling the page; pinch or a zoomed map takes over.
      if (e.pointerType === 'touch' && live.current.zoom.k === 1 && pts.size === 0) { pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); last = null; return }
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY })
      el.setPointerCapture?.(e.pointerId)
      last = centre()
    }
    const onMove = (e: PointerEvent) => {
      if (!pts.has(e.pointerId)) return
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY })
      if (e.pointerType === 'touch' && live.current.zoom.k === 1 && pts.size < 2) return
      const c = centre()
      if (!last || (pts.size > 1) !== (last.d > 0)) { last = c; return }
      e.preventDefault()
      const r = el.getBoundingClientRect()
      const prev = last
      last = c
      setDragging(true)
      setZoom(z => {
        const { width: w, height: h } = live.current
        let { k, x, y } = z
        if (c.d && prev.d) {
          const nk = Math.min(MAX_K, Math.max(1, k * c.d / prev.d))
          const px = c.cx - r.left, py = c.cy - r.top
          x = px - (px - x) * nk / k; y = py - (py - y) * nk / k; k = nk
        }
        return clamp({ k, x: x + c.cx - prev.cx, y: y + c.cy - prev.cy }, w, h)
      })
    }
    const onUp = (e: PointerEvent) => {
      pts.delete(e.pointerId)
      last = pts.size ? centre() : null
      if (!pts.size) setDragging(false)
    }
    const onDbl = (e: MouseEvent) => {
      if ((e.target as Element).closest('button')) return
      const r = el.getBoundingClientRect()
      zoomAt(e.clientX - r.left, e.clientY - r.top, e.shiftKey ? 0.5 : 2)
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    el.addEventListener('pointerdown', onDown)
    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerup', onUp)
    el.addEventListener('pointercancel', onUp)
    el.addEventListener('dblclick', onDbl)
    return () => {
      window.clearTimeout(hintTimer)
      el.removeEventListener('wheel', onWheel)
      el.removeEventListener('pointerdown', onDown)
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerup', onUp)
      el.removeEventListener('pointercancel', onUp)
      el.removeEventListener('dblclick', onDbl)
    }
  }, [target, width])

  // Buttons zoom around the middle of the part of the map that is on screen (it may scroll sideways on phones).
  const zoomCentre = (factor: number) => {
    const el = target.current
    if (!el) return zoomAt(width / 2, height / 2, factor)
    const r = el.getBoundingClientRect(), pr = (el.closest('.sim-map-scroll') ?? el).getBoundingClientRect()
    zoomAt((Math.max(r.left, pr.left) + Math.min(r.right, pr.right)) / 2 - r.left, height / 2, factor)
  }
  const controls = (
    <div className="sim-zoom" role="group" aria-label="Zoom peta">
      <button type="button" onClick={() => zoomCentre(2)} disabled={zoom.k >= MAX_K} aria-label="Perbesar"><Plus size={16} aria-hidden="true" /></button>
      <button type="button" onClick={() => zoomCentre(0.5)} disabled={zoom.k <= 1} aria-label="Perkecil"><Minus size={16} aria-hidden="true" /></button>
      <button type="button" onClick={() => setZoom(NO_ZOOM)} disabled={zoom.k <= 1} aria-label="Tampilkan seluruh peta"><Maximize2 size={15} aria-hidden="true" /></button>
    </div>
  )
  // Stretch the last drawing to the live transform until the map redraws.
  const s = zoom.k / drawn.k
  const layerStyle: CSSProperties | undefined = zoom === drawn ? undefined
    : { transform: `translate(${zoom.x - drawn.x * s}px, ${zoom.y - drawn.y * s}px) scale(${s})`, transformOrigin: '0 0' }
  return { zoom: drawn, zoomed: zoom.k > 1, dragging, hint, controls, layerStyle }
}

/** Frame around a map: zoom buttons stay in view even when the map scrolls sideways on small screens. */
export function ZoomFrame({ controls, hint, zoomed, children }: { controls: ReactNode; hint: boolean; zoomed: boolean; children: ReactNode }) {
  return (
    <div className="sim-zoom-frame" data-zoomed={zoomed}>
      {children}
      {controls}
      <p className="sim-zoom-help" data-show={hint}>{hint ? 'Tahan Ctrl (⌘ di Mac) sambil gulir untuk zoom' : zoomed ? 'Seret untuk menggeser peta' : 'Zoom: tombol +, klik dua kali, Ctrl + gulir, atau cubit dua jari'}</p>
    </div>
  )
}
