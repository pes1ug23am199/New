import express from 'express'
import { requireAuth } from '../middleware/auth.js'
import PDFDocument from 'pdfkit'
import { Parser as CsvParser } from 'json2csv'

const router = express.Router()

// E5.1 Analytics based on DB per connected provider
router.get('/analytics', requireAuth, async (req, res) => {
  const { default: User } = await import('../models/User.js')
  const { default: Post } = await import('../models/Post.js')
  const { default: Message } = await import('../models/Message.js')
  const user = await User.findById(req.user.sub)
  const providers = (user?.linkedAccounts || []).filter(a => a.connected).map(a => a.provider)
  const details = {}
  for (const p of providers) {
    const postsPublished = await Post.countDocuments({ userId: req.user.sub, status: 'published', $or: [ { targetAccounts: p }, { targetAccounts: { $exists: false } } ] })
    const comments = await Message.countDocuments({ userId: req.user.sub, provider: p, direction: 'in' })
    details[p] = { postsPublished, comments }
  }
  const totals = Object.values(details).reduce((acc, v) => ({ postsPublished: acc.postsPublished + v.postsPublished, comments: acc.comments + v.comments }), { postsPublished: 0, comments: 0 })
  res.json({ providers: details, totals })
})

// E5.2 Export CSV
router.get('/export/csv', requireAuth, async (req, res) => {
  const rows = [{ metric: 'likes', value: 345 }, { metric: 'comments', value: 78 }, { metric: 'reach', value: 1200 }]
  const parser = new CsvParser({ fields: ['metric', 'value'] })
  const csv = parser.parse(rows)
  res.setHeader('Content-Type', 'text/csv')
  res.setHeader('Content-Disposition', 'attachment; filename="report.csv"')
  res.send(csv)
})

// E5.2 Export PDF
router.get('/export/pdf', requireAuth, async (req, res) => {
  const doc = new PDFDocument()
  res.setHeader('Content-Type', 'application/pdf')
  res.setHeader('Content-Disposition', 'attachment; filename="report.pdf"')
  doc.pipe(res)
  doc.fontSize(18).text('SMM Analytics Report')
  doc.moveDown().fontSize(12).text('Likes: 345')
  doc.text('Comments: 78')
  doc.text('Reach: 1200')
  doc.end()
})

export default router
