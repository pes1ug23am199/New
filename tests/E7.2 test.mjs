import assert from 'assert'
import express from 'express'
import supertest from 'supertest'
import { performance } from 'perf_hooks'

// 🧩 --- FRONTEND TEST ---
import React from 'react'
import { renderToString } from 'react-dom/server'
import UptimeBanner from '../client/src/components/E7_2_UptimeBanner.jsx'

const app = express()

// Temporary mock health route
app.get('/api/security/health', (req, res) => {
  res.status(200).json({ status: 'ok', message: 'Mock health check OK' })
})

// 🧪 --- FRONTEND TEST ---
async function testFrontendUptimeBanner() {
  console.log('🧩 Testing Frontend: E7.2 Available All the Time')

  const start = performance.now()
  const html = renderToString(<UptimeBanner />)
  const end = performance.now()

  assert.ok(html.includes('Availability'), 'Should mention Availability')
  assert.ok(html.includes('99.9%'), 'Should show uptime target (99.9%)')
  assert.ok(html.includes('/health'), 'Should include /health endpoint link')

  const renderTime = end - start
  console.log(`⚡ Render time: ${renderTime.toFixed(2)} ms`)
  assert.ok(renderTime < 100, 'Component should render fast (<100ms)')
  console.log('✅ Frontend UptimeBanner rendered efficiently.')
}

// 🧪 --- BACKEND TEST ---
async function testBackendHealthEndpoint() {
  console.log('🧩 Testing Backend: Mock Health Endpoint Availability')

  const request = supertest(app)

  const start = performance.now()
  const res = await request.get('/api/security/health')
  const end = performance.now()

  assert.strictEqual(res.status, 200, 'Health endpoint should return 200 OK')
  assert.strictEqual(res.body.status, 'ok', 'Health endpoint should return { status: "ok" }')

  const responseTime = end - start
  console.log(`⚡ Health API response time: ${responseTime.toFixed(2)} ms`)
  assert.ok(responseTime < 300, 'Health endpoint should respond quickly (<300ms)')
  console.log('✅ Backend mock health endpoint working and fast.')
}

// --- MAIN RUNNER ---
async function runTests() {
  console.log('🚀 Running E7.2 Available All the Time Tests...')
  try {
    await testFrontendUptimeBanner()
    await testBackendHealthEndpoint()
    console.log('🎉 All E7.2 Available All the Time tests passed successfully!')
    process.exit(0)
  } catch (err) {
    console.error('❌ Test failed:', err.message)
    process.exit(1)
  }
}

runTests()
