# 🚀 Deployment Guide

## Frontend → Vercel

### Option A: Vercel CLI

```bash
cd frontend
npm install -g vercel
vercel login
vercel --prod
```

### Option B: GitHub Integration

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com) → New Project
3. Import your repository
4. Set **Root Directory** to `frontend`
5. Framework: **Vite**
6. Add environment variables:
   - `VITE_API_URL` = `https://your-backend.onrender.com/api/v1`
   - `VITE_GOOGLE_CLIENT_ID` = your Google Client ID
7. Deploy

---

## Backend → Render

### Option A: render.yaml (Recommended)

1. Push code to GitHub
2. Go to [render.com](https://render.com) → New → Blueprint
3. Connect your repository
4. Render will read `backend/render.yaml` automatically
5. Fill in the required environment variables:
   - `OPENWEATHER_API_KEY`
   - `GOOGLE_CLIENT_ID`
   - `GOOGLE_CLIENT_SECRET`
   - `FRONTEND_URL` (your Vercel URL)

### Option B: Manual Setup

1. Go to [render.com](https://render.com) → New → Web Service
2. Connect your GitHub repository
3. Configure:
   - **Root Directory**: `backend`
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm start`
   - **Environment**: Node
4. Add environment variables (see `backend/.env.example`)
5. Create a PostgreSQL database:
   - New → PostgreSQL
   - Copy the connection string to `DATABASE_URL`
6. Run migrations after first deploy:
   - Go to Shell tab in Render
   - Run: `npm run db:migrate`

---

## Backend → Railway

```bash
npm install -g @railway/cli
railway login
cd backend
railway init
railway up
```

Add environment variables in Railway dashboard.

---

## Database Setup (Production)

After deploying the backend, run migrations:

```bash
# Via Render Shell
npm run db:migrate

# Via Railway
railway run npm run db:migrate

# Via direct connection
DATABASE_URL=your_prod_url npm run db:migrate
```

---

## Redis Setup (Optional but Recommended)

### Render
- New → Redis
- Copy the Redis URL to `REDIS_URL` env var

### Upstash (Free tier)
1. Sign up at [upstash.com](https://upstash.com)
2. Create a Redis database
3. Copy the connection URL to `REDIS_URL`

---

## Post-Deployment Checklist

- [ ] Backend health check: `GET https://your-api.onrender.com/health`
- [ ] Frontend loads correctly
- [ ] Weather search works
- [ ] User registration/login works
- [ ] Google OAuth configured with production URLs
- [ ] CORS set to production frontend URL
- [ ] Database migrations ran successfully
- [ ] SSL certificates active (automatic on Vercel/Render)

---

## Custom Domain

### Vercel
1. Go to Project Settings → Domains
2. Add your domain
3. Update DNS records as instructed

### Render
1. Go to Service Settings → Custom Domains
2. Add your domain
3. Update DNS records

---

## Environment Variables Reference

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | ✅ | PostgreSQL connection string |
| `JWT_SECRET` | ✅ | Min 32 chars, random string |
| `JWT_REFRESH_SECRET` | ✅ | Min 32 chars, random string |
| `OPENWEATHER_API_KEY` | ✅ | From openweathermap.org |
| `FRONTEND_URL` | ✅ | Your Vercel URL |
| `GOOGLE_CLIENT_ID` | ⚡ | For Google OAuth |
| `GOOGLE_CLIENT_SECRET` | ⚡ | For Google OAuth |
| `REDIS_URL` | 💡 | For caching (optional) |
