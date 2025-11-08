import express from 'express'
import User from '../models/User.js'
import AuditLog from '../models/AuditLog.js'
import { signToken, verifyPassword } from '../middleware/auth.js'

const router = express.Router()

router.post('/login', async (req, res) => {
  const { email, password } = req.body
  const user = await User.findOne({ email })

  if (!user) {
    return res.status(401).json({ error: 'Invalid credentials' })
  }

  // ⛔ Check lockout
  if (user.lockedUntil && user.lockedUntil > Date.now()) {
    const minutesLeft = Math.ceil((user.lockedUntil - Date.now()) / 60000)
    return res.status(403).json({ error: `Account locked. Try again in ${minutesLeft} minute(s).` })
  }

  const valid = await verifyPassword(user, password)

  if (!valid) {
    user.failedLoginCount += 1

    // Lock after 5 failed attempts
    if (user.failedLoginCount >= 5) {
      user.lockedUntil = new Date(Date.now() + 15 * 60 * 1000) // 15 minutes
      await user.save()
      await AuditLog.create({ userId: user._id, action: 'account_locked', at: new Date() })
      return res.status(403).json({ error: 'Account locked for 15 minutes due to too many failed attempts.' })
    }

    await user.save()
    await AuditLog.create({ userId: user._id, action: 'login_failed', at: new Date() })
    return res.status(401).json({ error: 'Invalid credentials' })
  }

  // ✅ Successful login: reset counters
  user.failedLoginCount = 0
  user.lockedUntil = null
  await user.save()

  await AuditLog.create({ userId: user._id, action: 'login_success', at: new Date() })

  const token = signToken(user)
  res.json({ token })
})

export default router
