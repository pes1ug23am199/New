import express from 'express'
import bcrypt from 'bcryptjs'
import User from '../models/User.js'
import AuditLog from '../models/AuditLog.js'
import { signToken } from '../middleware/auth.js'

const router = express.Router()

router.post('/signup', async (req, res) => {
  const { email, password, role } = req.body
  if (!email || !password) return res.status(400).json({ error: 'email & password required' })
  const exists = await User.findOne({ email })
  if (exists) return res.status(400).json({ error: 'user exists' })
  const passwordHash = await bcrypt.hash(password, 10)
  const user = await User.create({ email, passwordHash, role: role || 'editor' })
  await AuditLog.create({ userId: user._id, action: 'signup', meta: { email } })
  return res.json({ ok: true })
})

router.post('/oauth', async (req, res) => {
  const { email, provider } = req.body
  if (!email || !provider) return res.status(400).json({ error: 'email & provider required' })
  let user = await User.findOne({ email })
  if (!user) user = await User.create({ email, passwordHash: '', role: 'editor' })
  await AuditLog.create({ userId: user._id, action: 'oauth_login', meta: { provider } })
  const token = signToken(user)
  res.json({ token })
})

router.post('/login', async (req, res) => {
  const { email, password } = req.body
  const user = await User.findOne({ email })
  if (!user) return res.status(401).json({ error: 'Invalid credentials' })
  const now = new Date()
  if (user.lockedUntil && user.lockedUntil > now) {
    return res.status(423).json({ error: 'Account locked. Try later.' })
  }
  const ok = await bcrypt.compare(password || '', user.passwordHash || '')
  if (!ok) {
    user.failedLoginCount = (user.failedLoginCount || 0) + 1
    if (user.failedLoginCount >= 5) {
      user.lockedUntil = new Date(Date.now() + 15 * 60 * 1000) // 15m
      await AuditLog.create({ userId: user._id, action: 'lockout', meta: {} })
    }
    await user.save()
    return res.status(401).json({ error: 'Invalid credentials' })
  }
  user.failedLoginCount = 0
  user.lockedUntil = null
  const otp = String(Math.floor(100000 + Math.random() * 900000))
  user.otpCode = otp
  user.otpExpires = new Date(Date.now() + 10 * 60 * 1000)
  await user.save()
  console.log(`[OTP] for ${email}: ${otp}`)
  await AuditLog.create({ userId: user._id, action: 'otp_sent', meta: {} })
  return res.json({ otpRequired: true })
})

router.post('/verify-otp', async (req, res) => {
  const { email, otp } = req.body
  const user = await User.findOne({ email })
  if (!user || !user.otpCode || !user.otpExpires) return res.status(401).json({ error: 'Invalid OTP' })
  if (user.otpCode !== otp || user.otpExpires < new Date()) return res.status(401).json({ error: 'Invalid OTP' })
  user.otpCode = null
  user.otpExpires = null
  await user.save()
  await AuditLog.create({ userId: user._id, action: 'login_success', meta: {} })
  const token = signToken(user)
  res.json({ token })
})

export default router
