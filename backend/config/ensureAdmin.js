import bcrypt from 'bcryptjs'
import User from '../models/User.js'

export async function ensureAdminAccount() {
  const email = String(process.env.ADMIN_EMAIL || '').trim().toLowerCase()
  const password = String(process.env.ADMIN_PASSWORD || '')
  if (!email || !password) {
    console.log('Admin bootstrap skipped: set ADMIN_EMAIL and ADMIN_PASSWORD to create the admin login.')
    return
  }
  const existing = await User.findOne({ email })
  if (existing) {
    if (existing.role !== 'admin' || !existing.emailVerified) { existing.role = 'admin'; existing.emailVerified = true; await existing.save() }
    console.log(`Admin account ready: ${email}`)
    return
  }
  const passwordHash = await bcrypt.hash(password, 12)
  await User.create({ name: process.env.ADMIN_NAME || 'CarePoint Admin', email, passwordHash, role: 'admin', emailVerified: true })
  console.log(`Admin account created: ${email}`)
}
