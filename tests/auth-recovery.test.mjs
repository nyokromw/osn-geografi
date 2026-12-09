import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createRecoveryContext, readAuthCallback, recoveryRedirect } from '../app/lib/auth-recovery.ts'

test('expired Supabase links on the homepage reach the recovery page without reflecting raw data', () => {
  const result = readAuthCallback('https://www.osngeo.id/#error=access_denied&error_code=otp_expired&error_description=untrusted&sb=')
  assert.deepEqual(result, { recovery: false, error: 'expired' })
  assert.equal(recoveryRedirect(result, '/'), '/reset-password?auth_error=expired')
  assert.equal(recoveryRedirect(result, '/reset-password'), null)
})

test('recovery callbacks reach a fixed local path and never retain URL credentials', () => {
  const result = readAuthCallback('https://www.osngeo.id/#access_token=fixture&refresh_token=fixture&type=recovery&next=https://example.com')
  assert.deepEqual(result, { recovery: true, error: null })
  assert.equal(recoveryRedirect(result, '/'), '/reset-password')
  assert.equal(recoveryRedirect(result, '/reset-password'), null)
})

test('unrelated hashes, signup and OAuth callbacks do not redirect to recovery', () => {
  for (const suffix of ['#paket', '#type=signup&access_token=fixture', '?code=fixture', '']) {
    assert.equal(recoveryRedirect(readAuthCallback('https://www.osngeo.id/' + suffix), '/'), null)
  }
})

test('errors always override a recovery type, including after the redirect', () => {
  assert.deepEqual(readAuthCallback('https://www.osngeo.id/#type=recovery&error_code=bad_code'), { recovery: false, error: 'invalid' })
  assert.deepEqual(readAuthCallback('https://www.osngeo.id/reset-password?auth_error=expired'), { recovery: false, error: 'expired' })
})

function storageFixture() {
  const data = new Map()
  return { getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value), removeItem: key => data.delete(key) }
}

test('ordinary sessions have no recovery context; trusted recovery persists across refresh for the same user only', () => {
  const storage = storageFixture()
  const recovery = createRecoveryContext(storage, () => 1000)
  assert.equal(recovery.matches('user-1'), false)
  recovery.begin('user-1')
  assert.equal(recovery.matches('user-1'), true)
  assert.equal(recovery.matches('user-2'), false)
  const refreshed = createRecoveryContext(storage, () => 2000)
  assert.equal(refreshed.matches('user-1'), true)
  refreshed.clear()
  assert.equal(createRecoveryContext(storage, () => 2000).matches('user-1'), false)
})

test('recovery context expires and tolerates broken or unavailable browser storage', () => {
  let time = 1000
  const storage = storageFixture()
  const recovery = createRecoveryContext(storage, () => time)
  recovery.begin('user-1')
  time += 60 * 60 * 1000
  assert.equal(recovery.matches('user-1'), false)
  storage.setItem('osngeo:password-recovery', 'broken json')
  assert.equal(createRecoveryContext(storage).matches('user-1'), false)
  const blocked = { getItem() { throw Error('blocked') }, setItem() { throw Error('blocked') }, removeItem() { throw Error('blocked') } }
  const memoryOnly = createRecoveryContext(blocked)
  assert.equal(memoryOnly.matches('user-1'), false)
  memoryOnly.begin('user-1')
  assert.equal(memoryOnly.matches('user-1'), true)
  memoryOnly.clear()
  assert.equal(memoryOnly.matches('user-1'), false)
})
