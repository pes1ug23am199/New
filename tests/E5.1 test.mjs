import assert from 'assert'
import express from 'express'
import bodyParser from 'body-parser'

// --- Mock Data ---
let mockPosts = [
  { _id: 'p1', userId: 'user123', likes: 10, comments: 5, shares: 2 },
  { _id: 'p2', userId: 'user123', likes: 4, comments: 0, shares: 1 },
  { _id: 'p3', userId: 'user456', likes: 20, comments: 2, shares: 4 }
]

// --- Mock Auth Middleware ---
function requireAuth(req, res, next) {
  req.user = { sub: 'user123' }
  next()
}

// --- Mock Analytics Router ---
const analyticsRouter = express.Router()
analyticsRouter.use(bodyParser.json())

analyticsRouter.get('/analytics', requireAuth, async (req, res) => {
  const userPosts = mockPosts.filter(p => p.userId === req.user.sub)
  if (!userPosts.length)
    return res.status(404).json({ ok: false, error: 'No posts found' })

  const totals = userPosts.reduce(
    (acc, p) => ({
      likes: acc.likes + p.likes,
      comments: acc.comments + p.comments,
      shares: acc.shares + p.shares
    }),
    { likes: 0, comments: 0, shares: 0 }
  )

  res.json({ ok: true, totalPosts: userPosts.length, totals })
})

// --- Helper: simulate a request ---
async function simulate(reqOpts) {
  return new Promise(resolve => {
    const req = { ...reqOpts }
    const res = {
      statusCode: 200,
      status(code) { this.statusCode = code; return this },
      json(obj) { resolve({ status: this.statusCode, body: obj }) }
    }
    analyticsRouter.handle(req, res, () => {})
  })
}

// --- Tests ---
async function runTests() {
  try {
    console.log('🧪 Running E5.1 See Post Performance Tests...')

    // 1️⃣ Get analytics successfully
    {
      const res = await simulate({
        method: 'GET',
        url: '/analytics',
        user: { sub: 'user123' }
      })
      assert.strictEqual(res.status, 200, 'Should return 200 OK')
      assert.strictEqual(res.body.ok, true, 'Analytics fetch should succeed')
      assert.strictEqual(res.body.totalPosts, 2, 'Should have 2 posts for user123')
      assert.strictEqual(res.body.totals.likes, 14, 'Total likes should equal 14')
      console.log('✅ Analytics returned correct totals')
    }

    // 2️⃣ Nonexistent user should get 404
    {
      const res = await simulate({
        method: 'GET',
        url: '/analytics',
        user: { sub: 'user999' }
      })
      assert.strictEqual(res.status, 404, 'Should return 404 if no posts found')
      assert.strictEqual(res.body.ok, false, 'Response should indicate failure')
      console.log('✅ No posts handled properly for unknown user')
    }

    console.log('🎉 All E5.1 Analytics tests passed successfully!')
    process.exit(0)
  } catch (err) {
    console.error('❌ Test failed:', err.message)
    process.exit(1)
  }
}

runTests()
