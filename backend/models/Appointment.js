import mongoose from 'mongoose'

const appointmentSchema = new mongoose.Schema(
  {
    appointmentId: { type: String, required: true, unique: true, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    doctor: { type: String, required: true, trim: true, index: true },
    doctorName: { type: String, required: true, trim: true },
    date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/, index: true },
    time: { type: String, required: true },
    fee: { type: Number, default: 0, min: 0 },
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true, index: true },
    email: { type: String, required: true, trim: true, lowercase: true, index: true },
    age: { type: Number, min: 0, max: 130 },
    gender: { type: String, default: '' },
    reason: { type: String, default: '' },
    message: { type: String, default: '' },
    status: {
      type: String,
      enum: ['Pending', 'Confirmed', 'Completed', 'Cancelled'],
      default: 'Confirmed',
      index: true
    }
  },
  { timestamps: true }
)

appointmentSchema.index({ doctor: 1, date: 1, time: 1, status: 1 })

export default mongoose.model('Appointment', appointmentSchema)
