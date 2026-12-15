'use client'

import Link from 'next/link'
import { ArrowRight, Check, MessageCircle } from 'lucide-react'
import { accessLabels, adminWhatsApp, membershipFeatures, rupiah, type MembershipPlan } from '../lib/membership'
import { packageEntryHref } from '../lib/checkout'

export function MembershipPlans({ plans, loading, onFree, highlightPlanId, requireRegistration = false }: {
  plans: MembershipPlan[]
  loading?: boolean
  onFree?: () => void
  highlightPlanId?: number | null
  requireRegistration?: boolean
}) {
  if (!plans.length) {
    return <p className="mt-5 text-sm text-gray-600">{loading ? 'Memuat paket…' : 'Daftar paket belum tersedia.'}</p>
  }

  return (
    <>
      <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {plans.map(plan => {
          const free = plan.akses === 'gratis' && plan.harga === 0
          const preparing = plan.aktif === false
          // Only compare a yearly individual plan with its monthly sibling (never the class package).
          const monthly = plan.durasi_hari === 365 && plan.jenis !== 'kelas'
            ? plans.find(item => item.akses === plan.akses && item.durasi_hari === 30 && item.jenis !== 'kelas')
            : undefined
          const annualComparison = monthly ? monthly.harga * 12 : 0
          const highlighted = plan.id === highlightPlanId
          return (
            <article key={plan.id} id={highlighted ? `membership-plan-${plan.id}` : undefined}
              tabIndex={highlighted ? -1 : undefined}
              data-access={plan.akses}
              className={`atlas-card plan-card flex flex-col p-4 sm:p-5 ${free ? 'sm:col-span-2 xl:col-span-1' : ''} ${highlighted ? 'scroll-mt-24 ring-2 ring-forest-500' : ''}`}>
              <span className="access-badge mb-3 self-start" data-access={plan.akses}>{accessLabels[plan.akses] ?? plan.akses}</span>
              <h3 className="font-bold text-forest-900">{plan.nama}</h3>
              {preparing && (
                <p className="mt-1 text-sm font-semibold text-gray-600">Segera tersedia</p>
              )}
              <p className="mt-3 text-2xl font-bold tabular-nums text-forest-900">{rupiah(plan.harga)}</p>
              <p className="mt-1 text-xs text-gray-600">{free ? 'Tanpa batas waktu' : plan.durasi_hari === 365 ? 'Untuk 1 tahun, sekali bayar' : `Untuk ${plan.durasi_hari} hari`}</p>
              {!free && plan.jenis !== 'kelas' && plan.durasi_hari === 365 && (
                // Rounded up to the nearest Rp100 so the monthly figure never understates the price.
                <p className="mt-1 text-xs font-semibold text-forest-700">±{rupiah(Math.ceil(plan.harga / 12 / 100) * 100)} per bulan</p>
              )}
              {annualComparison > plan.harga && (
                <p className="mt-2 text-xs leading-relaxed text-forest-700">
                  <strong>Hemat {rupiah(annualComparison - plan.harga)}</strong> dari 12× harga bulanan ({rupiah(annualComparison)}).
                </p>
              )}
              {plan.deskripsi && <p className="mt-3 text-sm leading-relaxed text-gray-600">{plan.deskripsi}</p>}
              <ul className="my-4 space-y-2 text-sm leading-snug text-gray-700">
                {membershipFeatures(plan.fitur).map((feature, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <Check size={14} aria-hidden="true" className="mt-0.5 shrink-0 text-forest-600" />{feature}
                  </li>
                ))}
              </ul>
              <div className="mt-auto">
                {free ? (
                  onFree ? (
                    <button type="button" onClick={onFree} className="atlas-button atlas-button--primary w-full">
                      Lihat tryout <ArrowRight size={15} aria-hidden="true" />
                    </button>
                  ) : (
                    <Link href="/register" className="atlas-button atlas-button--primary w-full">
                      Mulai gratis <ArrowRight size={15} aria-hidden="true" />
                    </Link>
                  )
                ) : preparing ? (
                  <button type="button" disabled className="atlas-button w-full" aria-label={`${plan.nama} segera tersedia`}>
                    Segera tersedia
                  </button>
                ) : (
                  <Link className="atlas-button atlas-button--primary w-full" href={packageEntryHref(plan.id, requireRegistration)}
                    aria-label={`Pilih ${plan.nama} dan ${requireRegistration ? 'daftar akun' : 'lanjut ke checkout'}`}>
                    Pilih paket
                  </Link>
                )}
              </div>
            </article>
          )
        })}
      </div>
      <p className="mt-4 max-w-prose text-sm leading-relaxed text-gray-600">
        {requireRegistration ? 'Pilih paket, daftar atau masuk ke akun, lalu lanjutkan pembayaran melalui metode Midtrans yang tersedia.'
          : 'Pilih paket individu dan lanjutkan ke checkout di website melalui metode Midtrans yang tersedia.'}{' '}
        Ketersediaan pembayaran online ditampilkan saat checkout. Paket Kelas: akun guru dan 10 akun siswa dibuat otomatis setelah pembayaran.
      </p>
      <a href={adminWhatsApp} target="_blank" rel="noreferrer" className="atlas-link mt-3 inline-flex items-center gap-2 text-sm">
        <MessageCircle size={15} aria-hidden="true" />Bantuan WhatsApp
      </a>
    </>
  )
}

