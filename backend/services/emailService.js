import nodemailer from 'nodemailer'

let transporter

function enabled(value, fallback = true) {
  if (value === undefined) return fallback
  return !['false', '0', 'no', 'off'].includes(String(value).trim().toLowerCase())
}

export function isEmailConfigured() {
  if (!enabled(process.env.ENABLE_EMAIL_NOTIFICATIONS, true)) return false
  if (process.env.NOTIFICATIONS_DRY_RUN === 'true') return true
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS && (process.env.EMAIL_FROM || process.env.SMTP_USER))
}

function getTransporter() {
  if (transporter) return transporter
  const port = Number(process.env.SMTP_PORT || 587)
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: String(process.env.SMTP_SECURE || '').toLowerCase() === 'true' || port === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  })
  return transporter
}

export async function sendEmail({ to, subject, text, html }) {
  if (!enabled(process.env.ENABLE_EMAIL_NOTIFICATIONS, true)) {
    return { status: 'skipped', reason: 'email-disabled' }
  }

  if (process.env.NOTIFICATIONS_DRY_RUN === 'true') {
    console.log(`[DRY RUN] Email to ${to}: ${subject}`)
    return { status: 'dry-run' }
  }

  if (!isEmailConfigured()) {
    const error = new Error('Email is not configured. Set SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS and EMAIL_FROM.')
    error.code = 'EMAIL_NOT_CONFIGURED'
    throw error
  }

  const info = await getTransporter().sendMail({
    from: process.env.EMAIL_FROM || process.env.SMTP_USER,
    to,
    subject,
    text,
    html
  })

  return { status: 'sent', id: info.messageId }
}
