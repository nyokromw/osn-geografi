'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Check, Lock, Sparkles } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { accessLabels, accessRank, membershipFeatures, paidLevels, rupiah, type AccessLevel, type MembershipPlan } from '../lib/membership'

type Offer = { plan: MembershipPlan; lockedTryouts: number; lockedPractices: number }

/** Shown on the result screen right after an exam: the moment a student most wants the next package. */
export function UpgradeOffer({ access, mode }: { access: AccessLevel; mode: 'Tryout' | 'Latihan' }) {
  const [offer, setOffer] = useState<Offer | null>(null)

  useEffect(() => {
    // Offer the next level up: Gratis → Pemula → Premium → Platinum.
    const target = paidLevels.find(level => accessRank[level] > accessRank[access])
    if (!target) return
    let active = true
    void (async () => {
      const [plans, tryouts, practices] = await Promise.all([
        supabase.from('paket_membership').select('*').eq('akses', target).eq('aktif', true).neq('jenis', 'kelas').order('harga'),
        supabase.from('paket_to').select('akses, is_premium').eq('status', 'aktif'),
        supabase.from('paket_pendalaman').select('akses, is_premium').eq('status', 'aktif'),
      ])
      const plan = (plans.data as MembershipPlan[] | null)?.[0]
      if (!active || !plan) return
      // Packages the target plan opens that this account cannot open yet.
      const lockedUpTo = (rows: { akses: string | null; is_premium: boolean | null }[] | null) => (rows ?? []).filter(row => {
        const level = Math.max(accessRank[(row.akses ?? 'gratis') as AccessLevel] ?? 0, row.is_premium ? accessRank.premium : 0)
        return level > accessRank[access] && level <= accessRank[target]
      }).length
      setOffer({ plan, lockedTryouts: lockedUpTo(tryouts.data), lockedPractices: lockedUpTo(practices.data) })
    })()
    return () => { active = false }
  }, [access])

  if (!offer || access === 'platinum') return null
  const { plan, lockedTryouts, lockedPractices } = offer
  // After a practice, lead with more practice; after a tryout, with more tryouts.
  const practiceFirst = mode === 'Latihan' && lockedPractices > 0
  const features = membershipFeatures(plan.fitur).filter(item => !/^seluruh akses/i.test(item)).slice(0, 3)
  const tierName = accessLabels[plan.akses]

  return (
    <aside className="upgrade-offer mt-6" aria-labelledby="upgrade-offer-title">
      <span className="upgrade-offer-eyebrow"><Sparkles size={14} aria-hidden="true" /> {mode === 'Tryout' ? 'Lanjutkan latihanmu' : 'Siap naik level?'}</span>
      <h2 id="upgrade-offer-title" className="upgrade-offer-title">
        {practiceFirst
          ? <>Masih ada <strong>{lockedPractices} paket pendalaman</strong> lain dengan pembahasan di {tierName}.</>
          : lockedTryouts > 0
            ? <>Masih ada <strong>{lockedTryouts} paket tryout</strong> lain dengan pembahasan di {tierName}.</>
            : <>Buka materi {tierName} untuk persiapan yang lebih lengkap.</>}
      </h2>
      {plan.deskripsi && <p className="upgrade-offer-lead">{plan.deskripsi}</p>}
      {features.length > 0 && (
        <ul className="upgrade-offer-list">
          {features.map(feature => <li key={feature}><Check size={15} aria-hidden="true" />{feature}</li>)}
        </ul>
      )}
      <div className="upgrade-offer-actions">
        <Link href={`/pembayaran?paket=${plan.id}`} className="atlas-button atlas-button--primary">
          Pilih {tierName} · {rupiah(plan.harga)}
        </Link>
        <Link href="/dashboard?tab=paket" className="atlas-button">
          <Lock size={15} aria-hidden="true" /> Bandingkan paket
        </Link>
      </div>
      <p className="upgrade-offer-note">{plan.nama} · aktif {plan.durasi_hari} hari setelah pembayaran diverifikasi.</p>
    </aside>
  )
}
