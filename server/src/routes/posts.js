import express from 'express'
import { requireAuth } from '../middleware/auth.js'
import Post from '../models/Post.js'

const router = express.Router()

async function publishPost(postId) {
  const post = await Post.findById(postId)
  if (!post || post.status === 'published') return
  post.status = 'published'
  post.publishedAt = new Date()
  await post.save()
}

function schedulePublish(postId, delayMs = 0) {
  setTimeout(async () => {
    try {
      await publishPost(postId)
    } catch (err) {
      console.error('Error publishing post:', err)
    }
  }, delayMs)
}

router.post('/', requireAuth, async (req, res) => {
  try {
    const { content, scheduledFor } = req.body

    const post = await Post.create({
      userId: req.user.sub,
      content,
      scheduledFor,
    })

    const when = scheduledFor ? new Date(scheduledFor).getTime() : Date.now()
    const delay = Math.max(0, when - Date.now())

    schedulePublish(post._id, delay)

    res.json({ ok: true, post })
  } catch (err) {
    console.error('Error creating post:', err)
    res.status(500).json({ ok: false, error: 'Failed to create post' })
  }
})

export default router
