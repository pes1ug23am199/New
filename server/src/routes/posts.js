import express from 'express'
import { requireAuth } from '../middleware/auth.js'
import Post from '../models/Post.js'

const router = express.Router()

async function publishPost(post) {
  post.status = 'published'
  post.publishedAt = new Date()
  await post.save()
}

function schedulePost(postId, scheduledTime) {
  const delay = Math.max(0, scheduledTime - Date.now())
  setTimeout(async () => {
    const post = await Post.findById(postId)
    if (post && post.status === 'scheduled') {
      await publishPost(post)
    }
  }, delay)
}

router.post('/', requireAuth, async (req, res) => {
  const { content, mediaUrl, scheduledFor } = req.body

  const post = await Post.create({
    userId: req.user.sub,
    content,
    mediaUrl,
    scheduledFor,
    status: 'scheduled'
  })

  const scheduledTime = scheduledFor ? new Date(scheduledFor).getTime() : Date.now()
  if (scheduledTime <= Date.now()) {
    await publishPost(post)
  } else {
    schedulePost(post._id, scheduledTime)
  }

  res.json({ ok: true, post })
})


router.get('/', requireAuth, async (req, res) => {
  const posts = await Post.find({
    userId: req.user.sub,
    status: { $in: ['scheduled', 'published'] }
  }).sort({ createdAt: -1 })

  res.json({ posts })
})

export default router
