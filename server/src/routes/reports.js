import express from 'express'
import { requireAuth } from '../middleware/auth.js'
import PDFDocument from 'pdfkit'
import { Parser as CsvParser } from 'json2csv'

const router = express.Router()

router.get('/analytics', requireAuth, async (req, res) => {
  const metrics = {
    posts: 12,
    likes: 345,
    comments: 78,
    reach: 1200
  }
  res.json(metrics)
})

router.get('/export/csv', requireAuth, async (req, res) => {
  const rows = [{ metric: 'likes', value: 345 }, { metric: 'comments', value: 78 }, { metric: 'reach', value: 1200 }]
  const parser = new CsvParser({ fields: ['metric', 'value'] })
  const csv = parser.parse(rows)
  res.setHeader('Content-Type', 'text/csv')
  res.setHeader('Content-Disposition', 'attachment; filename="report.csv"')
  res.send(csv)
})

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
