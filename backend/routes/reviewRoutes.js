import { Router } from 'express'
import {
  listReviews,
  submitReview,
  adminListReviews,
  moderateReview,
  deleteReview
} from '../controllers/reviewController.js'
import { requireAdmin } from '../middleware/auth.js'

const router = Router()
router.get('/', listReviews)
router.post('/', submitReview)
router.get('/admin/all', ...requireAdmin, adminListReviews)
router.patch('/:id', ...requireAdmin, moderateReview)
router.delete('/:id', ...requireAdmin, deleteReview)
export default router
