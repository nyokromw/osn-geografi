'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { labTriedKey, markStep } from '../components/starter-path'

/** Ticks the dashboard's "Coba satu simulasi" step once a lab page (not the index) has been opened. */
export function LabVisit() {
  const pathname = usePathname()
  useEffect(() => { if (/^\/simulasi\/[^/]+/.test(pathname)) markStep(labTriedKey) }, [pathname])
  return null
}
