import Doctor from '../models/Doctor.js'
import Appointment from '../models/Appointment.js'
import ClinicSettings from '../models/ClinicSettings.js'

function asBool(value) {
  if (value === undefined) return undefined
  return value === true || value === 'true'
}

function slugify(value = '') {
  return String(value)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function normalizeDoctorPayload(body = {}, { partial = false } = {}) {
  const payload = { ...body }

  if (!partial || body.name !== undefined) {
    if (body.name !== undefined) payload.name = String(body.name).trim()
  }
  if (!partial || body.specialty !== undefined) {
    if (body.specialty !== undefined) payload.specialty = String(body.specialty).trim()
  }
  if (!partial || body.department !== undefined) {
    if (body.department !== undefined) payload.department = String(body.department).trim()
  }

  if (body.slug !== undefined) payload.slug = slugify(body.slug)
  if (!payload.slug && body.name) payload.slug = slugify(body.name.replace(/^dr\.?\s*/i, ''))

  for (const key of ['experience', 'fee']) {
    if (body[key] !== undefined && body[key] !== '') payload[key] = Number(body[key])
  }
  for (const key of ['availableToday', 'availableTomorrow', 'active']) {
    if (body[key] !== undefined) payload[key] = asBool(body[key])
  }

  for (const key of ['languages', 'education', 'awards', 'memberships', 'slotTimes']) {
    if (typeof body[key] === 'string') {
      payload[key] = body[key].split(',').map(v => v.trim()).filter(Boolean)
    }
  }

  delete payload.rating
  delete payload.reviewCount
  delete payload._id
  delete payload.__v
  delete payload.createdAt
  delete payload.updatedAt
  delete payload.id

  return payload
}

export async function listDoctors(req, res) {
  const { search, specialty, department, availableToday, availableTomorrow, sort } = req.query
  const query = { active: true }

  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { specialty: { $regex: search, $options: 'i' } },
      { department: { $regex: search, $options: 'i' } }
    ]
  }
  if (specialty) query.specialty = specialty
  if (department) query.department = department
  if (availableToday !== undefined) query.availableToday = asBool(availableToday)
  if (availableTomorrow !== undefined) query.availableTomorrow = asBool(availableTomorrow)

  let cursor = Doctor.find(query)
  if (sort === 'rating') cursor = cursor.sort({ rating: -1, reviewCount: -1 })
  else if (sort === 'experience') cursor = cursor.sort({ experience: -1 })
  else if (sort === 'fee-low') cursor = cursor.sort({ fee: 1 })
  else cursor = cursor.sort({ name: 1 })

  const doctors = await cursor.lean()
  res.json(doctors.map(d => ({ ...d, id: d.slug, reviews: d.reviewCount })))
}

export async function adminListDoctors(req, res) {
  const query = {}
  if (req.query.active === 'true') query.active = true
  if (req.query.active === 'false') query.active = false
  if (req.query.search) {
    query.$or = [
      { name: { $regex: req.query.search, $options: 'i' } },
      { specialty: { $regex: req.query.search, $options: 'i' } },
      { department: { $regex: req.query.search, $options: 'i' } }
    ]
  }
  const doctors = await Doctor.find(query).sort({ active: -1, createdAt: -1 }).lean()
  res.json(doctors.map(d => ({ ...d, id: d.slug, reviews: d.reviewCount })))
}

export async function getDoctor(req, res) {
  const doctor = await Doctor.findOne({ slug: req.params.slug, active: true }).lean()
  if (!doctor) return res.status(404).json({ message: 'Doctor not found' })
  res.json({ ...doctor, id: doctor.slug, reviews: doctor.reviewCount })
}

export async function createDoctor(req, res) {
  try {
    const payload = normalizeDoctorPayload(req.body)
    if (!payload.name || !payload.specialty || !payload.department) {
      return res.status(400).json({ message: 'Name, specialty and department are required' })
    }
    if (!payload.slug) return res.status(400).json({ message: 'Could not create a doctor URL slug' })

    const existing = await Doctor.findOne({ slug: payload.slug })
    if (existing) return res.status(409).json({ message: 'A doctor with this name/slug already exists' })

    const doctor = await Doctor.create(payload)
    res.status(201).json(doctor)
  } catch (error) {
    if (error?.code === 11000) return res.status(409).json({ message: 'A doctor with this name/slug already exists' })
    throw error
  }
}

export async function updateDoctor(req, res) {
  try {
    const payload = normalizeDoctorPayload(req.body, { partial: true })
    if (!Object.keys(payload).length) return res.status(400).json({ message: 'No doctor fields supplied' })

    const doctor = await Doctor.findOneAndUpdate({ slug: req.params.slug }, payload, {
      new: true,
      runValidators: true
    })
    if (!doctor) return res.status(404).json({ message: 'Doctor not found' })
    res.json(doctor)
  } catch (error) {
    if (error?.code === 11000) return res.status(409).json({ message: 'That doctor URL slug is already in use' })
    throw error
  }
}

export async function removeDoctor(req, res) {
  const doctor = await Doctor.findOneAndUpdate(
    { slug: req.params.slug },
    { active: false, availableToday: false, availableTomorrow: false },
    { new: true }
  )
  if (!doctor) return res.status(404).json({ message: 'Doctor not found' })
  res.json({ message: 'Doctor archived', doctor })
}

export async function restoreDoctor(req, res) {
  const doctor = await Doctor.findOneAndUpdate(
    { slug: req.params.slug },
    { active: true },
    { new: true }
  )
  if (!doctor) return res.status(404).json({ message: 'Doctor not found' })
  res.json(doctor)
}

export async function getDoctorSlots(req, res) {
  const { slug } = req.params
  const date = req.query.date || new Date().toISOString().slice(0, 10)
  const doctor = await Doctor.findOne({ slug, active: true }).lean()
  if (!doctor) return res.status(404).json({ message: 'Doctor not found' })

  const settings = (await ClinicSettings.findOne({ key: 'default' }).lean()) || {}
  const fallbackSlots = ['9:00 AM','9:30 AM','10:00 AM','10:30 AM','11:00 AM','1:30 PM','2:00 PM','3:30 PM','4:00 PM','4:30 PM','5:00 PM','5:30 PM']
  const slotTimes = doctor.slotTimes?.length ? doctor.slotTimes : (settings.defaultSlotTimes?.length ? settings.defaultSlotTimes : fallbackSlots)

  if ((settings.holidays || []).includes(date)) {
    return res.json({ doctor: slug, date, slots: slotTimes.map(time => ({ time, available: false })) })
  }

  const bookings = await Appointment.find({
    doctor: slug,
    date,
    status: { $in: ['Pending', 'Confirmed'] }
  }).select('time -_id').lean()
  const booked = new Set(bookings.map(b => b.time))

  const blocked = new Set(
    (settings.blockedSlots || [])
      .filter(s => s.date === date && (s.doctor === '*' || s.doctor === slug))
      .map(s => s.time)
  )

  res.json({
    doctor: slug,
    date,
    slots: slotTimes.map(time => ({ time, available: !booked.has(time) && !blocked.has(time) }))
  })
}
