import mongoose from 'mongoose'

const doctorSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true, index: true },
    name: { type: String, required: true, trim: true },
    degree: { type: String, default: '' },
    specialty: { type: String, required: true, trim: true, index: true },
    department: { type: String, required: true, trim: true, index: true },
    experience: { type: Number, default: 0, min: 0 },
    fee: { type: Number, default: 0, min: 0 },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0, min: 0 },
    availableToday: { type: Boolean, default: true },
    availableTomorrow: { type: Boolean, default: true },
    availableDays: [{ type: Number, min: 0, max: 6 }],
    daysLabel: { type: String, default: 'Mon - Sat' },
    languages: [{ type: String }],
    image: { type: String, default: '' },
    bio: { type: String, default: '' },
    education: [{ type: String }],
    awards: [{ type: String }],
    memberships: [{ type: String }],
    active: { type: Boolean, default: true, index: true },
    slotTimes: [{ type: String }]
  },
  { timestamps: true }
)

doctorSchema.virtual('id').get(function () {
  return this.slug
})

doctorSchema.set('toJSON', {
  virtuals: true,
  transform: (_doc, ret) => {
    delete ret.__v
    return ret
  }
})

export default mongoose.model('Doctor', doctorSchema)
