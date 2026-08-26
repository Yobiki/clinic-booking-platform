import { Router } from 'express'
import {
  listDoctors,
  adminListDoctors,
  getDoctor,
  createDoctor,
  updateDoctor,
  removeDoctor,
  restoreDoctor,
  getDoctorSlots
} from '../controllers/doctorController.js'
import { requireAdmin } from '../middleware/auth.js'

const router = Router()
router.get('/', listDoctors)
router.get('/admin/all', ...requireAdmin, adminListDoctors)
router.get('/:slug/slots', getDoctorSlots)
router.get('/:slug', getDoctor)
router.post('/', ...requireAdmin, createDoctor)
router.put('/:slug', ...requireAdmin, updateDoctor)
router.delete('/:slug', ...requireAdmin, removeDoctor)
router.patch('/:slug/restore', ...requireAdmin, restoreDoctor)
export default router
