import { Router } from 'express'
import { login, me, register, resendVerification, verifyEmail } from '../controllers/authController.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()
router.post('/register', register)
router.post('/verify-email', verifyEmail)
router.post('/resend-verification', resendVerification)
router.post('/login', login)
router.get('/me', requireAuth, me)
export default router
