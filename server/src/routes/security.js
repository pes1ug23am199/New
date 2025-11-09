import express from 'express'
import { requireAuth, requireRole } from '../middleware/auth.js'
import AuditLog from '../models/AuditLog.js'

const router = express.Router()

router.get('/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() })
})

router.get('/logs', requireAuth, requireRole('admin'), async (req, res) => {
  const logs = await AuditLog.find().sort({ at: -1 }).limit(200)
  res.json({ logs })
})

export default router
