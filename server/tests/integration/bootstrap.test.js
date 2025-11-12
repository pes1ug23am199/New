/**
 * Bootstrap integration test for index.js under tests/integration
 */
import { jest } from '@jest/globals'

process.env.PORT = '0'

// Mock DB connect
await jest.unstable_mockModule('../../src/config/db.js', () => ({ connectDB: async () => ({ readyState: 1 }) }))

// Mock express factory with attached helpers
const listenMock = jest.fn((port, cb) => { if (cb) cb() })
const appMock = { use: jest.fn(), get: jest.fn(), listen: listenMock }
const expressDefault = () => appMock
expressDefault.json = () => (req,_res,next)=>next()
expressDefault.Router = () => ({ use: jest.fn(), get: jest.fn(), post: jest.fn(), delete: jest.fn() })
expressDefault.static = () => (req,_res,next)=>next()
await jest.unstable_mockModule('express', () => ({ default: expressDefault }))

const { default: app } = await import('../../src/index.js')

test('index initializes app and listen', () => {
  expect(app).toBeTruthy()
  expect(listenMock).toHaveBeenCalled()
})
