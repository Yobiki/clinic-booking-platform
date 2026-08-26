import Appointment from '../models/Appointment.js'
import Doctor from '../models/Doctor.js'
import ClinicSettings from '../models/ClinicSettings.js'
import { createAppointmentId } from '../utils/appointmentId.js'
import { sendAppointmentConfirmations } from '../services/notificationService.js'

function canAccess(req, appointment) {
  return req.user?.role === 'admin' || String(appointment.user) === String(req.user?._id)
}

export async function createAppointment(req, res) {
  const body = req.body
  const required = ['doctor', 'date', 'time', 'name', 'phone', 'email']
  const missing = required.filter(k => !body[k])
  if (missing.length) return res.status(400).json({ message: `Missing required fields: ${missing.join(', ')}` })

  const doctor = await Doctor.findOne({ slug: body.doctor, active: true }).lean()
  const doctorName = body.doctorName || doctor?.name
  if (!doctorName) return res.status(400).json({ message: 'Unknown doctor. Seed or create the doctor first.' })

  const settings = (await ClinicSettings.findOne({ key: 'default' }).lean()) || { totalDailyCapacity: 50 }
  if ((settings.holidays || []).includes(body.date)) return res.status(409).json({ message: 'The clinic is closed on the selected date' })

  const bookedToday = await Appointment.countDocuments({ date: body.date, status: { $in: ['Pending', 'Confirmed'] } })
  if (bookedToday >= (settings.totalDailyCapacity || 50)) return res.status(409).json({ message: 'No clinic capacity is available for this date' })

  const blocked = (settings.blockedSlots || []).some(s => s.date === body.date && s.time === body.time && (s.doctor === '*' || s.doctor === body.doctor))
  if (blocked) return res.status(409).json({ message: 'This slot is blocked' })

  const existingSlot = await Appointment.findOne({ doctor: body.doctor, date: body.date, time: body.time, status: { $in: ['Pending', 'Confirmed'] } }).lean()
  if (existingSlot) return res.status(409).json({ message: 'That appointment slot is already booked' })

  try {
    const appointment = await Appointment.create({
      user: req.user._id,
      appointmentId: createAppointmentId(),
      doctor: body.doctor,
      doctorName,
      date: body.date,
      time: body.time,
      fee: body.fee ?? doctor?.fee ?? 0,
      name: body.name,
      phone: body.phone,
      email: req.user.email,
      age: body.age === '' || body.age === undefined ? undefined : Number(body.age),
      gender: body.gender || '',
      reason: body.reason || '',
      message: body.message || '',
      status: 'Confirmed'
    })
    const appointmentPayload = appointment.toObject()

    // Do not make the patient wait for external email/SMS/WhatsApp providers.
    // Booking succeeds as soon as it is saved; notifications are sent immediately in the background.
    void sendAppointmentConfirmations(appointmentPayload).catch(error => {
      console.error(`Appointment ${appointment.appointmentId} notification dispatch failed:`, error.message)
    })

    res.status(201).json({
      ...appointmentPayload,
      id: appointment.appointmentId,
      notificationsQueued: true
    })
  } catch (error) {
    if (error?.code === 11000) return res.status(409).json({ message: 'That appointment slot was just booked. Please select another time.' })
    throw error
  }
}

export async function listAppointments(req, res) {
  const { email, phone, status, doctor, date } = req.query
  const query = req.user.role === 'admin' ? {} : { user: req.user._id }
  if (req.user.role === 'admin') {
    if (email) query.email = String(email).toLowerCase()
    if (phone) query.phone = phone
  }
  if (status) query.status = status
  if (doctor) query.doctor = doctor
  if (date) query.date = date
  const sort = req.user.role === 'admin' ? { createdAt: -1 } : { date: -1, createdAt: -1 }
  const appointments = await Appointment.find(query).sort(sort).lean()
  res.json(appointments.map(a => ({ ...a, id: a.appointmentId })))
}

export async function getAppointment(req, res) {
  const appointment = await Appointment.findOne({ appointmentId: req.params.id }).lean()
  if (!appointment) return res.status(404).json({ message: 'Appointment not found' })
  if (!canAccess(req, appointment)) return res.status(403).json({ message: 'You do not have access to this appointment' })
  res.json({ ...appointment, id: appointment.appointmentId })
}

export async function cancelAppointment(req, res) {
  const appointment = await Appointment.findOne({ appointmentId: req.params.id })
  if (!appointment) return res.status(404).json({ message: 'Appointment not found' })
  if (!canAccess(req, appointment)) return res.status(403).json({ message: 'You do not have access to this appointment' })
  if (['Cancelled', 'Completed'].includes(appointment.status)) return res.status(409).json({ message: 'Appointment cannot be cancelled' })
  appointment.status = 'Cancelled'
  await appointment.save()
  res.json({ ...appointment.toObject(), id: appointment.appointmentId })
}

export async function rescheduleAppointment(req, res) {
  const { date, time } = req.body
  if (!date || !time) return res.status(400).json({ message: 'New date and time are required' })
  const appointment = await Appointment.findOne({ appointmentId: req.params.id })
  if (!appointment) return res.status(404).json({ message: 'Appointment not found' })
  if (!canAccess(req, appointment)) return res.status(403).json({ message: 'You do not have access to this appointment' })
  if (['Cancelled', 'Completed'].includes(appointment.status)) return res.status(409).json({ message: `A ${appointment.status.toLowerCase()} appointment cannot be rescheduled` })
  const collision = await Appointment.findOne({ _id: { $ne: appointment._id }, doctor: appointment.doctor, date, time, status: { $in: ['Pending', 'Confirmed'] } }).lean()
  if (collision) return res.status(409).json({ message: 'The new time slot is already booked' })
  appointment.date = date
  appointment.time = time
  await appointment.save()
  res.json({ ...appointment.toObject(), id: appointment.appointmentId })
}

export async function updateAppointmentStatus(req, res) {
  const allowed = ['Pending', 'Confirmed', 'Completed', 'Cancelled']
  if (!allowed.includes(req.body.status)) return res.status(400).json({ message: 'Invalid appointment status' })
  const appointment = await Appointment.findOneAndUpdate({ appointmentId: req.params.id }, { status: req.body.status }, { new: true, runValidators: true })
  if (!appointment) return res.status(404).json({ message: 'Appointment not found' })
  res.json({ ...appointment.toObject(), id: appointment.appointmentId })
}
