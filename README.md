# 🌤️ SkyPulse — Premium Weather SaaS

A production-grade, full-stack Weather Forecast SaaS application with Apple-level UX, real-time weather data, AI-driven suggestions, and beautiful weather animations.

![SkyPulse Preview](https://via.placeholder.com/1200x600/6366f1/ffffff?text=SkyPulse+Weather+SaaS)

## ✨ Features

### Core Weather
- 🔍 Search by city, state, and country with autocomplete
- 📍 Auto-detect location via Geolocation API
- 🌡️ Real-time temperature, feels like, humidity, wind, visibility, pressure
- 📅 7-day forecast and 24-hour hourly forecast
- 🌬️ Air Quality Index (AQI) with pollutant breakdown
- 🌅 Sunrise and sunset times
- 📊 Interactive temperature trend charts

### User Experience
- 🎨 Beautiful weather-based animations (rain, snow, storm, sunny, clouds, night)
- 🌙 Light/Dark/System theme toggle
- 🌡️ Celsius/Fahrenheit unit toggle
- 💎 Glassmorphism cards with adaptive gradient backgrounds
- ⚡ Skeleton loading states and error boundaries
- 📱 Fully responsive, mobile-first design
- 🔄 PWA support with offline caching

### User Features
- 🔐 JWT authentication + Google OAuth
- ❤️ Save favorite cities (up to 20)
- 📜 Search history tracking
- ⚙️ Personalized preferences
- 👗 AI-driven clothing recommendations
- 💡 "Best time to go outside" suggestions

## 🏗️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + TypeScript + Vite |
| Styling | Tailwind CSS + Framer Motion |
| State | Zustand + TanStack Query |
| Backend | Node.js + Express.js + TypeScript |
| Database | PostgreSQL |
| Cache | Redis |
| Auth | JWT + Google OAuth |
| Weather API | OpenWeatherMap |
| Deployment | Vercel (FE) + Render (BE) |

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- Redis (optional, for caching)
- OpenWeatherMap API key (free tier works)

### 1. Clone & Install

```bash
git clone https://github.com/your-username/skypulse-weather.git
cd skypulse-weather

# Install backend dependencies
cd backend && npm install

# Install frontend dependencies
cd ../frontend && npm install
```

### 2. Configure Environment

**Backend** (`backend/.env`):
```env
NODE_ENV=development
PORT=5000
DATABASE_URL=postgresql://postgres:password@localhost:5432/weather_saas
JWT_SECRET=your_super_secret_jwt_key_min_32_chars_long
JWT_REFRESH_SECRET=your_refresh_secret_key_min_32_chars
OPENWEATHER_API_KEY=your_openweathermap_api_key
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
FRONTEND_URL=http://localhost:3000
REDIS_URL=redis://localhost:6379
```

**Frontend** (`frontend/.env`):
```env
VITE_API_URL=http://localhost:5000/api/v1
VITE_GOOGLE_CLIENT_ID=your_google_client_id
```

### 3. Setup Database

```bash
# Create database
psql -U postgres -c "CREATE DATABASE weather_saas;"

# Run migrations
cd backend && npm run db:migrate
```

### 4. Start Development Servers

```bash
# Terminal 1 — Backend
cd backend && npm run dev

# Terminal 2 — Frontend
cd frontend && npm run dev
```

Open [http://localhost:3000](http://localhost:3000) 🎉

## 📁 Project Structure

```
skypulse-weather/
├── backend/
│   ├── src/
│   │   ├── config/          # DB, Redis, app config
│   │   ├── controllers/     # Route handlers
│   │   ├── db/              # Migrations & seeds
│   │   ├── middleware/       # Auth, rate limiting, validation
│   │   ├── routes/          # Express routers
│   │   ├── services/        # Business logic
│   │   ├── types/           # TypeScript types
│   │   ├── utils/           # Logger, JWT, AppError
│   │   ├── __tests__/       # Unit & integration tests
│   │   ├── app.ts           # Express app setup
│   │   └── server.ts        # Server entry point
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── layout/      # Navbar, Layout
│   │   │   ├── ui/          # SearchBar, Skeletons, ErrorBoundary
│   │   │   └── weather/     # Weather cards, charts, animations
│   │   ├── hooks/           # useWeather, useTheme
│   │   ├── lib/             # API client, weather utilities
│   │   ├── pages/           # Home, Favorites, Dashboard, Settings, Login
│   │   ├── store/           # Zustand stores (auth, weather)
│   │   ├── types/           # TypeScript types
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── .env.example
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.ts
│
└── README.md
```

## 🗄️ Database Schema

```sql
users              -- User accounts (email/password + Google OAuth)
preferences        -- Per-user settings (units, theme, notifications)
saved_locations    -- Favorite cities (up to 20 per user)
search_history     -- Search tracking (last 50 per user)
notifications      -- Weather alerts and system notifications
```

## 🔌 API Endpoints

### Weather
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/weather/search?q=London` | Search cities |
| GET | `/api/v1/weather/current?lat=51.5&lon=-0.1` | Current weather |
| GET | `/api/v1/weather/forecast?lat=51.5&lon=-0.1` | 5-day forecast |
| GET | `/api/v1/weather/air-quality?lat=51.5&lon=-0.1` | Air quality |
| GET | `/api/v1/weather/complete?lat=51.5&lon=-0.1` | All data combined |

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/auth/register` | Register |
| POST | `/api/v1/auth/login` | Login |
| POST | `/api/v1/auth/google` | Google OAuth |
| GET | `/api/v1/auth/profile` | Get profile (auth) |
| PATCH | `/api/v1/auth/profile` | Update profile (auth) |

### Locations
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/locations` | Get saved locations (auth) |
| POST | `/api/v1/locations` | Save location (auth) |
| DELETE | `/api/v1/locations/:id` | Remove location (auth) |
| PATCH | `/api/v1/locations/:id/default` | Set default (auth) |

## 🚢 Deployment

### Frontend → Vercel

```bash
cd frontend
npm install -g vercel
vercel --prod
```

Set environment variables in Vercel dashboard:
- `VITE_API_URL` → your Render backend URL
- `VITE_GOOGLE_CLIENT_ID` → your Google Client ID

### Backend → Render

1. Push code to GitHub
2. Create new Web Service on [render.com](https://render.com)
3. Connect your repository
4. Set build command: `npm install && npm run build`
5. Set start command: `npm start`
6. Add environment variables from `.env.example`
7. Create a PostgreSQL database on Render and link it

Or use the included `render.yaml` for one-click deployment.

## 🧪 Running Tests

```bash
cd backend
npm test              # Run all tests
npm run test:watch    # Watch mode
```

## 🔑 Getting API Keys

### OpenWeatherMap (Required)
1. Sign up at [openweathermap.org](https://openweathermap.org/api)
2. Go to API Keys section
3. Copy your key (free tier: 1000 calls/day)
4. For OneCall API 3.0, subscribe to the free plan (1000 calls/day)

### Google OAuth (Optional)
1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project
3. Enable Google+ API
4. Create OAuth 2.0 credentials
5. Add authorized origins: `http://localhost:3000` and your production URL

## 📊 Performance

- Lighthouse Score: ≥ 95
- Redis caching: 10-30 min TTL per endpoint
- React Query: 5 min stale time, auto-refetch every 10 min
- PWA: Offline support with service worker caching
- Code splitting: Lazy-loaded routes
- Image optimization: WebP format, lazy loading

## 🛡️ Security

- Helmet.js for HTTP security headers
- Rate limiting (100 req/15min global, 10 req/15min auth)
- Input validation with express-validator
- JWT with short expiry + refresh tokens
- bcrypt password hashing (12 rounds)
- CORS configured for specific origins
- SQL injection prevention via parameterized queries

## 📄 License

MIT License — see [LICENSE](LICENSE) for details.

---

Built with ❤️ using React, Node.js, and OpenWeatherMap API
