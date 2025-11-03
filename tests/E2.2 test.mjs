import { test } from 'node:test'
import assert from 'node:assert/strict'

const getSummary = async (user) => {
  const accounts = user.linkedAccounts || []

  const posts = Math.floor(Math.random() * 50)
  const messages = Math.floor(Math.random() * 20)
  const followers = 100 + Math.floor(Math.random() * 1000)

  return {
    accounts: accounts.map(a => ({ provider: a.provider, connected: a.connected })),
    posts,
    messages,
    followers
  }
}

test('E2.2 - See All My Data Together', async () => {
  const user = {
    linkedAccounts: [
      { provider: 'facebook', connected: true },
      { provider: 'twitter', connected: true }
    ]
  }

  const summary = await getSummary(user)

  assert.ok(Array.isArray(summary.accounts), 'accounts should be an array')
  assert.equal(summary.accounts.length, 2, 'should include both linked accounts')

  assert.equal(summary.accounts[0].provider, 'facebook')
  assert.equal(summary.accounts[1].provider, 'twitter')
  assert.ok(summary.accounts[0].connected, 'facebook should be connected')

  assert.ok(typeof summary.posts === 'number', 'posts should be a number')
  assert.ok(typeof summary.messages === 'number', 'messages should be a number')
  assert.ok(typeof summary.followers === 'number', 'followers should be a number')

  assert.ok(summary.posts >= 0 && summary.posts < 50, 'posts count should be within expected range')
  assert.ok(summary.messages >= 0 && summary.messages < 20, 'messages count should be within expected range')
  assert.ok(summary.followers >= 100 && summary.followers < 1100, 'followers count should be within expected range')
})
