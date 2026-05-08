import { Request } from 'express';

export interface AuthenticatedRequest extends Request {
  user?: {
    userId: string;
    email: string;
  };
}

export interface User {
  id: string;
  email: string;
  password_hash?: string;
  name: string;
  avatar_url?: string;
  google_id?: string;
  is_verified: boolean;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface Preferences {
  id: string;
  user_id: string;
  temperature_unit: 'celsius' | 'fahrenheit';
  wind_speed_unit: 'kmh' | 'mph' | 'ms';
  theme: 'light' | 'dark' | 'system';
  default_city?: string;
  default_lat?: number;
  default_lon?: number;
  notifications_enabled: boolean;
  severe_weather_alerts: boolean;
  daily_forecast_alerts: boolean;
}

export interface SavedLocation {
  id: string;
  user_id: string;
  city_name: string;
  country: string;
  state?: string;
  lat: number;
  lon: number;
  display_name: string;
  is_default: boolean;
  sort_order: number;
  created_at: Date;
}

export interface SearchHistory {
  id: string;
  user_id?: string;
  session_id?: string;
  query: string;
  city_name?: string;
  country?: string;
  state?: string;
  lat?: number;
  lon?: number;
  searched_at: Date;
}

export interface WeatherCoords {
  lat: number;
  lon: number;
}

export interface GeoLocation {
  name: string;
  local_names?: Record<string, string>;
  lat: number;
  lon: number;
  country: string;
  state?: string;
}

export interface CurrentWeather {
  coord: { lon: number; lat: number };
  weather: Array<{ id: number; main: string; description: string; icon: string }>;
  main: {
    temp: number;
    feels_like: number;
    temp_min: number;
    temp_max: number;
    pressure: number;
    humidity: number;
    sea_level?: number;
    grnd_level?: number;
  };
  visibility: number;
  wind: { speed: number; deg: number; gust?: number };
  clouds: { all: number };
  rain?: { '1h'?: number; '3h'?: number };
  snow?: { '1h'?: number; '3h'?: number };
  dt: number;
  sys: { country: string; sunrise: number; sunset: number };
  timezone: number;
  name: string;
}

export interface AirQuality {
  list: Array<{
    main: { aqi: number };
    components: {
      co: number;
      no: number;
      no2: number;
      o3: number;
      so2: number;
      pm2_5: number;
      pm10: number;
      nh3: number;
    };
    dt: number;
  }>;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
