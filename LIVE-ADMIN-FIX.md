# Live Admin Appointment Fix

This build replaces the hard-coded demo data in the admin dashboard and appointment management screen with real API data from MongoDB.

## What changed

- `/admin/appointments` loads real appointments using `GET /api/appointments` with the admin JWT.
- Newly created bookings appear automatically; the page polls every 10 seconds and refreshes when the browser window regains focus.
- Admin can search/filter real appointments.
- Admin can update appointment status to Pending, Confirmed, Completed, or Cancelled.
- `/admin` dashboard statistics now come from `GET /api/admin/dashboard`.
- Latest bookings and the 7-day appointment chart are generated from live appointment data.

## Deployment

1. Push this updated project to the same GitHub repository.
2. Render: Root Directory `backend`, Build Command `npm install`, Start Command `npm start`.
3. Vercel: frontend project root, `VITE_API_URL=https://YOUR-RENDER-SERVICE.onrender.com/api`.
4. Redeploy Render first, then Vercel.
5. Sign out and back into `/admin/login` if the browser has an old token.
