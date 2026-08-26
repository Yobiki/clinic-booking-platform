import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import rateLimit from 'express-rate-limit'
import { connectDB } from './config/db.js'
import { ensureAdminAccount } from './config/ensureAdmin.js'
import authRoutes from './routes/authRoutes.js'
import doctorRoutes from './routes/doctorRoutes.js'
import appointmentRoutes from './routes/appointmentRoutes.js'
import reviewRoutes from './routes/reviewRoutes.js'
import availabilityRoutes from './routes/availabilityRoutes.js'
import adminRoutes from './routes/adminRoutes.js'
import { notFound, errorHandler } from './middleware/error.js'
import { notificationCapabilities } from './services/notificationService.js'

const app = express()
app.set('trust proxy', 1)

const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:5173')
  .split(',')
  .map(value => value.trim().replace(/\/$/, ''))
  .filter(Boolean)

// Vercel creates a different *.vercel.app hostname for preview deployments.
// Keep exact FRONTEND_URL support, but also allow preview/production hostnames
// belonging to this clinic project's Vercel project prefix.
const vercelProjectPrefix = String(process.env.VERCEL_PROJECT_PREFIX || 'clinic-booking-platform')
  .trim()
  .toLowerCase()

function isAllowedOrigin(origin) {
  if (!origin) return true

  const normalized = String(origin).trim().replace(/\/$/, '')
  if (allowedOrigins.includes(normalized)) return true

  try {
    const url = new URL(normalized)
    const hostname = url.hostname.toLowerCase()

    if (url.protocol === 'https:' && hostname.endsWith('.vercel.app')) {
      const firstLabel = hostname.split('.')[0]
      if (firstLabel === vercelProjectPrefix || firstLabel.startsWith(`${vercelProjectPrefix}-`)) {
        return true
      }
    }

    if (url.protocol === 'http:' && (hostname === 'localhost' || hostname === '127.0.0.1')) {
      return true
    }
  } catch {
    return false
  }

  return false
}

const corsOptions = {
  origin(origin, callback) {
    if (isAllowedOrigin(origin)) return callback(null, true)
    console.error(`CORS blocked origin: ${origin}`)
    return callback(new Error(`CORS blocked origin: ${origin}`))
  },
  credentials: true,
  methods: ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}

app.use(helmet())
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'))
app.use(express.json({ limit: '1mb' }))
app.use(express.urlencoded({ extended: true }))
app.use(cors(corsOptions))
app.options(/.*/, cors(corsOptions))
app.use(
  '/api',
  rateLimit({ windowMs: 15 * 60 * 1000, limit: 500, standardHeaders: 'draft-8', legacyHeaders: false })
)

app.get('/', (_req, res) => {
  res.json({
    name: 'CarePoint Clinic API',
    status: 'online',
    health: '/api/health'
  })
})

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString(), notifications: notificationCapabilities() })
})

app.use('/api/auth', authRoutes)
app.use('/api/doctors', doctorRoutes)
app.use('/api/appointments', appointmentRoutes)
app.use('/api/reviews', reviewRoutes)
app.use('/api/availability', availabilityRoutes)
app.use('/api/admin', adminRoutes)

app.use(notFound)
app.use(errorHandler)

const port = Number(process.env.PORT) || 5000

connectDB()
  .then(async () => {
    await ensureAdminAccount()
    app.listen(port, '0.0.0.0', () => {
      console.log(`CarePoint API listening on port ${port}`)
      console.log(`Allowed frontend origins: ${allowedOrigins.join(', ')}`)
      console.log(`Allowed Vercel project prefix: ${vercelProjectPrefix}`)
    })
  })
  .catch(error => {
    console.error('Database connection failed:', error.message)
    process.exit(1)
  })
