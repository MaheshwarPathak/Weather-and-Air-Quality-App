import { Router } from 'express';
import { query as validateQuery } from 'express-validator';
import { validate } from '../middleware/validate';
import { optionalAuth } from '../middleware/auth';
import { weatherRateLimiter } from '../middleware/rateLimiter';
import * as weatherController from '../controllers/weatherController';

const router = Router();

const coordValidation = [
  validateQuery('lat').isFloat({ min: -90, max: 90 }).withMessage('Valid latitude required'),
  validateQuery('lon').isFloat({ min: -180, max: 180 }).withMessage('Valid longitude required'),
];

router.get('/search', weatherRateLimiter, weatherController.searchCities);
router.get('/reverse-geocode', weatherRateLimiter, coordValidation, validate, weatherController.reverseGeocode);
router.get('/current', weatherRateLimiter, coordValidation, validate, weatherController.getCurrentWeather);
router.get('/forecast', weatherRateLimiter, coordValidation, validate, weatherController.getForecast);
router.get('/air-quality', weatherRateLimiter, coordValidation, validate, weatherController.getAirQuality);
router.get('/complete', weatherRateLimiter, optionalAuth, coordValidation, validate, weatherController.getCompleteWeather);

export default router;
