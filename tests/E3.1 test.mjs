import test from 'node:test'
import assert from 'node:assert/strict'

// A simplified version of your backend logic
// (We’re testing behavior, not DB integration)
async function publishPost(post) {
  if (!post || post.status === 'published') return post
  post.status = 'published'
  post.publishedAt = new Date()
  return post
}

function schedulePublish(post, delayMs = 0) {
  return new Promise(resolve => {
    setTimeout(async () => {
      const updated = await publishPost(post)
      resolve(updated)
    }, delayMs)
  })
}

// 🧪 Test 1 – Immediate publish (no delay)
test('E3.1 - Write and Schedule Posts (immediate publish)', async (t) => {
  const post = { content: 'Hello world', status: 'scheduled' }

  const result = await schedulePublish(post, 0)

  assert.equal(result.status, 'published', 'should mark post as published')
  assert.ok(result.publishedAt instanceof Date, 'should set publishedAt timestamp')

  t.diagnostic('Immediate publish works correctly')
})

// 🧪 Test 2 – Delayed publish
test('E3.1 - Write and Schedule Posts (delayed publish)', async (t) => {
  const post = { content: 'Scheduled post', status: 'scheduled' }

  const start = Date.now()
  const delay = 200 // 200ms delay

  const result = await schedulePublish(post, delay)
  const elapsed = Date.now() - start

  assert.equal(result.status, 'published', 'should mark post as published after delay')
  assert.ok(elapsed >= delay, 'should wait at least the delay time before publishing')

  t.diagnostic(`Post published after ~${elapsed}ms delay`)
})

// 🧪 Test 3 – Already published post
test('E3.1 - Write and Schedule Posts (already published)', async (t) => {
  const post = { content: 'Done post', status: 'published', publishedAt: new Date() }

  const result = await schedulePublish(post, 0)

  assert.equal(result.status, 'published', 'should remain published')
  assert.ok(result.publishedAt instanceof Date, 'should retain publishedAt timestamp')

  t.diagnostic('Already published posts remain unchanged')
})
