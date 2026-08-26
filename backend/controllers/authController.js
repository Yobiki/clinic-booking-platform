import bcrypt from 'bcryptjs'
import crypto from 'crypto'
import jwt from 'jsonwebtoken'
import User from '../models/User.js'
import { sendVerificationEmail } from '../services/notificationService.js'

function signToken(user) {
  const secret = process.env.JWT_SECRET
  if (!secret) throw Object.assign(new Error('JWT_SECRET is not configured'), { status: 500 })
  return jwt.sign({ sub: user._id.toString(), role: user.role }, secret, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  })
}

function publicUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone || '',
    role: user.role,
    emailVerified: user.role === 'admin' ? true : Boolean(user.emailVerified)
  }
}

function verificationRequired() {
  return !['false', '0', 'no', 'off'].includes(String(process.env.REQUIRE_EMAIL_VERIFICATION ?? 'true').trim().toLowerCase())
}

function verificationMinutes() {
  const value = Number(process.env.EMAIL_VERIFICATION_MINUTES || 15)
  return Number.isFinite(value) && value > 0 ? value : 15
}

function createCode() {
  return String(crypto.randomInt(100000, 1000000))
}

function hashCode(code) {
  return crypto.createHash('sha256').update(String(code)).digest('hex')
}

function setVerificationCode(user, code) {
  user.emailVerificationCodeHash = hashCode(code)
  user.emailVerificationExpires = new Date(Date.now() + verificationMinutes() * 60_000)
  user.emailVerificationSentAt = new Date()
}

async function dispatchVerification(user) {
  const code = createCode()
  setVerificationCode(user, code)
  await user.save()
  await sendVerificationEmail({ name: user.name, email: user.email, code })
  return code
}

export async function register(req, res) {
  const { name, email, phone = '', password } = req.body
  if (!name || !email || !password) return res.status(400).json({ message: 'Name, email and password are required' })
  if (String(password).length < 8) return res.status(400).json({ message: 'Password must be at least 8 characters' })

  const normalizedEmail = String(email).trim().toLowerCase()
  const exists = await User.findOne({ email: normalizedEmail })
  if (exists) {
    if (exists.role === 'user' && !exists.emailVerified) {
      return res.status(409).json({
        message: 'This email is already registered but not verified. Use the verification page to resend a code.',
        code: 'EMAIL_NOT_VERIFIED',
        email: normalizedEmail
      })
    }
    return res.status(409).json({ message: 'An account already exists with this email' })
  }

  const passwordHash = await bcrypt.hash(String(password), 12)
  const needsVerification = verificationRequired()
  const user = new User({
    name: String(name).trim(),
    email: normalizedEmail,
    phone: String(phone).trim(),
    passwordHash,
    role: 'user',
    emailVerified: !needsVerification
  })

  if (!needsVerification) {
    await user.save()
    const token = signToken(user)
    return res.status(201).json({ token, user: publicUser(user), requiresVerification: false })
  }

  let emailSent = false
  let emailError = ''
  try {
    await dispatchVerification(user)
    emailSent = true
  } catch (error) {
    // Keep the account so the patient can use Resend Verification after SMTP is fixed.
    if (user.isNew) await user.save()
    emailError = error.message
    console.error(`Verification email failed for ${normalizedEmail}:`, error.message)
  }

  const payload = {
    requiresVerification: true,
    email: normalizedEmail,
    emailSent,
    message: emailSent
      ? 'Account created. Check your email for the 6-digit verification code.'
      : 'Account created, but the verification email could not be sent. Check email settings and use Resend Verification.'
  }

  if (process.env.NODE_ENV !== 'production' && process.env.NOTIFICATIONS_DRY_RUN === 'true') {
    payload.debug = 'Verification email was logged by dry-run mode.'
  }
  if (!emailSent && process.env.NODE_ENV !== 'production') payload.emailError = emailError

  return res.status(201).json(payload)
}

export async function verifyEmail(req, res) {
  const email = String(req.body.email || '').trim().toLowerCase()
  const code = String(req.body.code || '').trim()
  if (!email || !/^\d{6}$/.test(code)) return res.status(400).json({ message: 'Email and a 6-digit verification code are required' })

  const user = await User.findOne({ email }).select('+emailVerificationCodeHash')
  if (!user) return res.status(404).json({ message: 'Account not found' })
  if (user.role === 'admin' || user.emailVerified) {
    const token = signToken(user)
    return res.json({ token, user: publicUser(user), message: 'Email is already verified' })
  }
  if (!user.emailVerificationCodeHash || !user.emailVerificationExpires) {
    return res.status(400).json({ message: 'No active verification code. Request a new code.' })
  }
  if (user.emailVerificationExpires.getTime() < Date.now()) {
    return res.status(410).json({ message: 'Verification code expired. Request a new code.', code: 'VERIFICATION_EXPIRED' })
  }
  if (hashCode(code) !== user.emailVerificationCodeHash) {
    return res.status(400).json({ message: 'Incorrect verification code', code: 'INVALID_VERIFICATION_CODE' })
  }

  user.emailVerified = true
  user.emailVerificationCodeHash = ''
  user.emailVerificationExpires = undefined
  user.emailVerificationSentAt = undefined
  await user.save()

  const token = signToken(user)
  return res.json({ token, user: publicUser(user), message: 'Email verified successfully' })
}

export async function resendVerification(req, res) {
  const email = String(req.body.email || '').trim().toLowerCase()
  if (!email) return res.status(400).json({ message: 'Email is required' })

  const user = await User.findOne({ email })
  if (!user) return res.status(404).json({ message: 'Account not found' })
  if (user.role === 'admin' || user.emailVerified) return res.status(400).json({ message: 'This email is already verified' })

  const cooldownSeconds = Number(process.env.EMAIL_VERIFICATION_RESEND_SECONDS || 60)
  if (user.emailVerificationSentAt) {
    const waitMs = cooldownSeconds * 1000 - (Date.now() - user.emailVerificationSentAt.getTime())
    if (waitMs > 0) {
      return res.status(429).json({ message: `Please wait ${Math.ceil(waitMs / 1000)} seconds before requesting another code.` })
    }
  }

  try {
    await dispatchVerification(user)
    return res.json({ message: 'A new verification code has been sent.', email })
  } catch (error) {
    console.error(`Verification resend failed for ${email}:`, error.message)
    return res.status(503).json({ message: 'Unable to send verification email right now. Check email provider settings.' })
  }
}

export async function login(req, res) {
  const { email, password } = req.body
  if (!email || !password) return res.status(400).json({ message: 'Email and password are required' })

  const normalizedEmail = String(email).trim().toLowerCase()
  const user = await User.findOne({ email: normalizedEmail }).select('+passwordHash')
  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({ message: 'Invalid email or password' })
  }

  if (verificationRequired() && user.role !== 'admin' && !user.emailVerified) {
    return res.status(403).json({
      message: 'Please verify your email before signing in.',
      code: 'EMAIL_NOT_VERIFIED',
      email: normalizedEmail
    })
  }

  const token = signToken(user)
  res.json({ token, user: publicUser(user) })
}

export async function me(req, res) {
  res.json({ user: publicUser(req.user) })
}
