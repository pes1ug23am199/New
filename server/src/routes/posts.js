import express from 'express'
import { requireAuth } from '../middleware/auth.js'
import Post from '../models/Post.js'
import Message from '../models/Message.js'
import multer from 'multer'
import path from 'path'
import { fileURLToPath } from 'url'
import fs from 'fs'

const router = express.Router()

// Multer setup for image uploads (absolute uploads dir)
const __dirname = path.dirname(fileURLToPath(import.meta.url))
const uploadsDir = path.resolve(__dirname, '..', '..', 'uploads')
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true })
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname)
    const base = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9-_]/g, '')
    cb(null, `${Date.now()}-${base}${ext}`)
  }
})
const fileFilter = (_req, file, cb) => {
  if (/^image\//.test(file.mimetype)) cb(null, true)
  else cb(new Error('Only image uploads are allowed'))
}
const upload = multer({ storage, fileFilter, limits: { fileSize: 5 * 1024 * 1024 } })

async function attemptPublish (post) {
  // Simulate publish success unless content includes word FAIL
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
      const nextDelay = Math.min(5 * 60 * 1000, Math.pow(2, post.retries) * 1000) // backoff up to 5m
      scheduleWithRetry(post._id, nextDelay)
    }
  }, delayMs)
}

// E3.1 Create/schedule post (with optional image)
router.post('/', requireAuth, upload.single('image'), async (req, res) => {
  const { content, scheduledFor, mode } = req.body
  const { targetAccounts } = req.body
  const mediaUrl = req.file ? `/uploads/${req.file.filename}` : undefined

  // Normalize targetAccounts (supports JSON string from multipart forms)
  let targets = []
  if (Array.isArray(targetAccounts)) targets = targetAccounts
  else if (typeof targetAccounts === 'string' && targetAccounts.trim().length) {
    try { targets = JSON.parse(targetAccounts) } catch { targets = [targetAccounts] }
  }
  if (!Array.isArray(targets)) targets = []

  // Decide immediate vs scheduled
  const isImmediate = String(mode || '').toLowerCase() === 'now' || !scheduledFor

  // Validate scheduledFor when scheduling: disallow past times
  let whenTs = Date.now()
  if (!isImmediate && scheduledFor) {
    const dt = new Date(scheduledFor)
    if (isNaN(dt.getTime())) return res.status(400).json({ error: 'Invalid scheduledFor' })
    if (dt.getTime() < Date.now()) return res.status(400).json({ error: 'scheduledFor must be now or future' })
    whenTs = dt.getTime()
  }

  const post = await Post.create({
    userId: req.user.sub,
    content,
    mediaUrl,
    scheduledFor: !isImmediate && scheduledFor ? new Date(whenTs) : undefined,
    targetAccounts: targets
  })

  if (isImmediate) {
    try {
      await attemptPublish(post)
    } catch (e) {
      post.retries = (post.retries || 0) + 1
      post.status = 'failed'
      await post.save()
      const nextDelay = Math.min(5 * 60 * 1000, Math.pow(2, post.retries) * 1000)
      scheduleWithRetry(post._id, nextDelay)
    }
  } else {
    const delay = Math.max(0, whenTs - Date.now())
    scheduleWithRetry(post._id, delay)
  }

  res.json({ ok: true, post })
})

// E3.2 List posts with dates
router.get('/', requireAuth, async (req, res) => {
  const posts = await Post.find({ userId: req.user.sub }).sort({ createdAt: -1 }).limit(100)
  res.json({ posts })
})

// Comments for a post (threaded by post._id)
router.get('/:id/comments', requireAuth, async (req, res) => {
  const post = await Post.findOne({ _id: req.params.id, userId: req.user.sub })
  if (!post) return res.status(404).json({ error: 'Not found' })
  const comments = await Message.find({ userId: req.user.sub, threadId: String(post._id), direction: { $in: ['in', 'out'] } }).sort({ createdAt: 1 }).limit(100)
  res.json({ comments })
})

// Delete post (and its media file if present)
router.delete('/:id', requireAuth, async (req, res) => {
  const post = await Post.findOne({ _id: req.params.id, userId: req.user.sub })
  if (!post) return res.status(404).json({ error: 'Not found' })
  try {
    if (post.mediaUrl) {
      const filename = path.basename(post.mediaUrl)
      const filePath = path.join(uploadsDir, filename)
      try { await fs.promises.unlink(filePath) } catch {}
    }
    await Post.deleteOne({ _id: post._id })
    res.json({ ok: true })
  } catch (e) {
    res.status(500).json({ error: 'Failed to delete' })
  }
})

// E3.3 Retry is handled by scheduleWithRetry/backoff; expose status
router.get('/status/:id', requireAuth, async (req, res) => {
  const post = await Post.findOne({ _id: req.params.id, userId: req.user.sub })
  if (!post) return res.status(404).json({ error: 'Not found' })
  res.json({ status: post.status, retries: post.retries, publishedAt: post.publishedAt })
})

export default router
