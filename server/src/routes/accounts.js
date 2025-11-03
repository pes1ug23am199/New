import express from 'express'
import { requireAuth } from '../middleware/auth.js'
import User from '../models/User.js'
import { encrypt } from '../utils/crypto.js'

const router = express.Router()

router.post('/link', requireAuth, async (req, res) => {
  const { provider, username, accessToken, refreshToken } = req.body
  if (!provider || !accessToken) return res.status(400).json({ error: 'provider & accessToken required' })
  const user = await User.findById(req.user.sub)
  const encAT = encrypt(accessToken)
  const encRT = refreshToken ? encrypt(refreshToken) : null
  const idx = (user.linkedAccounts || []).findIndex(a => a.provider === provider)
  const rec = { provider, username, accessTokenEnc: encAT, refreshTokenEnc: encRT, connected: true, lastSync: new Date() }
  if (idx >= 0) user.linkedAccounts[idx] = rec
  else user.linkedAccounts.push(rec)
  await user.save()
  res.json({ ok: true })
})

router.get('/summary', requireAuth, async (req, res) => {
  const user = await User.findById(req.user.sub)
  const accounts = user.linkedAccounts || []
  const posts = Math.floor(Math.random() * 50)
  const messages = Math.floor(Math.random() * 20)
  const followers = 100 + Math.floor(Math.random() * 1000)
  res.json({ accounts: accounts.map(a => ({ provider: a.provider, connected: a.connected })), posts, messages, followers })
})

router.get('/status', requireAuth, async (req, res) => {
  const user = await User.findById(req.user.sub)
  const status = (user.linkedAccounts || []).map(a => ({ provider: a.provider, connected: !!a.connected }))
  res.json({ status })
})

export default router
