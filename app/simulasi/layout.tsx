import type { ReactNode } from 'react'
import { LabVisit } from './lab-visit'

export default function SimulasiLayout({ children }: { children: ReactNode }) {
  return <><LabVisit />{children}</>
}
