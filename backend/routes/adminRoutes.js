import { Router } from 'express'
import { dashboard, getSettings, updateSettings } from '../controllers/adminController.js'
import { requireAdmin } from '../middleware/auth.js'

const router = Router()
router.use(...requireAdmin)
router.get('/dashboard', dashboard)
router.get('/settings', getSettings)
router.put('/settings', updateSettings)
export default router
