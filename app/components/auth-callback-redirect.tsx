'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { initialAuthCallback } from '../lib/supabase'
import { recoveryRedirect } from '../lib/auth-recovery'

export function AuthCallbackRedirect() {
  const router = useRouter()
  useEffect(() => {
    const target = recoveryRedirect(initialAuthCallback, window.location.pathname)
    if (target) router.replace(target)
  }, [router])
  return null
}
