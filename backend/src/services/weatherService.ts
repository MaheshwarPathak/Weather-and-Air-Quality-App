import axios from 'axios';
import { config } from '../config';
import { cacheGet, cacheSet } from '../config/redis';
import { AppError } from '../utils/AppError';
import { logger } from '../utils/logger';
import { CurrentWeather, AirQuality, GeoLocation } from '../types';
import {
  mockGeoResults,
  mockCurrentWeather,
  mockForecast,
  mockAirQuality,
} from './mockWeatherData';

const CACHE_TTL = {
  current: 600,
  forecast: 1800,
  airQuality: 1800,
  geo: 86400,
};

class WeatherService {
  private apiKey: string;
  private baseUrl: string;
  private geoUrl: string;
  private airUrl: string;
  private oneCallUrl: string;
  private useMock = false;

  constructor() {
    this.apiKey = config.weather.apiKey;
    this.baseUrl = config.weather.baseUrl;
    this.geoUrl = config.weather.geoUrl;
    this.airUrl = config.weather.airUrl;
    this.oneCallUrl = config.weather.oneCallUrl;

    if (!this.apiKey || this.apiKey === 'your_openweathermap_api_key') {
      logger.warn('⚠️  OPENWEATHER_API_KEY not set — using mock data.');
      this.useMock = true;
    }
  }

  /** Called once when a 401 is received — switches to mock for the session */
  private activateMock(reason: string): void {
    if (!this.useMock) {
      this.useMock = true;
      logger.warn(`⚠️  Switching to mock weather data: ${reason}`);
      logger.warn('   New OpenWeatherMap keys take up to 2 hours to activate.');
      logger.warn('   The app will use realistic demo data until the key is active.');
    }
  }

  private checkApiKey(): void {
    if (!this.apiKey || this.apiKey === 'your_openweathermap_api_key') {
      this.useMock = true;
    }
  }

  private async fetchWithCache<T>(
    cacheKey: string,
    fetchFn: () => Promise<T>,
    ttl: number
  ): Promise<T> {
    const cached = await cacheGet(cacheKey);
    if (cached) return JSON.parse(cached) as T;
    const data = await fetchFn();
    await cacheSet(cacheKey, JSON.stringify(data), ttl);
    return data;
  }

  async geocodeCity(query: string, limit = 5): Promise<GeoLocation[]> {
    this.checkApiKey();

    if (this.useMock) {
      const q = query.toLowerCase();
      const results = mockGeoResults.filter((r) =>
        r.name.toLowerCase().includes(q) ||
        r.country.toLowerCase().includes(q) ||
        (r.state?.toLowerCase().includes(q) ?? false)
      );
      return results.length > 0 ? results.slice(0, limit) : mockGeoResults.slice(0, limit);
    }

    const cacheKey = `geo:city:${query.toLowerCase().replace(/\s+/g, '_')}`;
    return this.fetchWithCache(cacheKey, async () => {
      try {
        const response = await axios.get(`${this.geoUrl}/direct`, {
          params: { q: query, limit, appid: this.apiKey },
        });
        return response.data as GeoLocation[];
      } catch (error) {
        const axiosErr = error as { response?: { status?: number } };
        if (axiosErr.response?.status === 401) {
          this.activateMock('API key returned 401 (may not be activated yet)');
          return this.geocodeCity(query, limit);
        }
        logger.error('Geocoding error:', error);
        throw new AppError('Failed to geocode city. Please check the city name.', 400);
      }
    }, CACHE_TTL.geo);
  }

  async reverseGeocode(lat: number, lon: number): Promise<GeoLocation[]> {
    this.checkApiKey();

    if (this.useMock) {
      return [{ name: 'London', lat, lon, country: 'GB', state: 'England' }];
    }

    const cacheKey = `geo:reverse:${lat.toFixed(4)}_${lon.toFixed(4)}`;
    return this.fetchWithCache(cacheKey, async () => {
      try {
        const response = await axios.get(`${this.geoUrl}/reverse`, {
          params: { lat, lon, limit: 1, appid: this.apiKey },
        });
        return response.data as GeoLocation[];
      } catch (error) {
        const axiosErr = error as { response?: { status?: number } };
        if (axiosErr.response?.status === 401) {
          this.activateMock('API key returned 401');
          return this.reverseGeocode(lat, lon);
        }
        logger.error('Reverse geocoding error:', error);
        throw new AppError('Failed to reverse geocode coordinates.', 400);
      }
    }, CACHE_TTL.geo);
  }

  async getCurrentWeather(lat: number, lon: number, units = 'metric'): Promise<CurrentWeather> {
    this.checkApiKey();

    if (this.useMock) {
      return mockCurrentWeather(lat, lon) as CurrentWeather;
    }

    const cacheKey = `weather:current:${lat.toFixed(4)}_${lon.toFixed(4)}:${units}`;
    return this.fetchWithCache(cacheKey, async () => {
      try {
        const response = await axios.get(`${this.baseUrl}/weather`, {
          params: { lat, lon, units, appid: this.apiKey },
        });
        return response.data as CurrentWeather;
      } catch (error) {
        const axiosErr = error as { response?: { status?: number } };
        if (axiosErr.response?.status === 401) {
          this.activateMock('API key returned 401');
          return mockCurrentWeather(lat, lon) as CurrentWeather;
        }
        logger.error('Current weather error:', error);
        throw new AppError('Failed to fetch current weather data.', 503);
      }
    }, CACHE_TTL.current);
  }

  async getForecast(lat: number, lon: number, units = 'metric') {
    this.checkApiKey();

    if (this.useMock) {
      return mockForecast(lat, lon);
    }

    const cacheKey = `weather:forecast:${lat.toFixed(4)}_${lon.toFixed(4)}:${units}`;
    return this.fetchWithCache(cacheKey, async () => {
      try {
        const response = await axios.get(`${this.baseUrl}/forecast`, {
          params: { lat, lon, units, cnt: 40, appid: this.apiKey },
        });
        return response.data;
      } catch (error) {
        const axiosErr = error as { response?: { status?: number } };
        if (axiosErr.response?.status === 401) {
          this.activateMock('API key returned 401');
          return mockForecast(lat, lon);
        }
        logger.error('Forecast error:', error);
        throw new AppError('Failed to fetch forecast data.', 503);
      }
    }, CACHE_TTL.forecast);
  }

  async getAirQuality(lat: number, lon: number): Promise<AirQuality> {
    this.checkApiKey();

    if (this.useMock) {
      return mockAirQuality() as AirQuality;
    }

    const cacheKey = `weather:air:${lat.toFixed(4)}_${lon.toFixed(4)}`;
    return this.fetchWithCache(cacheKey, async () => {
      try {
        const response = await axios.get(`${this.airUrl}/air_pollution`, {
          params: { lat, lon, appid: this.apiKey },
        });
        return response.data as AirQuality;
      } catch (error) {
        const axiosErr = error as { response?: { status?: number } };
        if (axiosErr.response?.status === 401) {
          this.activateMock('API key returned 401');
          return mockAirQuality() as AirQuality;
        }
        logger.error('Air quality error:', error);
        throw new AppError('Failed to fetch air quality data.', 503);
      }
    }, CACHE_TTL.airQuality);
  }

  async getCompleteWeatherData(lat: number, lon: number, units = 'metric') {
    const [current, forecast, airQuality] = await Promise.allSettled([
      this.getCurrentWeather(lat, lon, units),
      this.getForecast(lat, lon, units),
      this.getAirQuality(lat, lon),
    ]);

    return {
      current: current.status === 'fulfilled' ? current.value : null,
      forecast: forecast.status === 'fulfilled' ? forecast.value : null,
      airQuality: airQuality.status === 'fulfilled' ? airQuality.value : null,
      isMockData: this.useMock,
    };
  }

  getAQIDescription(aqi: number): { label: string; color: string; description: string } {
    const levels = [
      { label: 'Good', color: '#00e400', description: 'Air quality is satisfactory.' },
      { label: 'Fair', color: '#ffff00', description: 'Acceptable air quality.' },
      { label: 'Moderate', color: '#ff7e00', description: 'Sensitive groups may be affected.' },
      { label: 'Poor', color: '#ff0000', description: 'Everyone may experience health effects.' },
      { label: 'Very Poor', color: '#8f3f97', description: 'Health warnings of emergency conditions.' },
    ];
    return levels[Math.min(aqi - 1, 4)] || levels[0];
  }

  getWeatherSuggestions(weatherData: CurrentWeather): string[] {
    const suggestions: string[] = [];
    const temp = weatherData.main.temp;
    const weatherId = weatherData.weather[0]?.id || 800;
    const windSpeed = weatherData.wind.speed;
    const humidity = weatherData.main.humidity;

    if (temp < 0) suggestions.push('🧥 Heavy winter coat, gloves, and hat recommended');
    else if (temp < 10) suggestions.push('🧣 Warm jacket and layers recommended');
    else if (temp < 20) suggestions.push('👕 Light jacket or sweater recommended');
    else if (temp < 30) suggestions.push('👗 Light, comfortable clothing is perfect');
    else suggestions.push('🌞 Light, breathable clothing and sunscreen recommended');

    if (weatherId >= 200 && weatherId < 300) suggestions.push('⛈️ Thunderstorm warning — stay indoors if possible');
    else if (weatherId >= 300 && weatherId < 600) suggestions.push('☂️ Bring an umbrella — rain expected');
    else if (weatherId >= 600 && weatherId < 700) suggestions.push('❄️ Snow expected — wear waterproof boots');
    else if (weatherId >= 700 && weatherId < 800) suggestions.push('🌫️ Low visibility — drive carefully');
    else if (weatherId === 800) suggestions.push('☀️ Great day to be outside!');

    if (windSpeed > 10) suggestions.push('💨 Strong winds — secure loose items');
    if (humidity > 80) suggestions.push('💧 High humidity — stay hydrated');

    return suggestions;
  }
}

export const weatherService = new WeatherService();
