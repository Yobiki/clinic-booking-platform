import Review from '../models/Review.js'
import Doctor from '../models/Doctor.js'

async function refreshDoctorRating(slug) {
  if (!slug) return
  const stats = await Review.aggregate([
    { $match: { doctor: slug, type: 'doctor', status: 'approved' } },
    { $group: { _id: null, rating: { $avg: '$rating' }, count: { $sum: 1 } } }
  ])
  const rating = stats[0]?.rating || 0
  const count = stats[0]?.count || 0
  await Doctor.findOneAndUpdate({ slug }, { rating: Number(rating.toFixed(1)), reviewCount: count })
}

export async function listReviews(req, res) {
  const query = { status: 'approved' }
  if (req.query.type) query.type = req.query.type
  if (req.query.doctor) query.doctor = req.query.doctor
  const reviews = await Review.find(query).sort({ createdAt: -1 }).lean()
  res.json(reviews)
}

export async function submitReview(req, res) {
  const { type = 'clinic', doctor = '', doctorName = '', rating, name, title = '', text } = req.body
  if (!rating || !name || !text) return res.status(400).json({ message: 'Rating, name and review text are required' })
  if (type === 'doctor' && !doctor) return res.status(400).json({ message: 'Doctor is required for a doctor review' })

  const review = await Review.create({ type, doctor, doctorName, rating, name, title, text, status: 'pending' })
  res.status(201).json(review)
}

export async function adminListReviews(req, res) {
  const query = {}
  if (req.query.status) query.status = req.query.status
  if (req.query.type) query.type = req.query.type
  const reviews = await Review.find(query).sort({ createdAt: -1 }).lean()
  res.json(reviews)
}

export async function moderateReview(req, res) {
  const updates = {}
  if (req.body.status) updates.status = req.body.status
  if (req.body.adminResponse !== undefined) updates.adminResponse = req.body.adminResponse

  const review = await Review.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true })
  if (!review) return res.status(404).json({ message: 'Review not found' })
  await refreshDoctorRating(review.doctor)
  res.json(review)
}

export async function deleteReview(req, res) {
  const review = await Review.findByIdAndDelete(req.params.id)
  if (!review) return res.status(404).json({ message: 'Review not found' })
  await refreshDoctorRating(review.doctor)
  res.json({ message: 'Review deleted' })
}
