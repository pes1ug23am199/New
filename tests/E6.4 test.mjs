import assert from 'assert'
import mongoose from 'mongoose'
import express from 'express'
import supertest from 'supertest'
import jwt from 'jsonwebtoken'
import * as authMiddleware from '../server/src/middleware/auth.js' // ✅ Mock target
import AuditLog from '../server/src/models/AuditLog.js'

// --- Mock Middlewares ---
function mockRequireAuth(req, res, next) {
  const auth = req.headers.authorization
  if (!auth) return res.status(401).json({ error: 'No token' })
  try {
    const token = auth.split(' ')[1]
    req.user = jwt.verify(token, 'testsecret')
    next()
  } catch {
    res.status(401).json({ error: 'Invalid token' })
  }
}

function mockRequireRole(role) {
  return (req, res, next) => {
    if (!req.user || req.user.role !== role) {
      return res.status(403).json({ error: 'Forbidden: Admins only' })
    }
    next()
  }
}

// ✅ Override real auth middlewares before importing router
authMiddleware.requireAuth = mockRequireAuth
authMiddleware.requireRole = mockRequireRole

import securityRouter from '../server/src/routes/security.js'

async function runTests() {
  console.log('🧪 Running E6.4 Keep a Record of Security Events Tests...')

  try {
    // --- Connect to test DB ---
    await mongoose.connect('mongodb://127.0.0.1:27017/e64_test', {
      serverSelectionTimeoutMS: 1000
    }).catch(() => console.log('⚠️ Local Mongo not required for logic validation'))

    // --- Clear old logs ---
    await AuditLog.deleteMany({})

    // --- Create sample logs ---
    await AuditLog.create([
      { action: 'User Login', at: new Date() },
      { action: 'Password Change', at: new Date() }
    ])

    // --- Mock Express app ---
    const app = express()
    app.use(express.json())
    app.use('/security', securityRouter)

    const request = supertest(app)

    // --- Create test tokens ---
    const adminToken = jwt.sign({ sub: 'admin1', role: 'admin' }, 'testsecret')
    const userToken = jwt.sign({ sub: 'user1', role: 'user' }, 'testsecret')

    // 1️⃣ Non-admin cannot access logs
    const resUser = await request
      .get('/security/logs')
      .set('Authorization', `Bearer ${userToken}`)
    assert.strictEqual(resUser.status, 403, 'Non-admin should be forbidden')
    assert.match(resUser.body.error, /admin/i, 'Should mention admin restriction')

    // 2️⃣ Admin can access logs
    const resAdmin = await request
      .get('/security/logs')
      .set('Authorization', `Bearer ${adminToken}`)
    assert.strictEqual(resAdmin.status, 200, 'Admin should get 200 OK')
    assert.ok(Array.isArray(resAdmin.body.logs), 'Logs should be an array')
    assert.ok(resAdmin.body.logs.length >= 2, 'At least 2 logs returned')

    // 3️⃣ Validate log structure
    const log = resAdmin.body.logs[0]
    assert.ok(log._id, 'Log must have _id')
    assert.ok(log.action, 'Log must have action')
    assert.ok(log.at, 'Log must have timestamp')

    console.log('✅ Admin can access logs; non-admins are blocked; logs structured correctly.')

    // 4️⃣ Optional: Check /security/health endpoint
    const resHealth = await request.get('/security/health')
    assert.strictEqual(resHealth.status, 200, '/health should return 200 OK')
    assert.strictEqual(resHealth.body.status, 'ok', '/health JSON should include status: ok')

    console.log('✅ /security/health endpoint responded correctly.')
    console.log('🎉 All E6.4 Keep a Record of Security Events tests passed successfully!')
    process.exit(0)
  } catch (err) {
    console.error('❌ Test failed:', err.message)
    process.exit(1)
  } finally {
    await mongoose.disconnect().catch(() => {})
  }
}

runTests()
