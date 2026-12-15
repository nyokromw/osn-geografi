'use client'

import Link from 'next/link'
import { useEffect, useRef, useState, type ComponentType } from 'react'
import { ClipboardList, FileText, LayoutDashboard, Layers3, Megaphone, MoreHorizontal, Orbit, Ticket, Users, Video, X } from 'lucide-react'

type Icon = ComponentType<{ size?: number; 'aria-hidden'?: boolean | 'true' }>
type Item = { key: string; label: string; Icon: Icon; hint?: string }

const primary: Item[] = [
  { key: 'dashboard', label: 'Beranda', Icon: LayoutDashboard },
  { key: 'tryout', label: 'Tryout', Icon: ClipboardList },
  { key: 'pendalaman', label: 'Pendalaman', Icon: Layers3 },
  { key: 'video', label: 'Video', Icon: Video },
]

/** Phone-only bottom navigation: every section visible without sideways scrolling. */
export function MobileNav<T extends string>({ active, onNavigate, isGuru, upgrade }: {
  active: T
  onNavigate: (tab: T) => void
  isGuru: boolean
  upgrade: boolean
}) {
  const [open, setOpen] = useState(false)
  const sheet = useRef<HTMLDialogElement>(null)

  const more: Item[] = [
    { key: 'paket', label: 'Paket dan akses', Icon: Ticket, hint: upgrade ? 'Lihat harga dan upgrade' : 'Masa aktif dan riwayat pembayaran' },
    { key: 'modul', label: 'Modul', Icon: FileText, hint: 'Bacaan per bab' },
    { key: 'pengumuman', label: 'Pengumuman', Icon: Megaphone, hint: 'Kabar terbaru' },
    ...(isGuru ? [{ key: 'kelas', label: 'Kelas saya', Icon: Users, hint: 'Siswa dan nilai' }] : []),
  ]
  const moreActive = more.some(item => item.key === active)

  useEffect(() => {
    const dialog = sheet.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  const go = (key: string) => { setOpen(false); onNavigate(key as T) }

  return (
    <>
      <nav className="dash-bottomnav" aria-label="Menu utama">
        {primary.map(({ key, label, Icon }) => (
          <button key={key} type="button" aria-current={active === key ? 'page' : undefined} onClick={() => go(key)}>
            <Icon size={21} aria-hidden="true" /><span>{label}</span>
          </button>
        ))}
        <button type="button" aria-haspopup="dialog" aria-expanded={open} data-active={moreActive || undefined} onClick={() => setOpen(true)}>
          <MoreHorizontal size={21} aria-hidden="true" /><span>Lainnya</span>
          {upgrade && <i className="dash-bottomnav-dot" aria-hidden="true" />}
        </button>
      </nav>

      <dialog ref={sheet} className="dash-sheet" aria-labelledby="dash-sheet-title" onClose={() => setOpen(false)}
        onClick={event => { if (event.target === event.currentTarget) setOpen(false) }}>
        <div className="dash-sheet-body">
          <header>
            <h2 id="dash-sheet-title">Menu lainnya</h2>
            <button type="button" className="dash-sheet-close" aria-label="Tutup menu" onClick={() => setOpen(false)}><X size={20} aria-hidden="true" /></button>
          </header>
          <ul>
            {more.map(({ key, label, Icon, hint }) => (
              <li key={key}>
                <button type="button" aria-current={active === key ? 'page' : undefined} data-upgrade={key === 'paket' && upgrade || undefined} onClick={() => go(key)}>
                  <span className="dash-sheet-icon"><Icon size={20} aria-hidden="true" /></span>
                  <span><strong>{label}</strong>{hint && <small>{hint}</small>}</span>
                </button>
              </li>
            ))}
            <li>
              <Link href="/simulasi">
                <span className="dash-sheet-icon"><Orbit size={20} aria-hidden="true" /></span>
                <span><strong>Simulasi <span className="atlas-tab-new">Baru</span></strong><small>Lab peta interaktif</small></span>
              </Link>
            </li>
          </ul>
        </div>
      </dialog>
    </>
  )
}
