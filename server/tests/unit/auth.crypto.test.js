/**
 * Unit tests (auth + crypto) — colocated under tests/unit
 */
import { jest } from '@jest/globals'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'
import { signToken, requireAuth, requireRole, verifyPassword } from '../../src/middleware/auth.js'
import { encrypt, decrypt } from '../../src/utils/crypto.js'

process.env.JWT_SECRET = 'test_secret'

function makeRes () {
  const res = { status: jest.fn().mockReturnThis(), json: jest.fn() }
  return res
}

describe('auth middleware', () => {
  test('signToken embeds user id and role', () => {
    const token = signToken({ _id: 'user123', role: 'admin' })
    const payload = jwt.verify(token, process.env.JWT_SECRET)
    expect(payload.sub).toBe('user123')
    expect(payload.role).toBe('admin')
  })

  test('requireAuth rejects when no token', () => {
    const req = { headers: {} }
    const res = makeRes()
    const next = jest.fn()
    requireAuth(req, res, next)
    expect(res.status).toHaveBeenCalledWith(401)
    expect(res.json).toHaveBeenCalledWith({ error: 'No token' })
    expect(next).not.toHaveBeenCalled()
  })

  test('requireAuth accepts valid token and populates req.user', () => {
    const token = signToken({ _id: 'abc', role: 'editor' })
    const req = { headers: { authorization: `Bearer ${token}` } }
    const res = makeRes()
    const next = jest.fn()
    requireAuth(req, res, next)
    expect(next).toHaveBeenCalled()
    expect(req.user.sub).toBe('abc')
    expect(req.user.role).toBe('editor')
  })

  test('requireAuth rejects invalid token', () => {
    const req = { headers: { authorization: 'Bearer not-a-real-token' } }
    const res = makeRes()
    const next = jest.fn()
    requireAuth(req, res, next)
    expect(res.status).toHaveBeenCalledWith(401)
    expect(res.json).toHaveBeenCalledWith({ error: 'Invalid token' })
    expect(next).not.toHaveBeenCalled()
  })

  test('requireRole blocks unauthorized roles', () => {
    const mw = requireRole('admin')
    const req = { user: { role: 'editor' } }
    const res = makeRes()
    const next = jest.fn()
    mw(req, res, next)
    expect(res.status).toHaveBeenCalledWith(403)
    expect(res.json).toHaveBeenCalledWith({ error: 'Forbidden' })
    expect(next).not.toHaveBeenCalled()
  })

  test('requireRole allows authorized roles', () => {
    const mw = requireRole('admin')
    const req = { user: { role: 'admin' } }
    const res = makeRes()
    const next = jest.fn()
    mw(req, res, next)
    expect(next).toHaveBeenCalled()
  })
})

describe('verifyPassword + crypto', () => {
  test('verifyPassword true and false cases', async () => {
    const password = 'S3cret!'
    const passwordHash = await bcrypt.hash(password, 10)
    const user = { passwordHash }
    await expect(verifyPassword(user, password)).resolves.toBe(true)
    await expect(verifyPassword(user, 'wrong')).resolves.toBe(false)
  })

  test('encrypt/decrypt roundtrip and invalid input', () => {
    const secret = 'plain-text-value'
    const enc = encrypt(secret)
    expect(typeof enc).toBe('string')
    const dec = decrypt(enc)
    expect(dec).toBe(secret)
    expect(decrypt('')).toBe('')
    expect(() => decrypt('not:hex')).toThrow()
  })
})
