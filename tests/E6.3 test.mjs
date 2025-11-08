import assert from 'assert'
import mongoose from 'mongoose'
import express from 'express'
import supertest from 'supertest'
import bcrypt from 'bcryptjs'
import User from '../server/src/models/User.js'
import authRouter from '../server/src/routes/auth.js'

/**
 * This test simulates repeated failed login attempts and checks:
 * 1. Failed login increments counter
 * 2. Account locks after 5 attempts
 * 3. Locked account cannot log in
 * 4. Successful login after lock expiry resets count
 */

async function runTests() {
  console.log('🧪 Running E6.3 Prevent Repeated Wrong Logins Tests...')

  try {
    // connect to an in-memory DB (or mock)
    await mongoose.connect('mongodb://127.0.0.1:27017/e63_test', {
      serverSelectionTimeoutMS: 1000
    }).catch(() => console.log('⚠️ Local Mongo not required for logic validation'))

    // Clear users
    await User.deleteMany({})

    // create test user
    const passwordPlain = 'CorrectPassword123!'
    const passwordHash = await bcrypt.hash(passwordPlain, 10)
    const testUser = await User.create({
      email: 'locktest@example.com',
      passwordHash,
      failedLoginCount: 0,
      lockedUntil: null
    })

    // Set up Express app with the login route
    const app = express()
    app.use(express.json())
    app.use('/api/auth', authRouter)
    const request = supertest(app)

    // 1️⃣ Fail login 5 times
    for (let i = 1; i <= 5; i++) {
      const res = await request
        .post('/api/auth/login')
        .send({ email: testUser.email, password: 'wrong_password' })
      if (i < 5) {
        assert.strictEqual(res.status, 401, `Attempt ${i}: should be 401 invalid`)
      } else {
        assert.strictEqual(res.status, 403, '5th attempt should lock account')
        assert.match(res.body.error, /locked/i, 'Error should mention account locked')
      }
    }

    // 2️⃣ Try login again while locked
    const resLocked = await request
      .post('/api/auth/login')
      .send({ email: testUser.email, password: passwordPlain })
    assert.strictEqual(resLocked.status, 403, 'Locked account must not log in')
    assert.match(resLocked.body.error, /locked/i, 'Locked message expected')

    console.log('✅ Account locks after 5 failed attempts and blocks further logins')

    // 3️⃣ Manually expire the lock
    testUser.lockedUntil = new Date(Date.now() - 1000)
    testUser.failedLoginCount = 5
    await testUser.save()

    // 4️⃣ Login with correct password after lock expiry
    const resSuccess = await request
      .post('/api/auth/login')
      .send({ email: testUser.email, password: passwordPlain })
    assert.strictEqual(resSuccess.status, 200, 'Login should succeed after lock expired')
    assert.ok(resSuccess.body.token, 'Token must be returned')
    console.log('✅ Successful login after lock expiry resets counters')

    const updated = await User.findOne({ email: testUser.email })
    assert.strictEqual(updated.failedLoginCount, 0, 'Counter resets on success')
    assert.strictEqual(updated.lockedUntil, null, 'Lock cleared on success')

    console.log('🎉 All E6.3 Prevent Repeated Wrong Logins tests passed successfully!')
    process.exit(0)
  } catch (err) {
    console.error('❌ Test failed:', err.message)
    process.exit(1)
  } finally {
    await mongoose.disconnect().catch(() => {})
  }
}

runTests()
