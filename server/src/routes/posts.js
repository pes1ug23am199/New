import express from 'express'
import { requireAuth } from '../middleware/auth.js'
import Post from '../models/Post.js'

const router = express.Router()

async function attemptPublish (post) {
  const shouldFail = /\bfail\b/i.test(post.content || '')
  if (shouldFail && post.retries < 2) {
    throw new Error('Simulated API failure')
  }
  post.status = 'published'
  post.publishedAt = new Date()
  await post.save()
}

async function scheduleWithRetry (postId, delayMs = 0) {
  setTimeout(async () => {
    const post = await Post.findById(postId)
    if (!post || post.status === 'published') return
    try {
      await attemptPublish(post)
    } catch (e) {
      post.retries = (post.retries || 0) + 1
      post.status = 'failed'
      await post.save()
      const nextDelay = Math.min(5 * 60 * 1000, Math.pow(2, post.retries) * 1000) 
      scheduleWithRetry(post._id, nextDelay)
    }
  }, delayMs)
}

router.post('/', requireAuth, async (req, res) => {
  const { content, scheduledFor, targetAccounts } = req.body
  const post = await Post.create({ userId: req.user.sub, content, scheduledFor, targetAccounts: targetAccounts || [] })
  const when = scheduledFor ? new Date(scheduledFor).getTime() : Date.now()
  const delay = Math.max(0, when - Date.now())
  scheduleWithRetry(post._id, delay)
  res.json({ ok: true, post })
})

router.get('/', requireAuth, async (req, res) => {
  const posts = await Post.find({ userId: req.user.sub }).sort({ createdAt: -1 })
  res.json({ posts })
})

router.get('/status/:id', requireAuth, async (req, res) => {
  const post = await Post.findOne({ _id: req.params.id, userId: req.user.sub })
  if (!post) return res.status(404).json({ error: 'Not found' })
  res.json({ status: post.status, retries: post.retries, publishedAt: post.publishedAt })
})

export default router
