import { Router } from 'express';
import { body } from 'express-validator';
import { validate } from '../middleware/validate';
import { authenticate } from '../middleware/auth';
import * as locationController from '../controllers/locationController';

const router = Router();

router.use(authenticate);

router.get('/', locationController.getSavedLocations);

router.post(
  '/',
  [
    body('city_name').trim().notEmpty().withMessage('City name is required'),
    body('country').trim().notEmpty().withMessage('Country is required'),
    body('lat').isFloat({ min: -90, max: 90 }).withMessage('Valid latitude required'),
    body('lon').isFloat({ min: -180, max: 180 }).withMessage('Valid longitude required'),
    body('display_name').trim().notEmpty().withMessage('Display name is required'),
  ],
  validate,
  locationController.saveLocation
);

router.delete('/:id', locationController.deleteLocation);
router.patch('/:id/default', locationController.setDefaultLocation);
router.post('/reorder', locationController.reorderLocations);

router.get('/history', locationController.getSearchHistory);
router.delete('/history', locationController.clearSearchHistory);

export default router;
