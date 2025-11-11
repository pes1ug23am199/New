import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import rateLimit from 'express-rate-limit'
import dotenv from 'dotenv'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { connectDB } from './config/db.js'
import authRoutes from './routes/auth.js'
import accountRoutes from './routes/accounts.js'
import postRoutes from './routes/posts.js'
import engagementRoutes from './routes/engagement.js'
import reportRoutes from './routes/reports.js'
import securityRoutes from './routes/security.js'

dotenv.config()

const app = express()
app.use(cors())
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' }
}))
app.use(express.json())
app.use(morgan('dev'))
app.use(rateLimit({ windowMs: 60 * 1000, max: 100 }))

// Serve uploaded images and ensure upload directory exists (absolute path)
const __dirname = path.dirname(fileURLToPath(import.meta.url))
const uploadsDir = path.join(__dirname, '..', 'uploads')
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true })
app.use('/uploads', express.static(uploadsDir))

app.get('/', (req, res) => res.json({ ok: true, name: 'SMM API' }))

app.use('/api/auth', authRoutes)
app.use('/api/accounts', accountRoutes)
app.use('/api/posts', postRoutes)
app.use('/api/engagement', engagementRoutes)
app.use('/api/reports', reportRoutes)
app.use('/api/security', securityRoutes)

const port = process.env.PORT || 4000

connectDB().then(() => {
  app.listen(port, () => console.log(`API listening on ${port}`))
}).catch(err => {
  console.error('DB connect error', err)
  process.exit(1)
})

export default app
