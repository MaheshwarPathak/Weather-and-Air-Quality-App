import { Router } from 'express';
import { body } from 'express-validator';
import { validate } from '../middleware/validate';
import { authenticate } from '../middleware/auth';
import * as preferencesController from '../controllers/preferencesController';

const router = Router();

router.use(authenticate);

router.get('/', preferencesController.getPreferences);

router.patch(
  '/',
  [
    body('temperature_unit').optional().isIn(['celsius', 'fahrenheit']),
    body('wind_speed_unit').optional().isIn(['kmh', 'mph', 'ms']),
    body('theme').optional().isIn(['light', 'dark', 'system']),
    body('notifications_enabled').optional().isBoolean(),
    body('severe_weather_alerts').optional().isBoolean(),
    body('daily_forecast_alerts').optional().isBoolean(),
  ],
  validate,
  preferencesController.updatePreferences
);

export default router;
