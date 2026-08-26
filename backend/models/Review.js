import mongoose from 'mongoose'

const reviewSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ['doctor', 'clinic'], default: 'clinic', index: true },
    doctor: { type: String, default: '', trim: true, index: true },
    doctorName: { type: String, default: '', trim: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    name: { type: String, required: true, trim: true },
    title: { type: String, default: '' },
    text: { type: String, required: true, trim: true },
    verified: { type: Boolean, default: false },
    status: { type: String, enum: ['pending', 'approved', 'hidden'], default: 'pending', index: true },
    adminResponse: { type: String, default: '' }
  },
  { timestamps: true }
)

export default mongoose.model('Review', reviewSchema)
