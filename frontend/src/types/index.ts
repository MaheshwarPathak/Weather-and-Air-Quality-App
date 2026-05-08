export interface User {
  id: string;
  email: string;
  name: string;
  avatar_url?: string;
  is_verified: boolean;
  temperature_unit?: 'celsius' | 'fahrenheit';
  wind_speed_unit?: 'kmh' | 'mph' | 'ms';
  theme?: 'light' | 'dark' | 'system';
}

export interface AuthState {
  user: User | null;
  token: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface Preferences {
  temperature_unit: 'celsius' | 'fahrenheit';
  wind_speed_unit: 'kmh' | 'mph' | 'ms';
  theme: 'light' | 'dark' | 'system';
  default_city?: string;
  notifications_enabled: boolean;
  severe_weather_alerts: boolean;
  daily_forecast_alerts: boolean;
}

export interface GeoLocation {
  name: string;
  lat: number;
  lon: number;
  country: string;
  state?: string;
  local_names?: Record<string, string>;
}

export interface WeatherCondition {
  id: number;
  main: string;
  description: string;
  icon: string;
}

export interface CurrentWeather {
  coord: { lon: number; lat: number };
  weather: WeatherCondition[];
  main: {
    temp: number;
    feels_like: number;
    temp_min: number;
    temp_max: number;
    pressure: number;
    humidity: number;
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

export interface HourlyForecast {
  dt: number;
  temp: number;
  feels_like: number;
  humidity: number;
  wind_speed: number;
  weather: WeatherCondition[];
  pop: number; // probability of precipitation
  rain?: { '1h'?: number };
  snow?: { '1h'?: number };
}

export interface DailyForecast {
  dt: number;
  sunrise: number;
  sunset: number;
  temp: {
    day: number;
    min: number;
    max: number;
    night: number;
    eve: number;
    morn: number;
  };
  feels_like: { day: number; night: number; eve: number; morn: number };
  pressure: number;
  humidity: number;
  wind_speed: number;
  wind_deg: number;
  weather: WeatherCondition[];
  clouds: number;
  pop: number;
  uvi: number;
  rain?: number;
  snow?: number;
}

export interface ForecastItem {
  dt: number;
  main: {
    temp: number;
    feels_like: number;
    temp_min: number;
    temp_max: number;
    humidity: number;
    pressure: number;
  };
  weather: WeatherCondition[];
  wind: { speed: number; deg: number };
  pop: number;
  dt_txt: string;
}

export interface AirQualityData {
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
  description?: {
    label: string;
    color: string;
    description: string;
  };
}

export interface CompleteWeatherData {
  current: CurrentWeather | null;
  forecast: { list: ForecastItem[]; city: { name: string; country: string; timezone: number } } | null;
  airQuality: AirQualityData | null;
  suggestions: string[];
  isMockData?: boolean;
}

export interface SavedLocation {
  id: string;
  city_name: string;
  country: string;
  state?: string;
  lat: number;
  lon: number;
  display_name: string;
  is_default: boolean;
  sort_order: number;
  created_at: string;
}

export interface SearchHistory {
  id: string;
  query: string;
  city_name?: string;
  country?: string;
  lat?: number;
  lon?: number;
  searched_at: string;
}

export type WeatherTheme = 'sunny' | 'cloudy' | 'rainy' | 'snowy' | 'stormy' | 'foggy' | 'night' | 'default';

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}
