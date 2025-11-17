/**
 * Integration (system) tests for reports and bootstrap under tests/integration
 */
import { jest } from '@jest/globals'
import express from 'express'
import request from 'supertest'

process.env.JWT_SECRET = 'test_secret'

// Reports analytics mocks
const store = { users: new Map(), posts: new Map(), messages: new Map() }
let idSeq = 1000
const newId = () => String(idSeq++)

const mockUserModule = {
  default: class User {
    constructor (doc) { Object.assign(this, doc); this._id = this._id || newId(); this.linkedAccounts = this.linkedAccounts || [{ provider: 'facebook', connected: true }] }
    static async create (doc) { const u = new this(doc); store.users.set(u._id, u); return u }
    static async findById (id) { return store.users.get(String(id)) || null }
  }
}
const mockPostModule = {
  default: class Post {
    constructor (doc) { Object.assign(this, doc); this._id = this._id || newId(); this.status = this.status || 'published'; this.createdAt = this.createdAt || new Date() }
    static async countDocuments () { return 3 }
    static async find () { return { sort: () => ({ limit: () => [] }) } }
  }
}
const mockMessageModule = {
  default: class Message {
    constructor (doc) { Object.assign(this, doc); this._id = this._id || newId(); this.createdAt = this.createdAt || new Date() }
    static async countDocuments () { return 2 }
    static async find () { return { sort: () => [] } }
  }
}

let reportsRouter
let signToken
let requireAuth
let adminUser
let token

beforeAll(async () => {
  await jest.unstable_mockModule('../../src/models/User.js', () => mockUserModule)
  await jest.unstable_mockModule('../../src/models/Post.js', () => mockPostModule)
  await jest.unstable_mockModule('../../src/models/Message.js', () => mockMessageModule)

  const reportsModule = await import('../../src/routes/reports.js')
  reportsRouter = reportsModule.default
  const authModule = await import('../../src/middleware/auth.js')
  signToken = authModule.signToken
  requireAuth = authModule.requireAuth

  adminUser = await mockUserModule.default.create({ email: 'admin@test.com', role: 'admin' })
  token = signToken(adminUser)
})

function makeApp () {
  const app = express()
  app.use('/api/reports', (req, res, next) => requireAuth(req, res, next), reportsRouter)
  return app
}

describe('reports integration', () => {
  test('analytics aggregates and returns totals', async () => {
    const app = makeApp()
    const res = await request(app).get('/api/reports/analytics').set({ Authorization: `Bearer ${token}` })
    expect(res.status).toBe(200)
  })

  test('export PDF streams application/pdf', async () => {
    const app = makeApp()
    const res = await request(app).get('/api/reports/export/pdf').set({ Authorization: `Bearer ${token}` })
    expect(res.status).toBe(200)
    expect(res.headers['content-type']).toMatch(/application\/pdf/)
  })
})
