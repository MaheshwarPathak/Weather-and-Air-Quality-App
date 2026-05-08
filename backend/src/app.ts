import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import { config } from './config';
import { globalRateLimiter } from './middleware/rateLimiter';
import { errorHandler, notFound } from './middleware/errorHandler';
import { logger } from './utils/logger';

// Routes
import authRoutes from './routes/auth';
import weatherRoutes from './routes/weather';
import locationRoutes from './routes/locations';
import preferencesRoutes from './routes/preferences';

const app = express();

// Security middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));

// CORS
app.use(cors({
  origin: [config.cors.frontendUrl, 'http://localhost:3000', 'http://localhost:5173'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Session-Id'],
}));

// Compression
app.use(compression());

// Body parsing
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// Logging
if (config.env !== 'test') {
  app.use(morgan('combined', {
    stream: { write: (message) => logger.info(message.trim()) },
  }));
}

// Rate limiting
app.use('/api', globalRateLimiter);

// Health check
app.get(['/health', '/api/health'], (_req, res) => {
  res.status(200).json({
    success: true,
    status: 'healthy',
    timestamp: new Date().toISOString(),
    environment: config.env,
  });
});

// Root — API info page
app.get('/', (_req, res) => {
  res.status(200).json({
    success: true,
    name: 'SkyPulse Weather API',
    version: '1.0.0',
    status: 'running',
    environment: config.env,
    docs: {
      health:      'GET  /health',
      weather: {
        search:    'GET  /api/v1/weather/search?q=London',
        current:   'GET  /api/v1/weather/current?lat=51.5&lon=-0.1',
        forecast:  'GET  /api/v1/weather/forecast?lat=51.5&lon=-0.1',
        airQuality:'GET  /api/v1/weather/air-quality?lat=51.5&lon=-0.1',
        complete:  'GET  /api/v1/weather/complete?lat=51.5&lon=-0.1',
      },
      auth: {
        register:  'POST /api/v1/auth/register',
        login:     'POST /api/v1/auth/login',
        google:    'POST /api/v1/auth/google',
        profile:   'GET  /api/v1/auth/profile  (auth required)',
      },
      locations:   'GET  /api/v1/locations  (auth required)',
      preferences: 'GET  /api/v1/preferences  (auth required)',
    },
    frontend: config.cors.frontendUrl,
  });
});

// API Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/weather', weatherRoutes);
app.use('/api/v1/locations', locationRoutes);
app.use('/api/v1/preferences', preferencesRoutes);

// 404 handler
app.use(notFound);

// Global error handler
app.use(errorHandler);

export default app;
