import mongoose from 'mongoose'

const clinicSettingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'default', unique: true },
    totalDailyCapacity: { type: Number, default: 50, min: 1 },
    defaultSlotTimes: {
      type: [String],
      default: [
        '9:00 AM', '9:30 AM', '10:00 AM', '10:30 AM', '11:00 AM',
        '1:30 PM', '2:00 PM', '3:30 PM', '4:00 PM', '4:30 PM', '5:00 PM', '5:30 PM'
      ]
    },
    holidays: [{ type: String, match: /^\d{4}-\d{2}-\d{2}$/ }],
    blockedSlots: [
      {
        doctor: { type: String, default: '*' },
        date: { type: String, required: true },
        time: { type: String, required: true }
      }
    ]
  },
  { timestamps: true }
)

export default mongoose.model('ClinicSettings', clinicSettingsSchema)
