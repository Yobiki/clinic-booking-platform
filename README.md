# CarePoint Clinic Booking Platform

Full-stack clinic appointment platform with a React/Vite frontend and a Node.js/Express/MongoDB backend.

## Included

- Patient registration and login
- 6-digit email verification before patient login/booking
- Separate admin login and protected admin dashboard
- Doctor directory and appointment availability
- Protected appointment booking and patient appointment history
- Appointment confirmation email
- Appointment confirmation SMS
- Appointment confirmation WhatsApp message
- MongoDB Atlas persistence
- Render backend deployment configuration
- Vercel frontend SPA rewrite configuration

## Deployment split

- **Vercel:** repository root (React/Vite frontend)
- **Render:** `backend` root directory (Express API)
- **MongoDB Atlas:** database

See:

- `DEPLOYMENT.md`
- `AUTHENTICATION.md`
- `NOTIFICATIONS.md`
- `backend/.env.example`
