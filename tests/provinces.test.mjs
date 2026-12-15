import { test } from 'node:test'
import assert from 'node:assert/strict'
import { provinces as app } from '../app/lib/provinces.ts'
import { provinces as edge } from '../supabase/functions/_shared/provinces.ts'

test('edge function province list matches the app list', () => {
  assert.deepEqual([...edge], [...app])
  assert.equal(app.length, 38)
})
