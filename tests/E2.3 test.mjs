// test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'

const getStatus = async (user) => {
  const status = (user?.linkedAccounts || []).map(a => ({
    provider: a.provider,
    connected: Boolean(a.connected)
  }))
  return { status }
}

// Test 1 – multiple linked accounts with mixed connectivity
test('E2.3 - Know When a Connection Breaks (mixed connectivity)', async (t) => {
  const user = {
    linkedAccounts: [
      { provider: 'facebook', connected: true },
      { provider: 'twitter', connected: false },
      { provider: 'instagram', connected: true }
    ]
  }

  const result = await getStatus(user)

  // Assertions
  assert.ok(Array.isArray(result.status), 'status should be an array')
  assert.equal(result.status.length, 3, 'should return all linked accounts')

  const fb = result.status.find(a => a.provider === 'facebook')
  const tw = result.status.find(a => a.provider === 'twitter')
  const ig = result.status.find(a => a.provider === 'instagram')

  assert.ok(fb.connected, 'facebook should be connected')
  assert.ok(!tw.connected, 'twitter should be disconnected')
  assert.ok(ig.connected, 'instagram should be connected')

  t.diagnostic('Mixed connectivity test passed')
})

// 🧪 Test 2 – no linked accounts
test('E2.3 - Know When a Connection Breaks (no accounts)', async (t) => {
  const user = { linkedAccounts: [] }

  const result = await getStatus(user)

  assert.deepEqual(result.status, [], 'should return empty status array when no accounts linked')
  t.diagnostic('Handles empty account list correctly')
})

// 🧪 Test 3 – undefined linkedAccounts
test('E2.3 - Know When a Connection Breaks (undefined linkedAccounts)', async (t) => {
  const user = {} 

  const result = await getStatus(user)

  assert.deepEqual(result.status, [], 'should handle undefined linkedAccounts safely')
  t.diagnostic('Handles undefined linkedAccounts safely')
})
