import express from 'express'
import { requireAuth } from '../middleware/auth.js'
import Message from '../models/Message.js'

const router = express.Router()

router.get('/summary', requireAuth, async (req, res) => {
  const likes = 10 + Math.floor(Math.random() * 100)
  const comments = 5 + Math.floor(Math.random() * 50)
  const shares = 1 + Math.floor(Math.random() * 20)
  res.json({ likes, comments, shares })
})

router.get('/inbox', requireAuth, async (req, res) => {
  const msgs = await Message.find({ userId: req.user.sub }).sort({ createdAt: -1 }).limit(100)
  res.json({ messages: msgs })
})

router.post('/reply', requireAuth, async (req, res) => {
  const { provider, threadId, text } = req.body
  const msg = await Message.create({ userId: req.user.sub, provider, threadId, text, direction: 'out' })
  res.json({ ok: true, message: msg })
})

export default router
