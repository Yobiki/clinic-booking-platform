import Appointment from '../models/Appointment.js'
import Doctor from '../models/Doctor.js'
import Review from '../models/Review.js'
import ClinicSettings from '../models/ClinicSettings.js'

export async function dashboard(req, res) {
  const today = new Date().toISOString().slice(0, 10)
  const settings = await ClinicSettings.findOne({ key: 'default' }).lean()
  const totalCapacity = settings?.totalDailyCapacity || 50

  const [appointmentsToday, totalDoctors, totalPatients, pendingAppointments, completedAppointments, reviewStats] = await Promise.all([
    Appointment.countDocuments({ date: today, status: { $ne: 'Cancelled' } }),
    Doctor.countDocuments({ active: true }),
    Appointment.distinct('email').then(items => items.length),
    Appointment.countDocuments({ status: 'Pending' }),
    Appointment.countDocuments({ status: 'Completed' }),
    Review.aggregate([
      { $match: { status: 'approved' } },
      { $group: { _id: null, average: { $avg: '$rating' } } }
    ])
  ])

  res.json({
    appointmentsToday,
    availableSlots: Math.max(totalCapacity - appointmentsToday, 0),
    totalDoctors,
    totalPatients,
    pendingAppointments,
    completedAppointments,
    averageRating: Number((reviewStats[0]?.average || 0).toFixed(1))
  })
}

export async function getSettings(_req, res) {
  const settings = await ClinicSettings.findOneAndUpdate(
    { key: 'default' },
    { $setOnInsert: { key: 'default', totalDailyCapacity: 50 } },
    { upsert: true, new: true }
  ).lean()
  res.json(settings)
}

export async function updateSettings(req, res) {
  const allowed = ['totalDailyCapacity', 'defaultSlotTimes', 'holidays', 'blockedSlots']
  const update = Object.fromEntries(Object.entries(req.body).filter(([key]) => allowed.includes(key)))
  const settings = await ClinicSettings.findOneAndUpdate(
    { key: 'default' },
    update,
    { upsert: true, new: true, runValidators: true }
  )
  res.json(settings)
}
