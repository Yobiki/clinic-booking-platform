import { Router } from 'express'
import {
  createAppointment,
  listAppointments,
  getAppointment,
  cancelAppointment,
  rescheduleAppointment,
  updateAppointmentStatus
} from '../controllers/appointmentController.js'
import { requireAdmin, requireAuth } from '../middleware/auth.js'

const router = Router()
router.use(requireAuth)
router.post('/', createAppointment)
router.get('/', listAppointments)
router.get('/:id', getAppointment)
router.patch('/:id/cancel', cancelAppointment)
router.patch('/:id/reschedule', rescheduleAppointment)
router.patch('/:id/status', ...requireAdmin, updateAppointmentStatus)
export default router
