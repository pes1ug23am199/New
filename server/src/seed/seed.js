import dotenv from 'dotenv'
import bcrypt from 'bcryptjs'
import { connectDB } from '../config/db.js'
import User from '../models/User.js'
import Post from '../models/Post.js'
import Message from '../models/Message.js'

dotenv.config()

async function run () {
  await connectDB()
  const email = 'demo@smm.local'
  const password = 'Demo@12345'
  console.log('Seeding demo user:', email)

  // Remove existing
  const existing = await User.findOne({ email })
  if (existing) {
    await Message.deleteMany({ userId: existing._id })
    await Post.deleteMany({ userId: existing._id })
    await User.deleteOne({ _id: existing._id })
  }

  const passwordHash = await bcrypt.hash(password, 10)
  const user = await User.create({
    email,
    passwordHash,
    role: 'editor',
    linkedAccounts: [
      { provider: 'facebook', username: 'fb_demo', accessTokenEnc: 'seed', connected: true, lastSync: new Date() },
      { provider: 'instagram', username: 'ig_demo', accessTokenEnc: 'seed', connected: true, lastSync: new Date() },
      { provider: 'x', username: 'x_demo', accessTokenEnc: 'seed', connected: true, lastSync: new Date() }
    ]
  })

  const providers = ['facebook', 'instagram', 'x']
  const contents = {
    facebook: ['Hello Facebook!', 'Our FB update', 'FB news today'],
    instagram: ['Hello Instagram!', 'IG photo of the day', 'IG stories update'],
    x: ['Hello X!', 'Tweeting from demo', 'Another X post']
  }

  for (const p of providers) {
    for (let i = 0; i < 3; i++) {
      const content = contents[p][i]
      const publishedAt = new Date(Date.now() - (i + 1) * 3600 * 1000)
      const post = await Post.create({ userId: user._id, content, status: 'published', publishedAt, targetAccounts: [p] })
      await Message.create({ userId: user._id, provider: p, threadId: String(post._id), text: `Nice ${p} post #${i + 1}!`, direction: 'in', createdAt: new Date(publishedAt.getTime() + 5 * 60 * 1000) })
    }
  }

  console.log('Seed complete. Login with:')
  console.log('Email:', email)
  console.log('Password:', password)
  process.exit(0)
}

run().catch(err => { console.error(err); process.exit(1) })
