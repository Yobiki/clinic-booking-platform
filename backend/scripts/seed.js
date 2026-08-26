import 'dotenv/config'
import bcrypt from 'bcryptjs'
import { connectDB } from '../config/db.js'
import Doctor from '../models/Doctor.js'
import ClinicSettings from '../models/ClinicSettings.js'
import User from '../models/User.js'
import Review from '../models/Review.js'

const doctors = [
  {
    slug: 'arjun-sharma', name: 'Dr. Arjun Sharma', degree: 'MBBS, MD', specialty: 'Cardiology', department: 'Cardiology',
    experience: 12, fee: 800, rating: 4.9, reviewCount: 186, availableToday: true, availableTomorrow: true,
    availableDays: [1,2,3,4,5,6], daysLabel: 'Mon - Sat', languages: ['English','Hindi','Bengali'],
    image: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=900&q=80',
    bio: 'Consultant cardiologist focused on preventive heart care, hypertension, rhythm disorders and evidence-based long-term treatment plans.',
    education: ['MD - Internal Medicine', 'DM - Cardiology'], awards: ['Clinical Excellence Award 2024'], memberships: ['Cardiological Society of India']
  },
  {
    slug: 'meera-patel', name: 'Dr. Meera Patel', degree: 'MBBS, MD', specialty: 'Dermatology', department: 'Dermatology',
    experience: 9, fee: 650, rating: 4.8, reviewCount: 142, availableToday: true, availableTomorrow: false,
    availableDays: [0,2,3,4,5,6], daysLabel: 'Tue - Sun', languages: ['English','Hindi','Gujarati'],
    image: 'https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&w=900&q=80',
    bio: 'Dermatologist treating common and complex skin, hair and nail concerns with a practical and patient-friendly approach.',
    education: ['MD - Dermatology'], awards: ['Young Dermatologist Recognition'], memberships: ['IADVL']
  },
  {
    slug: 'rahul-sen', name: 'Dr. Rahul Sen', degree: 'MBBS, DCH', specialty: 'Pediatrics', department: 'Pediatrics',
    experience: 10, fee: 600, rating: 4.9, reviewCount: 208, availableToday: false, availableTomorrow: true,
    availableDays: [1,2,3,4,5], daysLabel: 'Mon - Fri', languages: ['English','Hindi','Bengali'],
    image: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=900&q=80',
    bio: 'Pediatrician providing preventive care, growth monitoring, vaccinations and treatment for acute childhood illnesses.',
    education: ['DCH - Pediatrics'], awards: ['Patient Choice Award'], memberships: ['Indian Academy of Pediatrics']
  },
  {
    slug: 'ananya-roy', name: 'Dr. Ananya Roy', degree: 'MBBS, MS', specialty: 'Gynecology', department: 'Gynecology',
    experience: 14, fee: 900, rating: 4.7, reviewCount: 161, availableToday: true, availableTomorrow: true,
    availableDays: [1,2,3,4,5,6], daysLabel: 'Mon - Sat', languages: ['English','Hindi','Bengali'],
    image: 'https://images.unsplash.com/photo-1651008376811-b90baee60c1f?auto=format&fit=crop&w=900&q=80',
    bio: 'Obstetrician and gynecologist providing compassionate care across preventive health, pregnancy and women’s wellness.',
    education: ['MS - Obstetrics & Gynecology'], awards: ['Women’s Health Service Award'], memberships: ['FOGSI']
  },
  {
    slug: 'vikram-kapoor', name: 'Dr. Vikram Kapoor', degree: 'MBBS, MS', specialty: 'Orthopedics', department: 'Orthopedics',
    experience: 16, fee: 850, rating: 4.8, reviewCount: 175, availableToday: false, availableTomorrow: true,
    availableDays: [1,2,3,4,5,6], daysLabel: 'Mon - Sat', languages: ['English','Hindi','Punjabi'],
    image: 'https://images.unsplash.com/photo-1584982751601-97dcc096659c?auto=format&fit=crop&w=900&q=80',
    bio: 'Orthopedic surgeon treating joint, sports and mobility concerns with conservative and surgical care pathways.',
    education: ['MS - Orthopedics'], awards: ['Orthopedic Care Distinction'], memberships: ['Indian Orthopaedic Association']
  },
  {
    slug: 'sana-khan', name: 'Dr. Sana Khan', degree: 'BDS, MDS', specialty: 'Dental Care', department: 'Dental Care',
    experience: 8, fee: 500, rating: 4.8, reviewCount: 119, availableToday: true, availableTomorrow: true,
    availableDays: [0,2,3,4,5,6], daysLabel: 'Tue - Sun', languages: ['English','Hindi','Urdu'],
    image: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=900&q=80',
    bio: 'Dental surgeon focused on preventive dentistry, restorative treatments and comfortable patient experiences.',
    education: ['MDS - Conservative Dentistry'], awards: ['Patient Comfort Award'], memberships: ['Indian Dental Association']
  }
]

const reviews = [
  { type: 'doctor', doctor: 'arjun-sharma', doctorName: 'Dr. Arjun Sharma', rating: 5, name: 'Priya Das', title: 'Excellent experience', text: 'The doctor listened carefully and explained the treatment plan in a very clear way.', verified: true, status: 'approved' },
  { type: 'clinic', rating: 5, name: 'Amit Ghosh', title: 'Smooth appointment process', text: 'Booking was quick, the staff were helpful and the clinic was clean and well organized.', verified: true, status: 'approved' },
  { type: 'doctor', doctor: 'meera-patel', doctorName: 'Dr. Meera Patel', rating: 5, name: 'Riya Singh', title: 'Patient and reassuring', text: 'I never felt rushed. My questions were answered patiently and the follow-up guidance was useful.', verified: true, status: 'approved' }
]

async function seed() {
  await connectDB()

  for (const doctor of doctors) {
    await Doctor.findOneAndUpdate({ slug: doctor.slug }, doctor, { upsert: true, new: true, runValidators: true })
  }

  await ClinicSettings.findOneAndUpdate(
    { key: 'default' },
    {
      key: 'default',
      totalDailyCapacity: 50,
      defaultSlotTimes: ['9:00 AM','9:30 AM','10:00 AM','10:30 AM','11:00 AM','1:30 PM','2:00 PM','3:30 PM','4:00 PM','4:30 PM','5:00 PM','5:30 PM']
    },
    { upsert: true, new: true }
  )

  if ((await Review.countDocuments()) === 0) await Review.insertMany(reviews)

  const email = String(process.env.ADMIN_EMAIL || 'admin@example.com').toLowerCase()
  const password = process.env.ADMIN_PASSWORD || 'ChangeThisStrongPassword123!'
  const passwordHash = await bcrypt.hash(password, 12)
  await User.findOneAndUpdate(
    { email },
    { name: process.env.ADMIN_NAME || 'CarePoint Admin', email, passwordHash, role: 'admin', emailVerified: true },
    { upsert: true, new: true }
  )

  console.log(`Seed complete. Admin email: ${email}`)
  console.log('Change ADMIN_PASSWORD in production if you used the example value.')
  process.exit(0)
}

seed().catch(error => {
  console.error(error)
  process.exit(1)
})
