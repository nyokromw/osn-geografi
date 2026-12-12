'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { ArrowRight, BellRing, Flame, MessageCircle, Repeat, Zap } from 'lucide-react'
import { supabase } from '../lib/supabase'
import type { AccessLevel } from '../lib/membership'

type Group = { id: number; nama: string; deskripsi: string | null; link: string }

/** WhatsApp groups this account may join (RLS returns only groups at or below its access level). */
export function WhatsAppGroups() {
  const [groups, setGroups] = useState<Group[]>([])
  useEffect(() => {
    void supabase.from('grup_whatsapp').select('id, nama, deskripsi, link').eq('aktif', true).order('urutan')
      .then(({ data }) => setGroups((data ?? []).filter(g => g.link) as Group[]))
  }, [])
  if (!groups.length) return null
  return (
    <section className="atlas-card dash-panel wa-groups" aria-labelledby="wa-title">
      <h3 id="wa-title" className="flex items-center gap-2 font-bold"><MessageCircle size={18} className="text-[#1f8f4e]" aria-hidden="true" /> Grup WhatsApp</h3>
      <ul className="mt-3 grid gap-2">
        {groups.map(group => (
          <li key={group.id}>
            <a className="wa-group" href={group.link} target="_blank" rel="noreferrer">
              <span className="grow"><strong>{group.nama}</strong>{group.deskripsi && <small>{group.deskripsi}</small>}</span>
              <span className="wa-join">Gabung <ArrowRight size={14} aria-hidden="true" /></span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}

type Pending = { order_id: string; nama_paket: string }

/** Nudges for things left unfinished: an unpaid order, saved tryouts, or not having started at all. */
export function Reminders({ userId, savedCount, started, onTryout }: { userId: string; savedCount: number; started: boolean; onTryout: () => void }) {
  const [pending, setPending] = useState<Pending | null>(null)
  useEffect(() => {
    void supabase.from('pembayaran_midtrans').select('order_id, nama_paket').eq('user_id', userId)
      .in('status', ['created', 'pending']).gt('expires_at', new Date().toISOString()).order('created_at', { ascending: false }).limit(1)
      .then(({ data }) => setPending((data?.[0] as Pending) ?? null))
  }, [userId])

  const items: { key: string; text: string; action: React.ReactNode }[] = []
  if (pending) items.push({ key: 'bayar', text: `Pembayaran ${pending.nama_paket} belum selesai.`,
    action: <Link className="atlas-button atlas-button--primary" href={'/pembayaran?pesanan=' + encodeURIComponent(pending.order_id)}>Selesaikan</Link> })
  if (savedCount) items.push({ key: 'simpan', text: `Kamu punya ${savedCount} tryout tersimpan. Waktunya berhenti sampai kamu lanjutkan.`,
    action: <button type="button" className="atlas-button" onClick={onTryout}>Lanjutkan</button> })
  if (!started) items.push({ key: 'mulai', text: 'Belum ada tryout yang kamu kerjakan. Mulai dari tryout gratis, lengkap dengan pembahasan.',
    action: <button type="button" className="atlas-button atlas-button--primary" onClick={onTryout}>Mulai tryout</button> })
  if (!items.length) return null
  return (
    <div className="grid gap-2" role="status">
      {items.map(item => (
        <div key={item.key} className="dash-reminder">
          <BellRing size={18} aria-hidden="true" className="shrink-0 text-clay-600" />
          <p className="grow text-sm">{item.text}</p>
          {item.action}
        </div>
      ))}
    </div>
  )
}

// Local calendar day (Indonesia), YYYY-MM-DD.
export const dayKey = (d: Date) => d.toLocaleDateString('sv-SE')
/** Free accounts get a 3-day drill trial (enough to see yesterday's mistakes come back); paid plans drill every day. */
export const FREE_DRILL_DAYS = 3
/** `days`: the account's drill dates, newest first. */
export const drillAllowed = (access: AccessLevel, days: string[]) => {
  if (days.includes(dayKey(new Date()))) return false
  return access !== 'gratis' || days.length < FREE_DRILL_DAYS
}

/** Daily drill: streak, today's status and how many mistakes are due for review. */
export function DrillCard({ access }: { access: AccessLevel }) {
  const [days, setDays] = useState<string[] | null>(null)
  const [due, setDue] = useState(0)
  useEffect(() => {
    void Promise.all([
      supabase.from('drill_harian').select('tanggal').order('tanggal', { ascending: false }).limit(60),
      supabase.from('soal_salah').select('soal_id', { count: 'exact', head: true }).lte('jatuh_tempo', dayKey(new Date())),
      supabase.from('soal_pendalaman_salah').select('soal_id', { count: 'exact', head: true }).lte('jatuh_tempo', dayKey(new Date())),
    ]).then(([drills, mistakes, mistakesPd]) => {
      setDays((drills.data ?? []).map(row => row.tanggal as string))
      setDue((mistakes.count ?? 0) + (mistakesPd.count ?? 0))
    })
  }, [])
  if (days === null) return null
  const today = dayKey(new Date())
  let streak = 0
  const cursor = new Date()
  if (!days.includes(today)) cursor.setDate(cursor.getDate() - 1)
  while (days.includes(dayKey(cursor))) { streak++; cursor.setDate(cursor.getDate() - 1) }
  const allowed = drillAllowed(access, days)
  const trialLeft = Math.max(FREE_DRILL_DAYS - days.length, 0)
  return (
    <section className="drill-card" aria-labelledby="drill-title">
      <div className="drill-card-icon"><Zap size={22} aria-hidden="true" /></div>
      <div className="grow">
        <h3 id="drill-title">Drill harian · 10 soal</h3>
        <p>
          {access === 'gratis' && trialLeft === 0
            ? `Coba gratis ${FREE_DRILL_DAYS} hari sudah selesai. Paket Pemula ke atas bisa drill setiap hari.`
            : days.includes(today) ? 'Drill hari ini selesai. Sampai besok!'
            : 'Campuran soal acak + soal yang pernah kamu jawab salah.'}
          {access === 'gratis' && trialLeft > 0 && ` Coba gratis: sisa ${trialLeft} dari ${FREE_DRILL_DAYS} hari.`}
        </p>
        <div className="drill-card-meta">
          <span><Flame size={14} aria-hidden="true" /> {streak} hari beruntun</span>
          <span><Repeat size={14} aria-hidden="true" /> {due} soal salah siap diulang</span>
        </div>
      </div>
      {allowed ? <Link href="/drill" className="atlas-button atlas-button--primary">Mulai drill <ArrowRight size={15} aria-hidden="true" /></Link>
        : access === 'gratis' && trialLeft === 0 ? <Link href="/dashboard?tab=paket" className="atlas-button atlas-button--primary">Lihat paket</Link>
        : <Link href="/drill" className="atlas-button">Lihat drill</Link>}
    </section>
  )
}
