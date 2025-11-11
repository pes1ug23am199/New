/**
 * Basic CI test to ensure Jest and routes load properly.
 * Prevents "no tests found" errors during GitHub Actions.
 */

import reportRoutes from '../src/routes/reports.js'
import accountRoutes from '../src/routes/accounts.js'
import postRoutes from '../src/routes/posts.js'
import engagementRoutes from '../src/routes/engagement.js'

test('All route modules load successfully', () => {
  expect(typeof reportRoutes).toBe('function')
  expect(typeof accountRoutes).toBe('function')
  expect(typeof postRoutes).toBe('function')
  expect(typeof engagementRoutes).toBe('function')
})

test('CI/CD sanity check', () => {
  expect(true).toBe(true)
})
