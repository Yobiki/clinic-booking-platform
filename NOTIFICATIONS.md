# CarePoint Verification & Appointment Notifications

This build adds real provider integrations for:

- Patient registration email verification with a 6-digit OTP
- Appointment confirmation email
- Appointment confirmation SMS
- Appointment confirmation WhatsApp message

## Flow

1. Patient registers at `/register`.
2. Backend creates the account and emails a 6-digit verification code.
3. Patient enters the code at `/verify-email`.
4. The verified patient can sign in and book.
5. After MongoDB saves a successful appointment, the backend dispatches confirmation notifications.

The booking response does not wait for SMS/WhatsApp/email providers, so a slow provider will not leave the UI stuck on `Confirming...`.

## Email provider

The backend uses SMTP via Nodemailer. You can use any SMTP provider such as Brevo SMTP, SendGrid SMTP, Amazon SES SMTP, or Gmail with an App Password.

Render variables:

```text
ENABLE_EMAIL_NOTIFICATIONS=true
SMTP_HOST=...
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=...
SMTP_PASS=...
EMAIL_FROM=CarePoint Clinic <appointments@yourdomain.com>
```

Email verification is controlled by:

```text
REQUIRE_EMAIL_VERIFICATION=true
EMAIL_VERIFICATION_MINUTES=15
EMAIL_VERIFICATION_RESEND_SECONDS=60
```

## SMS provider

SMS is implemented with Twilio.

```text
ENABLE_SMS_NOTIFICATIONS=true
TWILIO_ACCOUNT_SID=...
TWILIO_AUTH_TOKEN=...
TWILIO_SMS_FROM=+1...
DEFAULT_COUNTRY_CODE=91
```

Patients should enter a valid mobile number. Numbers without `+` are normalized with `DEFAULT_COUNTRY_CODE`; the default is India (`91`).

## WhatsApp provider

WhatsApp is also implemented with Twilio.

```text
ENABLE_WHATSAPP_NOTIFICATIONS=true
TWILIO_ACCOUNT_SID=...
TWILIO_AUTH_TOKEN=...
TWILIO_WHATSAPP_FROM=whatsapp:+1...
```

For sandbox testing, Twilio can accept a normal message body. For production business-initiated WhatsApp messages, WhatsApp/Twilio may require an approved template. When you have one, set:

```text
TWILIO_WHATSAPP_CONTENT_SID=HX...
```

The appointment template receives these variables:

```text
1 = patient name
2 = appointment ID
3 = doctor name
4 = appointment date
5 = appointment time
6 = clinic name
```

## Render deployment

Render backend settings:

```text
Root Directory: backend
Build Command: npm install
Start Command: npm start
Health Check Path: /api/health
```

After adding/changing environment variables, use **Save, rebuild, and deploy**.

Check:

```text
https://YOUR-RENDER-SERVICE.onrender.com/api/health
```

The response includes non-secret capability flags:

```json
{
  "status": "ok",
  "notifications": {
    "email": true,
    "sms": true,
    "whatsapp": true
  }
}
```

If a flag is false, that provider is disabled or missing required environment variables.

## Vercel

Vercel only needs the public backend address:

```text
VITE_API_URL=https://YOUR-RENDER-SERVICE.onrender.com/api
```

Use Vercel **Config** for `VITE_API_URL`. Do not put SMTP, MongoDB, JWT, or Twilio secrets in Vercel or in any `VITE_` variable.

## Security / production notes

- Rotate any credential that has ever appeared in a screenshot, chat, commit, or public log.
- WhatsApp and SMS delivery are subject to provider account status, recipient country rules, sender registration, templates, consent, and telecom regulations.
- For India, production SMS may require DLT/sender/template registration depending on your provider and traffic type.
- Use a verified sender/domain for production email delivery.
- Provider failures are logged on Render but do not cancel a successfully saved appointment.
