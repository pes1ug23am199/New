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

export default router
