// Only an existing order or a positive package ID can be carried through authentication.
// This is navigation context; pricing, ownership, and membership remain server-verified.
export function safePaymentReturn(value: string | null): string {
  if (!value?.startsWith('/pembayaran?') || value.includes('\\') || value.length > 1000) return '/dashboard'
  try {
    const url = new URL(value, 'https://osngeo.invalid')
    if (url.origin !== 'https://osngeo.invalid' || url.pathname !== '/pembayaran' || url.hash) return '/dashboard'
    const plans = url.searchParams.getAll('paket')
    const orders = url.searchParams.getAll('pesanan')
    if (plans.length === 1 && orders.length === 0 && /^[1-9]\d*$/.test(plans[0])) {
      const id = Number(plans[0])
      if (Number.isSafeInteger(id)) return '/pembayaran?paket=' + id
    }
    if (orders.length === 1 && plans.length === 0 && /^[a-zA-Z0-9_-]{1,100}$/.test(orders[0])) {
      return '/pembayaran?pesanan=' + encodeURIComponent(orders[0])
    }
  } catch { /* Invalid next parameters fall back to the dashboard. */ }
  return '/dashboard'
}

export function authHref(page: 'login' | 'register', next: string | null = null): string {
  const target = safePaymentReturn(next)
  return '/' + page + (target === '/dashboard' ? '' : '?next=' + encodeURIComponent(target))
}

export function packageEntryHref(planId: number, requireRegistration = false): string {
  if (!Number.isSafeInteger(planId) || planId <= 0) return requireRegistration ? '/beli' : '/dashboard?tab=paket'
  // Visitors buy without an account first (/beli); signed-in users pay from their account.
  return requireRegistration ? '/beli?paket=' + planId : '/pembayaran?paket=' + planId
}

export function guestCheckoutHref(search: string): string {
  const target = safePaymentReturn('/pembayaran' + search)
  if (target.startsWith('/pembayaran?pesanan=')) return authHref('login', target)
  const plan = target.match(/^\/pembayaran\?paket=(\d+)$/)?.[1]
  return plan ? '/beli?paket=' + plan : '/beli'
}
