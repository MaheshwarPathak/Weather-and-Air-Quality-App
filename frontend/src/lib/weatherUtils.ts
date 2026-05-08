import { WeatherTheme, WeatherCondition } from '../types';

export const getWeatherTheme = (weatherId: number, isNight = false): WeatherTheme => {
  if (isNight) return 'night';
  if (weatherId >= 200 && weatherId < 300) return 'stormy';
  if (weatherId >= 300 && weatherId < 600) return 'rainy';
  if (weatherId >= 600 && weatherId < 700) return 'snowy';
  if (weatherId >= 700 && weatherId < 800) return 'foggy';
  if (weatherId === 800) return 'sunny';
  if (weatherId > 800) return 'cloudy';
  return 'default';
};

export const getThemeGradient = (theme: WeatherTheme): string => {
  const gradients: Record<WeatherTheme, string> = {
    sunny: 'from-amber-400 via-orange-300 to-yellow-200',
    cloudy: 'from-slate-500 via-slate-400 to-slate-300',
    rainy: 'from-slate-700 via-blue-800 to-slate-600',
    snowy: 'from-slate-300 via-blue-100 to-white',
    stormy: 'from-slate-900 via-slate-700 to-slate-800',
    foggy: 'from-slate-400 via-slate-300 to-slate-200',
    night: 'from-slate-900 via-indigo-950 to-slate-800',
    default: 'from-primary-600 via-primary-500 to-indigo-400',
  };
  return gradients[theme];
};

export const getThemeBg = (theme: WeatherTheme, isDark: boolean): string => {
  if (isDark) {
    const darkBgs: Record<WeatherTheme, string> = {
      sunny: 'bg-gradient-to-br from-amber-900/30 via-orange-900/20 to-slate-900',
      cloudy: 'bg-gradient-to-br from-slate-800 via-slate-700 to-slate-900',
      rainy: 'bg-gradient-to-br from-slate-900 via-blue-950 to-slate-800',
      snowy: 'bg-gradient-to-br from-slate-800 via-blue-900 to-slate-900',
      stormy: 'bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950',
      foggy: 'bg-gradient-to-br from-slate-800 via-slate-700 to-slate-800',
      night: 'bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900',
      default: 'bg-gradient-to-br from-slate-900 via-primary-950 to-slate-800',
    };
    return darkBgs[theme];
  }

  const lightBgs: Record<WeatherTheme, string> = {
    sunny: 'bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50',
    cloudy: 'bg-gradient-to-br from-slate-100 via-slate-50 to-gray-100',
    rainy: 'bg-gradient-to-br from-slate-200 via-blue-100 to-slate-100',
    snowy: 'bg-gradient-to-br from-blue-50 via-white to-slate-50',
    stormy: 'bg-gradient-to-br from-slate-300 via-slate-200 to-slate-100',
    foggy: 'bg-gradient-to-br from-slate-200 via-gray-100 to-slate-100',
    night: 'bg-gradient-to-br from-indigo-100 via-slate-100 to-blue-50',
    default: 'bg-gradient-to-br from-primary-50 via-indigo-50 to-slate-50',
  };
  return lightBgs[theme];
};

export const formatTemp = (temp: number, unit: 'metric' | 'imperial'): string => {
  const rounded = Math.round(temp);
  return `${rounded}°${unit === 'metric' ? 'C' : 'F'}`;
};

export const formatWindSpeed = (speed: number, unit: 'metric' | 'imperial'): string => {
  if (unit === 'imperial') return `${Math.round(speed)} mph`;
  return `${Math.round(speed * 3.6)} km/h`;
};

export const formatVisibility = (visibility: number): string => {
  if (visibility >= 1000) return `${(visibility / 1000).toFixed(1)} km`;
  return `${visibility} m`;
};

export const getWindDirection = (deg: number): string => {
  const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  return directions[Math.round(deg / 22.5) % 16];
};

export const getWeatherIcon = (condition: WeatherCondition, isNight = false): string => {
  const id = condition.id;
  const icon = condition.icon;
  const night = icon?.includes('n') || isNight;

  if (id >= 200 && id < 300) return '⛈️';
  if (id >= 300 && id < 400) return '🌦️';
  if (id >= 500 && id < 600) {
    if (id === 511) return '🌨️';
    if (id >= 502) return '🌧️';
    return '🌦️';
  }
  if (id >= 600 && id < 700) return '❄️';
  if (id === 701) return '🌫️';
  if (id === 741) return '🌫️';
  if (id >= 700 && id < 800) return '🌫️';
  if (id === 800) return night ? '🌙' : '☀️';
  if (id === 801) return night ? '🌤️' : '🌤️';
  if (id === 802) return '⛅';
  if (id >= 803) return '☁️';
  return '🌡️';
};

export const getAQILabel = (aqi: number): { label: string; color: string; bgColor: string } => {
  const levels = [
    { label: 'Good', color: 'text-green-500', bgColor: 'bg-green-500/20' },
    { label: 'Fair', color: 'text-yellow-500', bgColor: 'bg-yellow-500/20' },
    { label: 'Moderate', color: 'text-orange-500', bgColor: 'bg-orange-500/20' },
    { label: 'Poor', color: 'text-red-500', bgColor: 'bg-red-500/20' },
    { label: 'Very Poor', color: 'text-purple-500', bgColor: 'bg-purple-500/20' },
  ];
  return levels[Math.min(aqi - 1, 4)] || levels[0];
};

export const formatTime = (timestamp: number, timezone?: number): string => {
  const date = new Date((timestamp + (timezone || 0)) * 1000);
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'UTC',
  });
};

export const formatDate = (timestamp: number): string => {
  return new Date(timestamp * 1000).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
};

export const isNightTime = (dt: number, sunrise: number, sunset: number): boolean => {
  return dt < sunrise || dt > sunset;
};

export const getUVIndexLabel = (uvi: number): { label: string; color: string } => {
  if (uvi <= 2) return { label: 'Low', color: 'text-green-500' };
  if (uvi <= 5) return { label: 'Moderate', color: 'text-yellow-500' };
  if (uvi <= 7) return { label: 'High', color: 'text-orange-500' };
  if (uvi <= 10) return { label: 'Very High', color: 'text-red-500' };
  return { label: 'Extreme', color: 'text-purple-500' };
};

export const groupForecastByDay = (forecastList: Array<{ dt: number; main: { temp_min: number; temp_max: number; temp: number; humidity: number }; weather: WeatherCondition[]; pop: number; wind: { speed: number } }>) => {
  const days: Record<string, typeof forecastList> = {};

  forecastList.forEach((item) => {
    const date = new Date(item.dt * 1000).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    if (!days[date]) days[date] = [];
    days[date].push(item);
  });

  return Object.entries(days).map(([date, items]) => ({
    date,
    dt: items[0].dt,
    temp_min: Math.min(...items.map((i) => i.main.temp_min)),
    temp_max: Math.max(...items.map((i) => i.main.temp_max)),
    weather: items[Math.floor(items.length / 2)].weather,
    pop: Math.max(...items.map((i) => i.pop)),
    humidity: Math.round(items.reduce((sum, i) => sum + i.main.humidity, 0) / items.length),
    wind_speed: Math.round(items.reduce((sum, i) => sum + i.wind.speed, 0) / items.length),
  }));
};
