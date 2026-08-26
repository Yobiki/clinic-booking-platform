# CarePoint Authentication Setup

This version includes separate patient and administrator authentication plus patient email verification.

## Patient

- Register: `/register`
- Verify email OTP: `/verify-email`
- Login: `/login`
- Protected booking: `/book`
- Protected appointment dashboard: `/appointments`

API:

- `POST /api/auth/register`
- `POST /api/auth/verify-email`
- `POST /api/auth/resend-verification`
- `POST /api/auth/login`
- `GET /api/auth/me`

By default, a new patient cannot receive a login JWT until the email address is verified.

## Administrator

- Admin login: `/admin/login`
- Protected dashboard: `/admin`
- Admin API routes require an admin JWT.
- The bootstrap admin is marked email-verified automatically.

## Render environment variables

Core variables:

- `MONGODB_URI`
- `FRONTEND_URL=https://YOUR-VERCEL-DOMAIN.vercel.app`
- `JWT_SECRET` (long random value)
- `JWT_EXPIRES_IN=7d`
- `ADMIN_NAME=CarePoint Admin`
- `ADMIN_EMAIL=your-admin-email`
- `ADMIN_PASSWORD=your-strong-admin-password`

Email verification:

- `REQUIRE_EMAIL_VERIFICATION=true`
- `EMAIL_VERIFICATION_MINUTES=15`
- `EMAIL_VERIFICATION_RESEND_SECONDS=60`
- SMTP variables from `backend/.env.example`

When the backend starts, it creates the configured admin account if it does not already exist.

## Vercel environment variable

Set:

```text
VITE_API_URL=https://YOUR-RENDER-SERVICE.onrender.com/api
```

Redeploy both Render and Vercel after changing environment variables.

## Security note

The starter frontend stores the JWT in browser localStorage. For a higher-security production deployment, migrate authentication to Secure, HttpOnly, SameSite cookies and add CSRF protection.
