# CarePoint Deployment Checklist

## 1. Render backend

Use:

```text
Root Directory: backend
Build Command: npm install
Start Command: npm start
Health Check Path: /api/health
```

For the deployment URLs used during this setup, the frontend origin is:

```text
FRONTEND_URL=https://clinic-booking-platform-three.vercel.app
```

Add all provider variables from `backend/.env.example`.

After deployment, verify:

```text
https://clinic-booking-platform-1-rd1f.onrender.com/api/health
```

Expected notification capabilities after all providers are configured:

```json
{
  "notifications": {
    "email": true,
    "sms": true,
    "whatsapp": true
  }
}
```

## 2. Vercel frontend

Use Vite with the repository root, not `src` and not `backend`.

Environment variable:

```text
VITE_API_URL=https://clinic-booking-platform-1-rd1f.onrender.com/api
```

Use **Config**, not Secret, for `VITE_API_URL` because Vite exposes `VITE_` variables to the browser.

Redeploy Vercel after changing the variable.

## 3. Test patient verification

1. Open `/register`.
2. Create a new patient account with an email you can access.
3. Check for the 6-digit email code.
4. Enter it at `/verify-email`.
5. Login and book an appointment.

## 4. Test booking notifications

After a successful booking:

- Check the patient's email inbox.
- Check the patient's SMS inbox.
- Check WhatsApp.
- Check Render logs for provider results.

If `/api/health` reports a notification channel as `false`, that channel is disabled or missing required environment variables.
