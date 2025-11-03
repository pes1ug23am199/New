import { test } from 'node:test'
import assert from 'node:assert/strict'

test('E2.1 - Link Social Media Accounts', async () => {
  const user = {
    linkedAccounts: [],
    saveCalled: false,
    save() { this.saveCalled = true }
  }

  const encrypt = (val) => `enc(${val})`

  const linkAccount = async ({ provider, username, accessToken, refreshToken }) => {
    if (!provider || !accessToken) throw new Error('provider & accessToken required')
    const encAT = encrypt(accessToken)
    const encRT = refreshToken ? encrypt(refreshToken) : null
    const idx = user.linkedAccounts.findIndex(a => a.provider === provider)
    const rec = { provider, username, accessTokenEnc: encAT, refreshTokenEnc: encRT, connected: true, lastSync: new Date() }
    if (idx >= 0) user.linkedAccounts[idx] = rec
    else user.linkedAccounts.push(rec)
    await user.save()
    return { ok: true }
  }

  const res = await linkAccount({ provider: 'facebook', username: 'john_doe', accessToken: 'abc123' })

  assert.ok(res.ok, 'Response should indicate success')
  assert.equal(user.linkedAccounts.length, 1, 'User should have one linked account')
  assert.equal(user.linkedAccounts[0].provider, 'facebook', 'Correct provider stored')
  assert.match(user.linkedAccounts[0].accessTokenEnc, /^enc/, 'Access token should be encrypted')
  assert.ok(user.saveCalled, 'User save method should be called')
})
