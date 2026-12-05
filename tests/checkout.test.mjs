import { test } from 'node:test'
import assert from 'node:assert/strict'
import { authHref, guestCheckoutHref, packageEntryHref, safePaymentReturn } from '../app/lib/checkout.ts'

test('landing package selection starts with registration and keeps the chosen plan', () => {
  for (const id of [9, 11, 12, 13]) {
    const entry = new URL(packageEntryHref(id, true), 'https://www.osngeo.id')
    assert.equal(entry.pathname, '/register')
    assert.equal(entry.searchParams.get('next'), '/pembayaran?paket=' + id)
    assert.equal(packageEntryHref(id), '/pembayaran?paket=' + id)
  }
})

test('switching register to login and back preserves the original checkout', () => {
  const checkout = '/pembayaran?paket=11'
  let next = checkout
  for (const page of ['register', 'login', 'register', 'login']) {
    const url = new URL(authHref(page, next), 'https://www.osngeo.id')
    assert.equal(url.pathname, '/' + page)
    next = url.searchParams.get('next')
    assert.equal(next, checkout)
  }
  assert.equal(safePaymentReturn(next), checkout)
  // Both an immediate signup session and a confirmation email retain this exact target.
  assert.equal(new URL(next, 'https://www.osngeo.id').href, 'https://www.osngeo.id/pembayaran?paket=11')
})

test('direct guest checkout requires registration; existing orders require login', () => {
  assert.equal(guestCheckoutHref('?paket=13'), '/register?next=%2Fpembayaran%3Fpaket%3D13')
  const order = 'OSNGEO-PR-f0123456789abcdef'
  assert.equal(guestCheckoutHref('?pesanan=' + order), '/login?next=%2Fpembayaran%3Fpesanan%3D' + order)
  assert.equal(safePaymentReturn('/pembayaran?pesanan=' + order + '&transaction_status=settlement'), '/pembayaran?pesanan=' + order)
})

test('external, ambiguous, and malformed return targets cannot become redirects', () => {
  const invalid = [null, '', 'https://example.com', '//example.com/pembayaran?paket=1',
    '/\\example.com/pembayaran?paket=1', '/pembayaran?paket=0', '/pembayaran?paket=-1',
    '/pembayaran?paket=1.5', '/pembayaran?paket=1e3', '/pembayaran?paket=9007199254740992',
    '/pembayaran?paket=1&paket=2', '/pembayaran?paket=1&pesanan=other',
    '/pembayaran?pesanan=https%3A%2F%2Fexample.com', '/pembayaran?paket=1#bad',
    '/pembayaran?pesanan=a%5Cb', '/pembayaran?pesanan=', '/pembayaran?next=https://example.com']
  for (const value of invalid) {
    assert.equal(safePaymentReturn(value), '/dashboard', String(value))
    assert.equal(authHref('register', value), '/register', String(value))
    assert.equal(authHref('login', value), '/login', String(value))
  }
  assert.equal(safePaymentReturn('/pembayaran?paket=13&next=https://example.com'), '/pembayaran?paket=13')
  for (const id of [NaN, 0, -1, 1.5, Infinity]) assert.equal(packageEntryHref(id, true), '/register')
})
