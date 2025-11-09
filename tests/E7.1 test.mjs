import assert from 'assert'
import express from 'express'
import supertest from 'supertest'
import { performance } from 'perf_hooks'

// --- Import your backend entry ---
import app from '../server/src/index.js'

// 🧪 --- FRONTEND TEST (Static validation) ---
import React from 'react'
import { renderToString } from 'react-dom/server'
import PerformanceHint from '../client/src/components/E7_1_PerformanceHint.jsx'

// --- Mock dynamic import for lazy-loaded HeavyInfo ---
import { Suspense } from 'react'

async function testFrontendPerformance() {
  console.log('🧩 Testing Frontend: E7.1 Quick Page Loading')

  const start = performance.now()
  const html = renderToString(
    <Suspense fallback={<div>Loading...</div>}>
      <PerformanceHint />
    </Suspense>
  )
  const end = performance.now()

  assert.ok(html.includes('Quick Page Loading'), 'Should render title text')
  assert.ok(html.includes('production mode'), 'Should mention production optimization')

  const renderTime = end - start
  console.log(`⚡ Render time: ${renderTime.toFixed(2)} ms`)
  assert.ok(renderTime < 100, 'Component should render fast (<100ms)')
  console.log('✅ Frontend component rendered efficiently.')
}

// 🧪 --- BACKEND TEST ---
async function testBackendPerformance() {
  console.log('🧩 Testing Backend: API responsiveness')

  const request = supertest(app)

  const start = performance.now()
  const res = await request.get('/')
  const end = performance.now()

  assert.strictEqual(res.status, 200, 'Root API should return 200 OK')
  assert.ok(res.body.ok, 'Response should include ok: true')
  assert.strictEqual(res.body.name, 'SMM API', 'Should return correct API name')

  const responseTime = end - start
  console.log(`⚡ API response time: ${responseTime.toFixed(2)} ms`)
  assert.ok(responseTime < 300, 'API should respond fast (<300ms)')
  console.log('✅ Backend responded quickly and correctly.')
}

// --- MAIN RUNNER ---
async function runTests() {
  console.log('🚀 Running E7.1 Quick Page Loading Tests...')
  try {
    await testFrontendPerformance()
    await testBackendPerformance()
    console.log('🎉 All E7.1 Quick Page Loading tests passed successfully!')
    process.exit(0)
  } catch (err) {
    console.error('❌ Test failed:', err.message)
    process.exit(1)
  }
}

runTests()
