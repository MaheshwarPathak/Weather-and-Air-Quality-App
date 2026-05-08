import { Response } from 'express';
import { catchAsync } from '../utils/catchAsync';
import { preferencesService } from '../services/preferencesService';
import { AuthenticatedRequest } from '../types';

export const getPreferences = catchAsync(async (req: AuthenticatedRequest, res: Response) => {
  const preferences = await preferencesService.getPreferences(req.user!.userId);

  res.status(200).json({
    success: true,
    data: preferences,
  });
});

export const updatePreferences = catchAsync(async (req: AuthenticatedRequest, res: Response) => {
  const preferences = await preferencesService.updatePreferences(req.user!.userId, req.body);

  res.status(200).json({
    success: true,
    message: 'Preferences updated successfully.',
    data: preferences,
  });
});
