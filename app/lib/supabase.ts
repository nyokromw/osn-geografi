import { createClient } from '@supabase/supabase-js'
import { createRecoveryContext, readAuthCallback } from './auth-recovery'

export const initialAuthCallback = typeof window === 'undefined'
  ? { recovery: false, error: null } as const
  : readAuthCallback(window.location.href)

function recoveryStorage() {
  try { return typeof window === 'undefined' ? undefined : window.sessionStorage } catch { return undefined }
}

export const passwordRecovery = createRecoveryContext(recoveryStorage())

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseKey)

if (typeof window !== 'undefined') {
  // Register before React mounts, so fast callback initialization cannot lose the event.
  supabase.auth.onAuthStateChange((event, session) => {
    if (event === 'PASSWORD_RECOVERY' && session && !initialAuthCallback.error) {
      passwordRecovery.begin(session.user.id)
    } else if (event === 'SIGNED_OUT' || event === 'SIGNED_IN' || initialAuthCallback.error) {
      passwordRecovery.clear()
    }
  })
}
