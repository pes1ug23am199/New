/**
 * Integration tests — colocated under tests/integration
 */
import { jest } from '@jest/globals'
import express from 'express'
import request from 'supertest'

process.env.JWT_SECRET = 'test_secret'
process.env.ENC_SECRET = '12345678901234567890123456789012'

// In-memory stores
const store = { users: new Map(), posts: new Map(), messages: new Map(), logs: [] }
let idSeq = 1
const newId = () => String(idSeq++)

// ESM model mocks
const mockUserModule = {
  default: class User {
    constructor(doc) { Object.assign(this, doc); this._id = this._id || newId(); this.linkedAccounts = this.linkedAccounts || [] }
    static async create(doc) { const u = new this(doc); store.users.set(u._id, u); return u }
    static async findOne(q) { for (const u of store.users.values()) if (q.email && u.email === q.email) return u; return null }
    static async findById(id) { return store.users.get(String(id)) || null }
    async save() { store.users.set(this._id, this); return this }
  }
}
const mockPostModule = {
  default: class Post {
    constructor(doc) { Object.assign(this, doc); this._id = this._id || newId(); this.status = this.status || 'scheduled'; this.retries = this.retries || 0; this.createdAt = this.createdAt || new Date() }
    static async create(doc) { const p = new this(doc); store.posts.set(p._id, p); return p }
    static async findById(id) { return store.posts.get(String(id)) || null }
    static find(query = {}) { const items = Array.from(store.posts.values()).filter(p => !query.userId || p.userId === query.userId); const sorted = items.sort((a,b)=>b.createdAt-a.createdAt); return { sort: () => ({ limit: () => sorted }) } }
    static findOne(q = {}) { return Array.from(store.posts.values()).find(p => (!q._id || p._id === String(q._id)) && (!q.userId || p.userId === q.userId)) || null }
    static async deleteOne({ _id }) { store.posts.delete(String(_id)); return { deletedCount: 1 } }
    static async countDocuments(q = {}) { let items = Array.from(store.posts.values()).filter(p => (!q.userId || p.userId === q.userId)); if (q.status) items = items.filter(p=>p.status===q.status); return items.length }
    async save() { store.posts.set(this._id, this); return this }
  }
}
const mockMessageModule = {
  default: class Message {
    constructor(doc) { Object.assign(this, doc); this._id = this._id || newId(); this.createdAt = this.createdAt || new Date() }
    static async create(doc) { const m = new this(doc); store.messages.set(m._id, m); return m }
    static find(q = {}) { const vals = Array.from(store.messages.values()).filter(m => (!q.userId || m.userId===q.userId)&&(!q.provider||m.provider===q.provider)&&(!q.direction||m.direction===q.direction)); return { sort: () => ({ limit: () => vals }), limit: () => vals } }
    static async countDocuments(q = {}) { return Array.from(store.messages.values()).filter(m => (!q.userId || m.userId===q.userId)&&(!q.provider||m.provider===q.provider)&&(!q.direction||m.direction===q.direction)).length }
  }
}
const mockAuditLogModule = { default: { create: async (doc) => { store.logs.push({ _id: newId(), ...doc }); return true } } }

// Apply mocks first
await jest.unstable_mockModule('../../src/models/User.js', () => mockUserModule)
await jest.unstable_mockModule('../../src/models/Post.js', () => mockPostModule)
await jest.unstable_mockModule('../../src/models/Message.js', () => mockMessageModule)
await jest.unstable_mockModule('../../src/models/AuditLog.js', () => mockAuditLogModule)

// Import routers and auth
const { default: authRouter } = await import('../../src/routes/auth.js')
const { default: accountsRouter } = await import('../../src/routes/accounts.js')
const { default: postsRouter } = await import('../../src/routes/posts.js')
const { default: engagementRouter } = await import('../../src/routes/engagement.js')
const { default: reportsRouter } = await import('../../src/routes/reports.js')
const { default: securityRouter } = await import('../../src/routes/security.js')
const { default: loginRouter } = await import('../../src/routes/login.js')
const { signToken, requireAuth } = await import('../../src/middleware/auth.js')

function makeApp() {
  const app = express()
  app.use(express.json())
  app.get('/', (_req, res) => res.json({ ok: true }))
  app.use('/api/auth', authRouter)
  app.use('/api/accounts', (req,res,next)=>requireAuth(req,res,next), accountsRouter)
  app.use('/api/posts', (req,res,next)=>requireAuth(req,res,next), postsRouter)
  app.use('/api/engagement', (req,res,next)=>requireAuth(req,res,next), engagementRouter)
  app.use('/api/reports', (req,res,next)=>requireAuth(req,res,next), reportsRouter)
  app.use('/api/security', securityRouter)
  app.use('/api/login', loginRouter)
  return app
}

function bearer(token) { return { Authorization: `Bearer ${token}` } }

// Seed user
const bcrypt = (await import('bcryptjs')).default
const seedUser = await mockUserModule.default.create({ email: 'u@test.com', passwordHash: await bcrypt.hash('pw', 10), role: 'admin' })
const token = signToken(seedUser)

describe('integration routes', () => {
  test('signup and oauth', async () => {
    const app = makeApp()
    const r1 = await request(app).post('/api/auth/signup').send({ email: 'new@test.com', password: 'abc' })
    expect(r1.status).toBe(200)
    const r2 = await request(app).post('/api/auth/oauth').send({ email: 'oauth@test.com', provider: 'google' })
    expect(r2.status).toBe(200)
    expect(typeof r2.body.token).toBe('string')
  })

  test('link account and dashboard summary', async () => {
    const app = makeApp()
    const r = await request(app).post('/api/accounts/link').set(bearer(token)).send({ provider:'facebook', username:'fb', accessToken:'at' })
    expect(r.status).toBe(200)
    const s = await request(app).get('/api/accounts/summary').set(bearer(token))
    expect(s.status).toBe(200)
  })

  test('post publish/retry/status', async () => {
    jest.useFakeTimers()
    const app = makeApp()
    const r = await request(app).post('/api/posts').set(bearer(token)).send({ content:'please FAIL once', mode:'now' })
    expect(r.status).toBe(200)
    const postId = r.body.post._id
    await jest.runOnlyPendingTimersAsync()
    await jest.runOnlyPendingTimersAsync()
    const st = await request(app).get(`/api/posts/status/${postId}`).set(bearer(token))
    expect(st.status).toBe(200)
    expect(['published','failed']).toContain(st.body.status)
    jest.useRealTimers()
  })

  test('engagement inbox and provider feed', async () => {
    const app = makeApp()
    const inbox = await request(app).get('/api/engagement/inbox').set(bearer(token))
    expect(inbox.status).toBe(200)
    const provider = await request(app).get('/api/engagement/provider/facebook').set(bearer(token))
    expect(provider.status).toBe(200)
  })

  test('reports CSV export', async () => {
    const app = makeApp()
    const res = await request(app).get('/api/reports/export/csv').set(bearer(token))
    expect(res.status).toBe(200)
    expect(res.headers['content-type']).toMatch(/text\/csv/)
  })

  test('login lockout after failures', async () => {
    const app = makeApp()
    await mockUserModule.default.create({ email: 'lock@test.com', passwordHash: await bcrypt.hash('correct', 10), failedLoginCount: 0, role: 'editor' })
    for (let i=0;i<4;i++) {
      const r = await request(app).post('/api/login/login').send({ email:'lock@test.com', password:'bad' })
      expect(r.status).toBe(401)
    }
    const last = await request(app).post('/api/login/login').send({ email:'lock@test.com', password:'bad' })
    expect(last.status).toBe(403)
  })
})
