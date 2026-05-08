import { Response } from 'express';
import { catchAsync } from '../utils/catchAsync';
import { locationService } from '../services/locationService';
import { AuthenticatedRequest } from '../types';

export const getSavedLocations = catchAsync(async (req: AuthenticatedRequest, res: Response) => {
  const locations = await locationService.getSavedLocations(req.user!.userId);

  res.status(200).json({
    success: true,
    data: locations,
  });
});

export const saveLocation = catchAsync(async (req: AuthenticatedRequest, res: Response) => {
  const { city_name, country, state, lat, lon, display_name } = req.body;

  const location = await locationService.saveLocation(req.user!.userId, {
    city_name,
    country,
    state,
    lat,
    lon,
    display_name,
  });

  res.status(201).json({
    success: true,
    message: 'Location saved successfully.',
    data: location,
  });
});

export const deleteLocation = catchAsync(async (req: AuthenticatedRequest, res: Response) => {
  await locationService.deleteLocation(req.user!.userId, req.params.id);

  res.status(200).json({
    success: true,
    message: 'Location removed successfully.',
  });
});

export const setDefaultLocation = catchAsync(async (req: AuthenticatedRequest, res: Response) => {
  await locationService.setDefaultLocation(req.user!.userId, req.params.id);

  res.status(200).json({
    success: true,
    message: 'Default location updated.',
  });
});

export const reorderLocations = catchAsync(async (req: AuthenticatedRequest, res: Response) => {
  const { locationIds } = req.body;
  await locationService.reorderLocations(req.user!.userId, locationIds);

  res.status(200).json({
    success: true,
    message: 'Locations reordered.',
  });
});

export const getSearchHistory = catchAsync(async (req: AuthenticatedRequest, res: Response) => {
  const { limit } = req.query;
  const history = await locationService.getSearchHistory(req.user!.userId, Number(limit) || 10);

  res.status(200).json({
    success: true,
    data: history,
  });
});

export const clearSearchHistory = catchAsync(async (req: AuthenticatedRequest, res: Response) => {
  await locationService.clearSearchHistory(req.user!.userId);

  res.status(200).json({
    success: true,
    message: 'Search history cleared.',
  });
});
