import app from './app';
import { config } from './config';
import { connectDB } from './config/database';
import { getRedisClient } from './config/redis';
import { logger } from './utils/logger';

const startServer = async (): Promise<void> => {
  // Start HTTP server first — always, regardless of DB/Redis
  const server = app.listen(config.port, () => {
    logger.info(`🚀 Server running on port ${config.port} in ${config.env} mode`);
    logger.info(`📡 API available at http://localhost:${config.port}/api/v1`);
    logger.info(`🏥 Health check: http://localhost:${config.port}/health`);
  });

  // Try to connect to PostgreSQL (non-fatal in dev)
  try {
    await connectDB();
    logger.info('✅ PostgreSQL connected');
  } catch (error) {
    logger.warn('⚠️  PostgreSQL not available — DB-dependent routes will return errors.');
    logger.warn('   Set DATABASE_URL in backend/.env and ensure PostgreSQL is running.');
    if (config.env === 'production') {
      logger.error('PostgreSQL is required in production. Exiting.');
      process.exit(1);
    }
  }

  // Try to connect to Redis (always non-fatal)
  try {
    const redis = getRedisClient();
    if (redis) {
      await redis.connect();
      logger.info('✅ Redis connected');
    }
  } catch {
    logger.warn('⚠️  Redis not available — running without cache (non-fatal).');
  }

  // Graceful shutdown
  const shutdown = (signal: string) => {
    logger.info(`${signal} received. Shutting down gracefully...`);
    server.close(() => {
      logger.info('HTTP server closed');
      process.exit(0);
    });
    // Force exit after 10s
    setTimeout(() => process.exit(0), 10000);
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));

  process.on('unhandledRejection', (reason) => {
    logger.error('Unhandled Rejection:', reason);
  });

  process.on('uncaughtException', (error) => {
    logger.error('Uncaught Exception:', error);
    if (config.env === 'production') process.exit(1);
  });
};

startServer();
