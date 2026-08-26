import Appointment from '../models/Appointment.js'
import ClinicSettings from '../models/ClinicSettings.js'

export async function getAvailability(req, res) {
  const date = req.query.date || new Date().toISOString().slice(0, 10)
  const settings = await ClinicSettings.findOneAndUpdate(
    { key: 'default' },
    { $setOnInsert: { key: 'default', totalDailyCapacity: 50 } },
    { upsert: true, new: true }
  ).lean()

  const total = settings.totalDailyCapacity
  const booked = await Appointment.countDocuments({
    date,
    status: { $in: ['Pending', 'Confirmed'] }
  })
  const available = Math.max(total - booked, 0)

  let state = 'Available'
  const ratio = total ? available / total : 0
  if (available === 0) state = 'Fully Booked'
  else if (ratio <= 0.1) state = 'Almost Full'
  else if (ratio <= 0.35) state = 'Limited Availability'

  res.json({ date, total, booked, available, state })
}
