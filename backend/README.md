# CarePoint Clinic Backend

Node.js + Express + MongoDB backend for the CarePoint React clinic booking frontend.

## Features

- MongoDB Atlas via Mongoose
- Doctors CRUD
- Doctor slot availability
- Daily clinic capacity
- Appointment booking, lookup, cancellation, rescheduling and status management
- Doctor and clinic reviews with admin moderation
- Patient registration/login with email OTP verification
- Admin JWT login
- Admin dashboard statistics
- Slot/capacity/holiday settings
- Appointment confirmation email, SMS and WhatsApp provider integrations
- CORS configuration for Vercel
- Render-ready `npm start`

## Local setup

1. Copy `.env.example` to `.env`.
2. Set `MONGODB_URI`.
3. Set `JWT_SECRET`.
4. Set your frontend URL in `FRONTEND_URL`.
5. Configure SMTP for verification/confirmation email and Twilio for SMS/WhatsApp (see `../NOTIFICATIONS.md`).
6. Install packages: `npm install`
7. Seed doctors/admin: `npm run seed`
8. Start: `npm run dev`

The API starts on `http://localhost:5000` by default.

## Render settings

If this backend folder is inside the same GitHub repository as the frontend:

- Root Directory: `backend`
- Build Command: `npm install`
- Start Command: `npm start`
- Health Check Path: `/api/health`

Add these Environment Variables in Render:

- `NODE_ENV=production`
- `MONGODB_URI=...`
- `FRONTEND_URL=https://YOUR-VERCEL-PROJECT.vercel.app`
- `JWT_SECRET=...`
- `JWT_EXPIRES_IN=7d`
- `ADMIN_NAME=CarePoint Admin`
- `ADMIN_EMAIL=your-admin-email@example.com`
- `ADMIN_PASSWORD=your-strong-password`
- Email/SMTP/Twilio variables shown in `.env.example`

Do not set `PORT` on Render unless you specifically need to. Render supplies it automatically.

After the first successful deployment, open Render Shell and run:

```bash
npm run seed
```

If the free plan does not provide Shell access, run the seed script locally against the same Atlas database before deployment, or temporarily change the Render Start Command to `npm run seed && npm start` for one deployment and then change it back to `npm start`.

## Vercel frontend setting

In Vercel → Project → Settings → Environment Variables:

```text
VITE_API_URL=https://YOUR-RENDER-SERVICE.onrender.com/api
```

Redeploy the Vercel frontend after changing the environment variable.

## Useful API endpoints

Public:

- `GET /api/health`
- `GET /api/availability?date=2026-08-26`
- `GET /api/doctors`
- `GET /api/doctors/:slug`
- `GET /api/doctors/:slug/slots?date=2026-08-26`
- `POST /api/appointments`
- `GET /api/appointments/:appointmentId`
- `PATCH /api/appointments/:appointmentId/cancel`
- `PATCH /api/appointments/:appointmentId/reschedule`
- `GET /api/reviews`
- `POST /api/reviews`
- `POST /api/auth/register`
- `POST /api/auth/verify-email`
- `POST /api/auth/resend-verification`
- `POST /api/auth/login`

Admin (Bearer token required):

- `GET /api/admin/dashboard`
- `GET /api/admin/settings`
- `PUT /api/admin/settings`
- `POST /api/doctors`
- `PUT /api/doctors/:slug`
- `DELETE /api/doctors/:slug`
- `PATCH /api/appointments/:appointmentId/status`
- `GET /api/reviews/admin/all`
- `PATCH /api/reviews/:id`
- `DELETE /api/reviews/:id`
