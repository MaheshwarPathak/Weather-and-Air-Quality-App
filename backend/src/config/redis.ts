import Redis from 'ioredis';
import { config } from './index';
import { logger } from '../utils/logger';

let redisClient: Redis | null = null;

export const getRedisClient = (): Redis | null => {
  if (!redisClient) {
    try {
      redisClient = new Redis({
        host: config.redis.host,
        port: config.redis.port,
        password: config.redis.password,
        retryStrategy: (times) => {
          if (times > 3) {
            logger.warn('Redis connection failed after 3 retries, running without cache');
            return null;
          }
          return Math.min(times * 200, 2000);
        },
        lazyConnect: true,
      });

      redisClient.on('connect', () => logger.info('Redis connected'));
      redisClient.on('error', (err) => {
        logger.warn('Redis error (non-fatal):', err.message);
        redisClient = null;
      });
    } catch (error) {
      logger.warn('Redis initialization failed (non-fatal):', error);
      return null;
    }
  }
  return redisClient;
};

export const cacheGet = async (key: string): Promise<string | null> => {
  const client = getRedisClient();
  if (!client) return null;
  try {
    return await client.get(key);
  } catch {
    return null;
  }
};

export const cacheSet = async (key: string, value: string, ttlSeconds = 600): Promise<void> => {
  const client = getRedisClient();
  if (!client) return;
  try {
    await client.setex(key, ttlSeconds, value);
  } catch {
    // Non-fatal
  }
};

export const cacheDel = async (key: string): Promise<void> => {
  const client = getRedisClient();
  if (!client) return;
  try {
    await client.del(key);
  } catch {
    // Non-fatal
  }
};
