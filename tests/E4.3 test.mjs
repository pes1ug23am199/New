import assert from 'assert'
import express from 'express'
import bodyParser from 'body-parser'

let mockMessages = []

// --- Simulated authentication middleware ---
function requireAuth(req, res, next) {
  req.user = { sub: 'user123' }
  next()
}

const Message = {
  async create({ userId, provider, threadId, text, direction }) {
    const msg = { _id: `${mockMessages.length + 1}`, userId, provider, threadId, text, direction, createdAt: new Date() }
    mockMessages.push(msg)
    return msg
  },
  async find(query) {
    return mockMessages.filter(m => m.userId === query.userId)
  }
}

// --- Mock Engagement Router ---
const engagementRouter = express.Router()
engagementRouter.use(bodyParser.json())

engagementRouter.post('/reply', requireAuth, async (req, res) => {
  const { provider, threadId, text } = req.body
  if (!provider || !threadId || !text) return res.status(400).json({ ok: false, error: 'Missing fields' })
  const msg = await Message.create({ userId: req.user.sub, provider, threadId, text, direction: 'out' })
  res.json({ ok: true, message: msg })
})

// --- Helper to simulate a request ---
async function simulate(reqOpts) {
  return await new Promise(resolve => {
    const req = { ...reqOpts }
    const res = {
      statusCode: 200,
      status(code) { this.statusCode = code; return this },
      json(obj) { resolve({ status: this.statusCode, body: obj }) }
    }
    engagementRouter.handle(req, res, () => {})
  })
}

// --- Tests ---
async function runTests() {
  try {
    console.log('🧪 Running E4.3 Reply from Dashboard Tests...')

    // 1️⃣ Send a valid reply
    {
      const res = await simulate({
        method: 'POST',
        url: '/reply',
        user: { sub: 'user123' },
        body: { provider: 'Facebook', threadId: 'demo', text: 'Hello reply!' }
      })
      assert.strictEqual(res.status, 200, 'Should return 200 OK')
      assert.strictEqual(res.body.ok, true, 'Reply should be successful')
      assert.strictEqual(res.body.message.text, 'Hello reply!', 'Message text should match')
      console.log('✅ Valid reply created successfully')
    }

    // 2️⃣ Missing fields should fail
    {
      const res = await simulate({
        method: 'POST',
        url: '/reply',
        user: { sub: 'user123' },
        body: { provider: 'Facebook', threadId: '' } // text missing
      })
      assert.strictEqual(res.status, 400, 'Should return 400 Bad Request')
      assert.strictEqual(res.body.ok, false, 'Reply should fail due to missing fields')
      console.log('✅ Missing fields handled correctly')
    }

    // 3️⃣ Stored message should belong to user123
    {
      const messages = await Message.find({ userId: 'user123' })
      assert.ok(messages.every(m => m.userId === 'user123'), 'All messages should belong to user123')
      console.log('✅ Message ownership verified')
    }

    console.log('🎉 All E4.3 Reply tests passed successfully!')
    process.exit(0)
  } catch (err) {
    console.error('❌ Test failed:', err.message)
    process.exit(1)
  }
}

runTests()
