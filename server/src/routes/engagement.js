import express from 'express'
import { requireAuth } from '../middleware/auth.js'
import Message from '../models/Message.js'
import Post from '../models/Post.js'
import User from '../models/User.js'

const router = express.Router()

// E4.1 Engagement metrics (computed per provider)
router.get('/summary', requireAuth, async (req, res) => {
  const user = await User.findById(req.user.sub)
  const providers = (user?.linkedAccounts || []).filter(a => a.connected).map(a => a.provider)
  const result = {}
  for (const p of providers) {
    const postsPublished = await Post.countDocuments({ userId: req.user.sub, status: 'published', $or: [{ targetAccounts: p }, { targetAccounts: { $exists: false } }] })
    const comments = await Message.countDocuments({ userId: req.user.sub, provider: p, direction: 'in' })
    const messages = await Message.countDocuments({ userId: req.user.sub, provider: p })
    result[p] = { postsPublished, comments, messages }
  }
  res.json({ providers: result })
})

// E4.2 Unified inbox (messages + published posts)
router.get('/inbox', requireAuth, async (req, res) => {
  const msgs = await Message.find({ userId: req.user.sub }).sort({ createdAt: -1 }).limit(100)
  const posts = await Post.find({ userId: req.user.sub, status: 'published' }).sort({ publishedAt: -1, createdAt: -1 }).limit(100)
  const postItems = []
  for (const post of posts) {
    const providers = post.targetAccounts?.length ? post.targetAccounts : ['general']
    for (const p of providers) {
      postItems.push({
        _id: `post-${post._id}-${p}`,
        provider: p,
        threadId: String(post._id),
        text: post.content,
        direction: 'post',
        createdAt: post.publishedAt || post.createdAt,
        mediaUrl: post.mediaUrl,
        type: 'post'
      })
    }
  }
  const messageItems = msgs.map(m => ({ ...m.toObject(), type: 'message' }))
  const combined = [...postItems, ...messageItems].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 200)
  res.json({ messages: combined })
})

// Per-provider feed (published posts + comments)
router.get('/provider/:provider', requireAuth, async (req, res) => {
  const provider = req.params.provider
  const posts = await Post.find({ userId: req.user.sub, status: 'published', $or: [{ targetAccounts: provider }, { targetAccounts: { $exists: false } }] }).sort({ publishedAt: -1, createdAt: -1 }).limit(100)
  const comments = await Message.find({ userId: req.user.sub, provider, direction: 'in' }).sort({ createdAt: -1 }).limit(100)
  res.json({ provider, posts, comments })
})

// E4.3 Reply from dashboard (store message)
router.post('/reply', requireAuth, async (req, res) => {
  const { provider, threadId, text } = req.body
  const msg = await Message.create({ userId: req.user.sub, provider, threadId, text, direction: 'out' })
  res.json({ ok: true, message: msg })
})

export default router
