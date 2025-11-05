import assert from 'assert'
import express from 'express'

function requireAuth(req, res, next) {
  req.user = { sub: 'user123' } // Simulated authenticated user
  next()
}

// --- Import the E4.1 router ---
import engagementRouter from './server/src/routes/engagement.js'

// --- Setup Express app ---
const app = express()
app.use(express.json())
app.use(requireAuth)
app.use('/engagement', engagementRouter)

// --- Helper: simulate request ---
async function simulate(reqFn) {
  return await new Promise((resolve) => {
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
}

// --- TESTS ---
console.log('🧪 Running E4.1 See Likes and Comments Tests...')

// 1️⃣ Fetch engagement summary
{
  const req = { user: { sub: 'user123' } }
  const res = await simulate((res) => engagementRouter.handle(req, res, () => {}))
  assert.strictEqual(res.status, 200, 'Should return 200 OK')

  const { likes, comments, shares } = res.body
  assert.ok(typeof likes === 'number', 'Likes should be a number')
  assert.ok(typeof comments === 'number', 'Comments should be a number')
  assert.ok(typeof shares === 'number', 'Shares should be a number')

  console.log(`✅ Summary fetched: Likes=${likes}, Comments=${comments}, Shares=${shares}`)
}

// 2️⃣ Validate random ranges (sanity check)
{
  const req = { user: { sub: 'user123' } }
  const res = await simulate((res) => engagementRouter.handle(req, res, () => {}))
  const { likes, comments, shares } = res.body
  assert.ok(likes >= 10 && likes <= 110, 'Likes should be within mock range')
  assert.ok(comments >= 5 && comments <= 55, 'Comments should be within mock range')
  assert.ok(shares >= 1 && shares <= 21, 'Shares should be within mock range')
  console.log('✅ Summary values are within expected mock range')
}

// 3️⃣ Check authentication middleware is called
{
  let authCalled = false
  const mockRequireAuth = (req, res, next) => {
    authCalled = true
    next()
  }

  const testApp = express()
  testApp.use(express.json())
  testApp.use(mockRequireAuth)
  testApp.use('/engagement', engagementRouter)

  const req = { user: { sub: 'user123' } }
  const res = await simulate((res) => engagementRouter.handle(req, res, () => {}))
  assert.ok(authCalled, 'Authentication middleware should be called')
  console.log('✅ Authentication middleware verified')
}

console.log('🎉 All E4.1 tests passed successfully!')
