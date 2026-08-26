import jwt from 'jsonwebtoken'
import User from '../models/User.js'

export async function requireAuth(req, res, next) {
  try {
    const auth = req.headers.authorization || ''
    const token = auth.startsWith('Bearer ') ? auth.slice(7) : null
    if (!token) return res.status(401).json({ message: 'Authentication required' })

    const secret = process.env.JWT_SECRET
    if (!secret) return res.status(500).json({ message: 'JWT_SECRET is not configured' })

    const payload = jwt.verify(token, secret)
    const user = await User.findById(payload.sub)
    if (!user) return res.status(401).json({ message: 'Invalid session' })

    req.user = user
    next()
  } catch (_error) {
    res.status(401).json({ message: 'Invalid or expired token' })
  }
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) return res.status(403).json({ message: 'You do not have permission to access this resource' })
    next()
  }
}

export const requireAdmin = [requireAuth, requireRole('admin')]
