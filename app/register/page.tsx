'use client'

import { useEffect } from 'react'
import { PageLoading } from '../components/atlas'
import { safePaymentReturn } from '../lib/checkout'

/** Free sign-up is closed: new accounts are created by buying a package at /beli. */
export default function Register() {
  useEffect(() => {
    const next = safePaymentReturn(new URLSearchParams(window.location.search).get('next'))
    const plan = next.match(/^\/pembayaran\?paket=(\d+)$/)?.[1]
    window.location.replace(plan ? '/beli?paket=' + plan : '/beli')
  }, [])
  return <PageLoading>Mengarahkan ke pilihan paket…</PageLoading>
}
