import assert from 'assert'
import React from 'react'
import { renderToString } from 'react-dom/server'

// --- Component Under Test ---
function SecureBadge() {
  const secure = typeof window !== 'undefined'
    ? window.location.protocol === 'https:'
    : true // assume HTTPS in server render for testing
  return (
    <div className="card">
      <span className="badge">
        E6.1 Secure Connection: {secure ? 'HTTPS' : 'HTTP (dev)'}
      </span>
    </div>
  )
}

// --- Mock Browser Environment ---
function simulateProtocolRender(protocol) {
  global.window = { location: { protocol } }
  const html = renderToString(<SecureBadge />)
  delete global.window
  return html
}

// --- Tests ---
async function runTests() {
  try {
    console.log('🧪 Running E6.1 Secure Website Connection tests...')

    // 1️⃣ HTTPS mode
    {
      const html = simulateProtocolRender('https:')
      assert.match(html, /HTTPS/, 'Should display HTTPS when using https protocol')
      console.log('✅ HTTPS mode detected correctly')
    }

    // 2️⃣ HTTP (dev) mode
    {
      const html = simulateProtocolRender('http:')
      assert.match(html, /HTTP \(dev\)/, 'Should display HTTP (dev) when using http protocol')
      console.log('✅ HTTP (dev) mode detected correctly')
    }

    console.log('🎉 All E6.1 Secure Website Connection tests passed successfully!')
    process.exit(0)
  } catch (err) {
    console.error('❌ Test failed:', err.message)
    process.exit(1)
  }
}

runTests()
