'use client'

import Link from 'next/link'
import { track } from '@vercel/analytics'
import { ArrowRight, Lock, Sparkles } from 'lucide-react'
import { accessLabels, accessRank, bisaAkses, membershipExpiry, paidLevels, requiredAccess, rupiah, type AccessLevel, type MembershipPlan } from '../lib/membership'
import { MeterBar } from './overview'

type Content = { id: number; akses?: string | null; is_premium?: boolean | null }

const numberFormat = new Intl.NumberFormat('id-ID')

/** Number of items a given access level can open. */
function openFor(items: Content[], level: AccessLevel, media = false) {
  return items.filter(item => bisaAkses(level, requiredAccess(item, media))).length
}

/** Cheapest active individual (non-class) yearly plan per paid level. */
export function upgradePlans(plans: MembershipPlan[]) {
  return paidLevels.flatMap(level => {
    const plan = plans.filter(item => item.akses === level && item.aktif !== false && item.jenis !== 'kelas' && item.harga > 0)
      .sort((a, b) => a.harga - b.harga)[0]
    return plan ? [plan] : []
  })
}

function daysLeft(expiry: string | null) {
  if (!expiry) return null
  const time = membershipExpiry(expiry)
  return Number.isFinite(time) ? Math.ceil((time - Date.now()) / 864e5) : null
}

function perMonth(plan: MembershipPlan) {
  if (!plan.durasi_hari || plan.durasi_hari < 300) return null
  // Rounded up to the nearest Rp100 so the figure never understates the price.
  return Math.ceil(plan.harga / 12 / 100) * 100
}

function trackUpgrade(from: string, level: string) {
  try { track('upgrade_click', { from, level }) } catch { /* analytics is optional */ }
}

/** Account status card at the top of the dashboard: what is open, what is locked, and the next step up. */
export function MembershipStatus({ access, isAdmin, expiry, plans, tryouts, practices, modules, doneTryouts, onCompare }: {
  access: AccessLevel
  isAdmin: boolean
  expiry: string | null
  plans: MembershipPlan[]
  tryouts: Content[]
  practices: Content[]
  modules: Content[]
  doneTryouts: Set<number>
  onCompare: () => void
}) {
  if (isAdmin) return null
  const options = upgradePlans(plans).filter(plan => accessRank[plan.akses] > accessRank[access])
  const left = access === 'gratis' ? null : daysLeft(expiry)
  const renewSoon = left !== null && left <= 30
  if (access === 'platinum' && !renewSoon) return null

  const openTryouts = openFor(tryouts, access)
  const openPractices = openFor(practices, access)
  const freeTryouts = tryouts.filter(item => requiredAccess(item) === 'gratis')
  const usedFree = access === 'gratis' && freeTryouts.length > 0 && freeTryouts.every(item => doneTryouts.has(item.id))
  const next = options[0]
  const nextNewTryouts = next ? openFor(tryouts, next.akses) - openTryouts : 0
  const renewPlan = renewSoon ? upgradePlans(plans).find(plan => plan.akses === access) : undefined

  let lead: string
  if (renewSoon) lead = left! > 0 ? `Masa aktif ${accessLabels[access]} tinggal ${left} hari. Setelah itu akun kembali ke Gratis.` : `Masa aktif ${accessLabels[access]} berakhir hari ini.`
  else if (usedFree && next) lead = `Tryout gratismu sudah kamu kerjakan. Ada ${nextNewTryouts} paket tryout baru yang menunggu di ${accessLabels[next.akses]}.`
  else if (access === 'gratis') lead = `Mulai dari tryout gratis, lalu buka paket lain saat kamu siap. Semua paket berlaku 1 tahun, sekali bayar.`
  else lead = `Naik level untuk membuka lebih banyak tryout dan pendalaman materi.`

  return (
    <section className="member-card" data-access={access} aria-labelledby="member-card-title">
      <div className="member-card-status">
        <span className="member-card-eyebrow">Status akun</span>
        <h2 id="member-card-title" className="member-card-title">
          <span className="member-card-level" data-access={access}>{accessLabels[access]}</span>
          {left !== null && left > 0 && <span className="member-card-expiry">aktif {left} hari lagi</span>}
        </h2>
        <p className="member-card-lead">{lead}</p>

        <dl className="member-card-meters">
          <div>
            <dt>Paket tryout terbuka</dt>
            <dd><strong>{numberFormat.format(openTryouts)}</strong> dari {numberFormat.format(tryouts.length)}</dd>
            <MeterBar value={tryouts.length ? openTryouts / tryouts.length * 100 : 0} label={`${openTryouts} dari ${tryouts.length} paket tryout terbuka`} />
          </div>
          <div>
            <dt>Pendalaman materi terbuka</dt>
            <dd><strong>{numberFormat.format(openPractices)}</strong> dari {numberFormat.format(practices.length)}</dd>
            <MeterBar value={practices.length ? openPractices / practices.length * 100 : 0} label={`${openPractices} dari ${practices.length} paket pendalaman terbuka`} />
          </div>
        </dl>
      </div>

      {(options.length > 0 || renewPlan) && (
        <div className="member-card-offer">
          <p className="member-card-offer-head">
            <Sparkles size={15} aria-hidden="true" />
            {renewPlan ? 'Perpanjang atau naik level' : 'Pilih level berikutnya'}
          </p>
          <ul className="member-plans">
            {[...(renewPlan ? [renewPlan] : []), ...options].map((plan, index) => {
              const t = openFor(tryouts, plan.akses)
              const p = openFor(practices, plan.akses)
              const m = openFor(modules, plan.akses, true)
              const monthly = perMonth(plan)
              const renew = plan.akses === access
              const recommended = !renewPlan && index === 0
              const from = renew ? 'dashboard-renew' : 'dashboard-card'
              return (
                <li key={plan.id}>
                  <Link href={`/pembayaran?paket=${plan.id}`} className="member-plan" data-access={plan.akses}
                    data-recommended={recommended || renew || undefined} onClick={() => trackUpgrade(from, plan.akses)}
                    aria-label={`${renew ? 'Perpanjang' : 'Pilih'} ${plan.nama}, ${rupiah(plan.harga)} per ${plan.durasi_hari} hari: ${t} tryout, ${p} pendalaman${m ? `, ${m} modul` : ''}`}>
                    <span className="member-plan-name">
                      <span className="access-badge" data-access={plan.akses}>{accessLabels[plan.akses]}</span>
                      {recommended && <span className="member-plan-tag">Termurah</span>}
                      {renew && <span className="member-plan-tag">Perpanjang</span>}
                    </span>
                    <span className="member-plan-price">
                      <strong>{rupiah(plan.harga)}</strong>
                      <span>{plan.durasi_hari === 365 ? '/tahun' : `/${plan.durasi_hari} hari`}{monthly ? ` · ±${rupiah(monthly)}/bulan` : ''}</span>
                    </span>
                    <span className="member-plan-detail">
                      {t} tryout · {p} pendalaman{m ? ` · ${m} modul` : ''}
                    </span>
                    <span className="member-plan-go" aria-hidden="true"><ArrowRight size={18} /></span>
                  </Link>
                </li>
              )
            })}
          </ul>
          <button type="button" className="member-card-compare" onClick={() => { trackUpgrade('dashboard-compare', access); onCompare() }}>
            Bandingkan isi semua paket <ArrowRight size={14} aria-hidden="true" />
          </button>
        </div>
      )}
    </section>
  )
}

/** One-line reminder above a content list for users who cannot open everything. */
export function LockedSummary({ access, items, media = false, noun, plans, onCompare }: {
  access: AccessLevel
  items: Content[]
  media?: boolean
  noun: string
  plans: MembershipPlan[]
  onCompare: () => void
}) {
  const open = openFor(items, access, media)
  const locked = items.length - open
  const next = upgradePlans(plans).find(plan => accessRank[plan.akses] > accessRank[access])
  if (locked <= 0 || !next) return null
  const gain = openFor(items, next.akses, media) - open
  return (
    <div className="locked-summary">
      <Lock size={16} aria-hidden="true" />
      <p>
        <strong>{open} dari {items.length} {noun}</strong> terbuka untuk akun {accessLabels[access]}.
        {gain > 0 && <> {accessLabels[next.akses]} membuka {gain} {noun} lagi mulai {rupiah(next.harga)}.</>}
      </p>
      <button type="button" className="atlas-button atlas-button--primary" onClick={() => { trackUpgrade('locked-summary', next.akses); onCompare() }}>
        Lihat paket <ArrowRight size={15} aria-hidden="true" />
      </button>
    </div>
  )
}
