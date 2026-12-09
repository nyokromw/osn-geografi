export type AuthCallback = { recovery: boolean; error: 'expired' | 'invalid' | null }

// Read before Supabase consumes the URL fragment. Never retain tokens or error descriptions.
export function readAuthCallback(href: string): AuthCallback {
  const url = new URL(href)
  const hash = new URLSearchParams(url.hash.slice(1))
  const value = (key: string) => hash.get(key) ?? url.searchParams.get(key)
  const error = value('error') || value('error_code') || value('error_description')
    || url.searchParams.get('auth_error')
  if (error) {
    return { recovery: false, error: value('error_code') === 'otp_expired'
      || url.searchParams.get('auth_error') === 'expired' ? 'expired' : 'invalid' }
  }
  return { recovery: value('type') === 'recovery', error: null }
}

export function recoveryRedirect(callback: AuthCallback, pathname: string): string | null {
  if (pathname === '/reset-password') return null
  if (callback.error) return '/reset-password?auth_error=' + callback.error
  return callback.recovery ? '/reset-password' : null
}

type RecoveryMarker = { userId: string; startedAt: number }
type RecoveryStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>
const STORAGE_KEY = 'osngeo:password-recovery'
const MAX_AGE = 60 * 60 * 1000

// This non-secret marker preserves recovery context on refresh. Supabase still authorizes
// every password change; an ordinary existing login alone must not unlock this form.
export function createRecoveryContext(storage?: RecoveryStorage, now = Date.now) {
  let memory: RecoveryMarker | null = null
  return {
    begin(userId: string) {
      memory = { userId, startedAt: now() }
      try { storage?.setItem(STORAGE_KEY, JSON.stringify(memory)) } catch { /* storage unavailable */ }
    },
    clear() {
      memory = null
      try { storage?.removeItem(STORAGE_KEY) } catch { /* storage unavailable */ }
    },
    matches(userId: string) {
      let marker = memory
      if (!marker) {
        try { marker = JSON.parse(storage?.getItem(STORAGE_KEY) || 'null') } catch { return false }
      }
      const age = now() - (marker?.startedAt ?? NaN)
      return marker?.userId === userId && Number.isFinite(age) && age >= 0 && age < MAX_AGE
    },
  }
}
