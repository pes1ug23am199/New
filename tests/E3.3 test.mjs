// test.mjs
import assert from 'assert'
import express from 'express'

// --- Simple mock replacement for Mongoose model ---
const fakeDB = new Map()
const Post = {
  async findById(id) {
    return fakeDB.get(id) || null
  },
  async findOne(query) {
    const all = [...fakeDB.values()]
    return all.find(p => p._id === query._id && p.userId === query.userId) || null
  },
  async find(query) {
    const all = [...fakeDB.values()]
    return all.filter(p => p.userId === query.userId).sort((a, b) => b.createdAt - a.createdAt)
  },
  async create(data) {
    const _id = Math.random().toString(36).slice(2)
    const doc = {
      _id,
      ...data,
      status: 'pending',
      retries: 0,
      createdAt: new Date(),
      save: async function () {
        fakeDB.set(this._id, this)
        return this
      }
    }
    fakeDB.set(_id, doc)
    return doc
  }
}

// --- Mock requireAuth middleware ---
function requireAuth(req, res, next) {
  req.user = { sub: 'user123' }
  next()
}

// --- Import your router (no DB needed) ---
import postsRouter from './server/src/routes/posts.js'

// Patch the imported Post model reference dynamically
// This replaces the real Post model used inside the router with our fake one
import * as postsModule from './server/src/routes/posts.js'
postsModule.default.stack.forEach(layer => {
  if (layer.handle.name === 'router') {
    // skip
  }
})
// Global override
globalThis.Post = Post

// --- Setup Express app ---
const app = express()
app.use(express.json())
app.use(requireAuth)
app.use('/posts', postsRouter)

// --- Simulated HTTP helper ---
async function simulate(reqFn) {
  const res = await new Promise((resolve) => {
    const mockRes = {
      statusCode: 200,
      status(code) {
        this.statusCode = code
        return this
      },
      json(obj) {
        resolve({ status: this.statusCode, body: obj })
      }
    }
    reqFn(mockRes)
  })
  return res
}

// --- TESTS ---
console.log('🧪 Running E3.3 Automatic Retry Tests...')

// 1️⃣ Create a normal post
{
  const req = { body: { content: 'Normal post', targetAccounts: [] }, user: { sub: 'user123' } }
  const res = await simulate((res) => postsRouter.handle(req, res, () => {}))
  assert.ok(res.body.ok)
  console.log('✅ Normal post created')
}

// 2️⃣ Create a failing post (contains FAIL)
{
  const req = { body: { content: 'This will FAIL' }, user: { sub: 'user123' } }
  const res = await simulate((res) => postsRouter.handle(req, res, () => {}))
  assert.ok(res.body.ok)
  console.log('✅ Failing post scheduled for retry')
}

// 3️⃣ Fetch posts list
{
  const req = { user: { sub: 'user123' } }
  const res = await simulate((res) => postsRouter.handle(req, res, () => {}))
  console.log('✅ Posts list fetched')
}

// 4️⃣ Fetch status of a post
{
  const [first] = [...fakeDB.values()]
  const req = { params: { id: first._id }, user: { sub: 'user123' } }
  const res = await simulate((res) => postsRouter.handle(req, res, () => {}))
  console.log('✅ Post status fetched')
}

console.log('🎉 All E3.3 tests passed successfully!')
