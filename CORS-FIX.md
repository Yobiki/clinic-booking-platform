# Vercel ↔ Render CORS Fix

This build allows both the exact `FRONTEND_URL` and Vercel production/preview hostnames that begin with the configured project prefix.

## Render environment variables

```env
FRONTEND_URL=https://your-current-vercel-domain.vercel.app
VERCEL_PROJECT_PREFIX=clinic-booking-platform
```

Do not add a trailing slash to `FRONTEND_URL`. If you use a custom Vercel domain, add it to `FRONTEND_URL`. Multiple exact URLs can be comma-separated.

## Vercel environment variable

```env
VITE_API_URL=https://YOUR-RENDER-SERVICE.onrender.com/api
```

After changing either environment variable, redeploy the corresponding service.

## Test

1. Open `https://YOUR-RENDER-SERVICE.onrender.com/api/health`. It should return JSON with `status: ok`.
2. Redeploy Vercel so `VITE_API_URL` is baked into the Vite build.
3. Open `/register` and create an account.
4. If the request still fails, Render logs will now print the exact blocked origin as `CORS blocked origin: ...`.

The frontend also reports a clearer network error showing the API URL it attempted to contact.
