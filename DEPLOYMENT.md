# Vercel + Render Deployment

## Frontend (Vercel)

The React/Vite frontend stays at the repository root.

Add this Vercel Environment Variable:

```text
VITE_API_URL=https://YOUR-RENDER-SERVICE.onrender.com/api
```

Then redeploy Vercel.

## Backend (Render)

Create a Render Web Service from the same GitHub repository.

Use exactly:

```text
Root Directory: backend
Build Command: npm install
Start Command: npm start
Health Check Path: /api/health
```

Do **not** set Root Directory to `src`.

Add the backend variables shown in `backend/.env.example`.

## MongoDB Atlas

1. Create a free MongoDB Atlas database.
2. Create a database user.
3. In Network Access, allow Render to connect. For a simple first deployment you can use `0.0.0.0/0`, then tighten access later where practical.
4. Copy the MongoDB connection string into Render as `MONGODB_URI`.

## Seed initial doctors and admin

Run in the `backend` directory with the same Atlas environment variables:

```bash
npm install
npm run seed
```

## Verify backend

Visit:

```text
https://YOUR-RENDER-SERVICE.onrender.com/api/health
```

You should see JSON with `status: "ok"`.


## Notifications

For patient verification and appointment email/SMS/WhatsApp, configure the provider variables listed in `backend/.env.example` and `NOTIFICATIONS.md`, then redeploy Render.
