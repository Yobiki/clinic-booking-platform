import { sendEmail, isEmailConfigured } from './emailService.js'
import { isSmsConfigured, isWhatsAppConfigured, sendSms, sendWhatsApp } from './twilioService.js'

function escapeHtml(value = '') {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;')
}

export function notificationCapabilities() {
  return {
    email: isEmailConfigured(),
    sms: isSmsConfigured(),
    whatsapp: isWhatsAppConfigured()
  }
}

export async function sendVerificationEmail({ name, email, code }) {
  const minutes = Number(process.env.EMAIL_VERIFICATION_MINUTES || 15)
  const frontend = String(process.env.FRONTEND_URL || 'http://localhost:5173').split(',')[0].trim()
  const verifyUrl = `${frontend}/verify-email?email=${encodeURIComponent(email)}`
  const clinicName = process.env.CLINIC_NAME || 'CarePoint Clinic'

  return sendEmail({
    to: email,
    subject: `${clinicName} email verification code`,
    text: `Hello ${name}, your ${clinicName} verification code is ${code}. It expires in ${minutes} minutes. Open ${verifyUrl} to verify your email.`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:24px;color:#0f172a">
        <h2 style="margin:0 0 12px">Verify your email</h2>
        <p>Hello ${escapeHtml(name)},</p>
        <p>Use this verification code to finish creating your ${escapeHtml(clinicName)} account:</p>
        <div style="font-size:34px;font-weight:800;letter-spacing:8px;padding:18px 0;color:#0f766e">${escapeHtml(code)}</div>
        <p>This code expires in ${minutes} minutes.</p>
        <p><a href="${verifyUrl}">Open the verification page</a></p>
        <p style="font-size:12px;color:#64748b">If you did not create this account, you can ignore this email.</p>
      </div>`
  })
}

function appointmentMessage(a) {
  const clinicName = process.env.CLINIC_NAME || 'CarePoint Clinic'
  const clinicPhone = process.env.CLINIC_PHONE ? ` Contact: ${process.env.CLINIC_PHONE}.` : ''
  return `${clinicName}: Appointment confirmed. ID ${a.appointmentId}. Doctor: ${a.doctorName}. Date: ${a.date}. Time: ${a.time}. Patient: ${a.name}.${clinicPhone}`
}

export async function sendAppointmentConfirmations(appointment) {
  const a = appointment
  const body = appointmentMessage(a)
  const clinicName = process.env.CLINIC_NAME || 'CarePoint Clinic'

  const tasks = []

  if (isEmailConfigured()) {
    tasks.push(
      sendEmail({
        to: a.email,
        subject: `${clinicName} appointment confirmed – ${a.appointmentId}`,
        text: `${body}\nConsultation fee: ₹${a.fee ?? 0}.`,
        html: `
          <div style="font-family:Arial,sans-serif;max-width:620px;margin:auto;padding:24px;color:#0f172a">
            <div style="font-size:12px;font-weight:800;letter-spacing:.12em;color:#0f766e">APPOINTMENT CONFIRMED</div>
            <h2 style="margin:8px 0 20px">${escapeHtml(clinicName)}</h2>
            <table style="width:100%;border-collapse:collapse">
              <tr><td style="padding:8px;color:#64748b">Appointment ID</td><td style="padding:8px;font-weight:700">${escapeHtml(a.appointmentId)}</td></tr>
              <tr><td style="padding:8px;color:#64748b">Doctor</td><td style="padding:8px;font-weight:700">${escapeHtml(a.doctorName)}</td></tr>
              <tr><td style="padding:8px;color:#64748b">Date</td><td style="padding:8px;font-weight:700">${escapeHtml(a.date)}</td></tr>
              <tr><td style="padding:8px;color:#64748b">Time</td><td style="padding:8px;font-weight:700">${escapeHtml(a.time)}</td></tr>
              <tr><td style="padding:8px;color:#64748b">Patient</td><td style="padding:8px;font-weight:700">${escapeHtml(a.name)}</td></tr>
              <tr><td style="padding:8px;color:#64748b">Consultation fee</td><td style="padding:8px;font-weight:700">₹${escapeHtml(a.fee ?? 0)}</td></tr>
            </table>
            <p style="margin-top:22px;color:#475569">Please arrive a little early and keep your appointment ID for reference.</p>
          </div>`
      }).then(result => ({ channel: 'email', ...result }))
    )
  }

  if (isSmsConfigured()) {
    tasks.push(sendSms({ to: a.phone, body }).then(result => ({ channel: 'sms', ...result })))
  }

  if (isWhatsAppConfigured()) {
    tasks.push(
      sendWhatsApp({
        to: a.phone,
        body,
        variables: {
          1: a.name,
          2: a.appointmentId,
          3: a.doctorName,
          4: a.date,
          5: a.time,
          6: clinicName
        }
      }).then(result => ({ channel: 'whatsapp', ...result }))
    )
  }

  if (!tasks.length) {
    console.log(`Appointment ${a.appointmentId}: notifications skipped because no channels are configured.`)
    return []
  }

  const settled = await Promise.allSettled(tasks)
  const results = settled.map(result => {
    if (result.status === 'fulfilled') return result.value
    return { channel: 'unknown', status: 'failed', error: result.reason?.message || String(result.reason) }
  })

  console.log(`Appointment ${a.appointmentId} notification results:`, results)
  return results
}
