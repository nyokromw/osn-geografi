'use client'

import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import { supabase } from '../lib/supabase'

const visitorKey = 'osngeo:visitor'
const sessionKey = 'osngeo:visit-session'
const sessionLifetime = 30 * 60_000
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const trackedPath = /^\/(?:login|register|dashboard|akun|pembayaran|drill|tryout\/[0-9]+|pendalaman\/[0-9]+|modul\/[0-9]+)?$/

type VisitSession = { id: string; last: number; source: string | null }

function referralHost() {
  try {
    const referrer = new URL(document.referrer)
    return referrer.hostname === location.hostname ? null : referrer.hostname.slice(0, 120)
  } catch {
    return null
  }
}

export function VisitTracker() {
  const pathname = usePathname()
  const memory = useRef<{ visitor: string; session: VisitSession } | null>(null)
  const currentView = useRef<{ path: string; id: string } | null>(null)

  useEffect(() => {
    if (!['osngeo.id', 'www.osngeo.id'].includes(window.location.hostname) || !trackedPath.test(pathname)) return
    if (!currentView.current || currentView.current.path !== pathname) {
      currentView.current = { path: pathname, id: crypto.randomUUID() }
    }
    if (!memory.current) {
      memory.current = {
        visitor: crypto.randomUUID(),
        session: { id: crypto.randomUUID(), last: Date.now(), source: referralHost() },
      }
      try {
        const storedVisitor = localStorage.getItem(visitorKey)
        if (storedVisitor && uuidPattern.test(storedVisitor)) memory.current.visitor = storedVisitor
        localStorage.setItem(visitorKey, memory.current.visitor)
        const storedSession: VisitSession | null = JSON.parse(sessionStorage.getItem(sessionKey) ?? 'null')
        if (storedSession && uuidPattern.test(storedSession.id) && Number.isFinite(storedSession.last) &&
          Date.now() - storedSession.last < sessionLifetime && storedSession.last <= Date.now()) {
          memory.current.session = storedSession
        }
      } catch {
        // Tracking can continue in memory when browser storage is unavailable.
      }
    }

    let mounted = true
    let inFlight = false
    let lastInteraction = Date.now()
    const device = window.matchMedia('(max-width: 767px)').matches ? 'mobile' : 'desktop'

    async function record() {
      const state = memory.current
      const view = currentView.current
      if (!mounted || inFlight || !state || !view || document.visibilityState !== 'visible' ||
        Date.now() - lastInteraction > 5 * 60_000) return
      if (Date.now() - state.session.last >= sessionLifetime) {
        state.session = { id: crypto.randomUUID(), last: Date.now(), source: referralHost() }
        view.id = crypto.randomUUID()
      }
      state.session.last = Date.now()
      try { sessionStorage.setItem(sessionKey, JSON.stringify(state.session)) } catch {}
      inFlight = true
      try {
        await supabase.rpc('record_site_visit', {
          p_event_id: view.id, p_visitor_id: state.visitor, p_session_id: state.session.id,
          p_path: pathname, p_source: state.session.source, p_device: device,
        })
      } catch {
        // Analytics errors must not interrupt learning or checkout.
      } finally {
        inFlight = false
      }
    }

    function interact() { lastInteraction = Date.now() }
    function visibility() {
      if (document.visibilityState === 'visible') { interact(); void record() }
    }
    const refresh = setInterval(() => { void record() }, 60_000)
    const initial = setTimeout(() => { void record() }, 500)
    window.addEventListener('pointerdown', interact, { passive: true })
    window.addEventListener('keydown', interact)
    window.addEventListener('scroll', interact, { passive: true })
    document.addEventListener('visibilitychange', visibility)
    return () => {
      mounted = false
      clearInterval(refresh)
      clearTimeout(initial)
      window.removeEventListener('pointerdown', interact)
      window.removeEventListener('keydown', interact)
      window.removeEventListener('scroll', interact)
      document.removeEventListener('visibilitychange', visibility)
    }
  }, [pathname])
  return null
}
