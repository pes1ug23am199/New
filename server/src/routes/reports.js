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

export default router
