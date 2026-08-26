# Live Doctor & Review Admin Fix

This patch replaces the remaining demo-only doctor/review admin screens with the real API.

## Doctor admin
- Loads doctors from MongoDB.
- Add doctor modal.
- Edit doctor modal.
- Archive/remove doctor.
- Restore archived doctor.
- Auto-generates the doctor slug from the doctor name when creating a doctor.

## Reviews
- Public review submissions are now POSTed to `/api/reviews` and stored as `pending`.
- Admin `/admin/reviews` loads every review, including pending reviews.
- Approve, hide, delete and respond actions are connected to the backend.
- Admin review list refreshes every 10 seconds and when the browser regains focus.
- Only approved reviews appear publicly.

## Deployment
Deploy the backend update to Render first, then deploy the frontend to Vercel.
