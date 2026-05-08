import { Request, Response } from 'express';
import { catchAsync } from '../utils/catchAsync';
import { weatherService } from '../services/weatherService';
import { locationService } from '../services/locationService';
import { AppError } from '../utils/AppError';
import { AuthenticatedRequest } from '../types';

export const searchCities = catchAsync(async (req: Request, res: Response) => {
  const { q, limit } = req.query;

  if (!q || typeof q !== 'string' || q.trim().length < 2) {
    throw new AppError('Search query must be at least 2 characters.', 400);
  }

  const results = await weatherService.geocodeCity(q.trim(), Number(limit) || 5);

  res.status(200).json({
    success: true,
    data: results,
  });
});

export const reverseGeocode = catchAsync(async (req: Request, res: Response) => {
  const { lat, lon } = req.query;

  if (!lat || !lon) {
    throw new AppError('Latitude and longitude are required.', 400);
  }

  const results = await weatherService.reverseGeocode(Number(lat), Number(lon));

  res.status(200).json({
    success: true,
    data: results,
  });
});

export const getCurrentWeather = catchAsync(async (req: Request, res: Response) => {
  const { lat, lon, units } = req.query;

  if (!lat || !lon) {
    throw new AppError('Latitude and longitude are required.', 400);
  }

  const weather = await weatherService.getCurrentWeather(
    Number(lat),
    Number(lon),
    (units as string) || 'metric'
  );

  res.status(200).json({
    success: true,
    data: weather,
  });
});

export const getForecast = catchAsync(async (req: Request, res: Response) => {
  const { lat, lon, units } = req.query;

  if (!lat || !lon) {
    throw new AppError('Latitude and longitude are required.', 400);
  }

  const forecast = await weatherService.getForecast(
    Number(lat),
    Number(lon),
    (units as string) || 'metric'
  );

  res.status(200).json({
    success: true,
    data: forecast,
  });
});

export const getAirQuality = catchAsync(async (req: Request, res: Response) => {
  const { lat, lon } = req.query;

  if (!lat || !lon) {
    throw new AppError('Latitude and longitude are required.', 400);
  }

  const airQuality = await weatherService.getAirQuality(Number(lat), Number(lon));
  const aqiData = airQuality.list[0];
  const aqiDescription = weatherService.getAQIDescription(aqiData?.main?.aqi || 1);

  res.status(200).json({
    success: true,
    data: {
      ...airQuality,
      description: aqiDescription,
    },
  });
});

export const getCompleteWeather = catchAsync(async (req: AuthenticatedRequest, res: Response) => {
  const { lat, lon, units, city, country, state } = req.query;

  if (!lat || !lon) {
    throw new AppError('Latitude and longitude are required.', 400);
  }

  const weatherData = await weatherService.getCompleteWeatherData(
    Number(lat),
    Number(lon),
    (units as string) || 'metric'
  );

  // Add suggestions if current weather available
  let suggestions: string[] = [];
  if (weatherData.current) {
    suggestions = weatherService.getWeatherSuggestions(weatherData.current);
  }

  // Save to search history (non-blocking)
  if (city) {
    locationService.addSearchHistory(
      req.user?.userId || null,
      req.headers['x-session-id'] as string || null,
      {
        query: `${city}${state ? `, ${state}` : ''}${country ? `, ${country}` : ''}`,
        city_name: city as string,
        country: country as string,
        state: state as string,
        lat: Number(lat),
        lon: Number(lon),
      }
    ).catch(() => {}); // Non-fatal
  }

  res.status(200).json({
    success: true,
    data: {
      ...weatherData,
      suggestions,
    },
  });
});
