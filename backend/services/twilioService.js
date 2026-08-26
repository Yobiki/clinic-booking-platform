import twilio from 'twilio'

let client

function enabled(value, fallback = false) {
  if (value === undefined) return fallback
  return !['false', '0', 'no', 'off'].includes(String(value).trim().toLowerCase())
}

function getClient() {
  if (!client) client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN)
  return client
}

export function normalizePhone(rawPhone) {
  const raw = String(rawPhone || '').trim()
  if (!raw) return ''
  if (raw.startsWith('+')) return `+${raw.slice(1).replace(/\D/g, '')}`

  let digits = raw.replace(/\D/g, '')
  if (digits.startsWith('00')) digits = digits.slice(2)
  const defaultCountry = String(process.env.DEFAULT_COUNTRY_CODE || '91').replace(/\D/g, '')

  if (digits.length === 10) return `+${defaultCountry}${digits}`
  if (digits.length === 11 && digits.startsWith('0')) return `+${defaultCountry}${digits.slice(1)}`
  return digits ? `+${digits}` : ''
}

function commonConfigured() {
  return Boolean(process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN)
}

export function isSmsConfigured() {
  if (!enabled(process.env.ENABLE_SMS_NOTIFICATIONS, false)) return false
  if (process.env.NOTIFICATIONS_DRY_RUN === 'true') return true
  return commonConfigured() && Boolean(process.env.TWILIO_SMS_FROM)
}

export function isWhatsAppConfigured() {
  if (!enabled(process.env.ENABLE_WHATSAPP_NOTIFICATIONS, false)) return false
  if (process.env.NOTIFICATIONS_DRY_RUN === 'true') return true
  return commonConfigured() && Boolean(process.env.TWILIO_WHATSAPP_FROM)
}

export async function sendSms({ to, body }) {
  if (!enabled(process.env.ENABLE_SMS_NOTIFICATIONS, false)) return { status: 'skipped', reason: 'sms-disabled' }
  const normalized = normalizePhone(to)
  if (!normalized) return { status: 'skipped', reason: 'missing-phone' }

  if (process.env.NOTIFICATIONS_DRY_RUN === 'true') {
    console.log(`[DRY RUN] SMS to ${normalized}: ${body}`)
    return { status: 'dry-run' }
  }
  if (!isSmsConfigured()) throw Object.assign(new Error('SMS is not configured.'), { code: 'SMS_NOT_CONFIGURED' })

  const message = await getClient().messages.create({
    to: normalized,
    from: process.env.TWILIO_SMS_FROM,
    body
  })
  return { status: 'sent', id: message.sid }
}

export async function sendWhatsApp({ to, body, variables = {} }) {
  if (!enabled(process.env.ENABLE_WHATSAPP_NOTIFICATIONS, false)) return { status: 'skipped', reason: 'whatsapp-disabled' }
  const normalized = normalizePhone(to)
  if (!normalized) return { status: 'skipped', reason: 'missing-phone' }

  if (process.env.NOTIFICATIONS_DRY_RUN === 'true') {
    console.log(`[DRY RUN] WhatsApp to ${normalized}: ${body}`)
    return { status: 'dry-run' }
  }
  if (!isWhatsAppConfigured()) throw Object.assign(new Error('WhatsApp is not configured.'), { code: 'WHATSAPP_NOT_CONFIGURED' })

  const payload = {
    to: `whatsapp:${normalized}`,
    from: process.env.TWILIO_WHATSAPP_FROM.startsWith('whatsapp:')
      ? process.env.TWILIO_WHATSAPP_FROM
      : `whatsapp:${process.env.TWILIO_WHATSAPP_FROM}`
  }

  // In production, business-initiated WhatsApp messages generally require an approved template.
  if (process.env.TWILIO_WHATSAPP_CONTENT_SID) {
    payload.contentSid = process.env.TWILIO_WHATSAPP_CONTENT_SID
    payload.contentVariables = JSON.stringify(variables)
  } else {
    payload.body = body
  }

  const message = await getClient().messages.create(payload)
  return { status: 'sent', id: message.sid }
}
