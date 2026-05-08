import React from 'react';
import { motion } from 'framer-motion';
import { Wind, Droplets, Eye, Gauge, Sunrise, Sunset, Thermometer, Cloud } from 'lucide-react';
import { CurrentWeather, WeatherTheme, GeoLocation } from '../../types';
import {
  formatTemp, formatWindSpeed, formatVisibility,
  getWindDirection, getWeatherIcon, formatTime, getThemeGradient,
} from '../../lib/weatherUtils';
import { SaveLocationButton } from './SaveLocationButton';

interface Props {
  weather: CurrentWeather;
  unit: 'metric' | 'imperial';
  weatherTheme: WeatherTheme;
  locationName: string;
  location?: GeoLocation;
}

const gradientMap: Record<WeatherTheme, { from: string; to: string; text: string }> = {
  sunny:   { from: '#f59e0b', to: '#f97316', text: '#fff' },
  cloudy:  { from: '#64748b', to: '#475569', text: '#fff' },
  rainy:   { from: '#3b82f6', to: '#1d4ed8', text: '#fff' },
  snowy:   { from: '#93c5fd', to: '#60a5fa', text: '#1e3a5f' },
  stormy:  { from: '#1e1b4b', to: '#312e81', text: '#c7d2fe' },
  foggy:   { from: '#9ca3af', to: '#6b7280', text: '#fff' },
  night:   { from: '#0f172a', to: '#1e1b4b', text: '#e0e7ff' },
  default: { from: '#6366f1', to: '#4f46e5', text: '#fff' },
};

interface StatProps { icon: React.ReactNode; label: string; value: string; textColor: string }
const Stat: React.FC<StatProps> = ({ icon, label, value, textColor }) => (
  <div
    className="flex flex-col gap-1.5 p-3.5 rounded-xl"
    style={{ background: 'rgba(0,0,0,.15)', backdropFilter: 'blur(8px)' }}
  >
    <div className="flex items-center gap-1.5" style={{ color: `${textColor}99` }}>
      {icon}
      <span className="text-xs font-medium">{label}</span>
    </div>
    <span className="text-sm font-semibold" style={{ color: textColor }}>{value}</span>
  </div>
);

export const CurrentWeatherCard: React.FC<Props> = ({
  weather, unit, weatherTheme, locationName, location,
}) => {
  const cond    = weather.weather[0];
  const isNight = cond?.icon?.includes('n');
  const colors  = gradientMap[weatherTheme] ?? gradientMap.default;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="relative overflow-hidden rounded-2xl shadow-card-lg"
      style={{
        background: `linear-gradient(135deg, ${colors.from} 0%, ${colors.to} 100%)`,
        color: colors.text,
      }}
    >
      {/* Decorative circles */}
      <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full opacity-10"
        style={{ background: 'radial-gradient(circle, white, transparent)' }} />
      <div className="absolute -bottom-16 -left-16 w-48 h-48 rounded-full opacity-10"
        style={{ background: 'radial-gradient(circle, white, transparent)' }} />

      <div className="relative z-10 p-6">
        {/* Header row */}
        <div className="flex items-start justify-between mb-5">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xl font-bold leading-tight">{locationName}</span>
            </div>
            <p className="text-sm opacity-70">
              {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {location && <SaveLocationButton location={location} />}
          </div>
        </div>

        {/* Temp + icon */}
        <div className="flex items-end justify-between mb-5">
          <div>
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.1, duration: 0.4 }}
              className="font-extralight leading-none"
              style={{ fontSize: 'clamp(72px, 12vw, 96px)' }}
            >
              {Math.round(weather.main.temp)}°
            </motion.div>
            <div className="mt-2 flex items-center gap-3">
              <span className="text-base font-medium opacity-90 capitalize">{cond?.description}</span>
              <span className="text-sm opacity-60">
                ↑{Math.round(weather.main.temp_max)}° ↓{Math.round(weather.main.temp_min)}°
              </span>
            </div>
            <p className="text-sm opacity-60 mt-1">
              Feels like {formatTemp(weather.main.feels_like, unit)}
            </p>
          </div>

          <motion.div
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            style={{ fontSize: 80, lineHeight: 1, filter: 'drop-shadow(0 4px 12px rgba(0,0,0,.2))' }}
          >
            {getWeatherIcon(cond, isNight)}
          </motion.div>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-3 gap-2 mb-2">
          <Stat icon={<Droplets size={13} />} label="Humidity"   value={`${weather.main.humidity}%`}                                          textColor={colors.text} />
          <Stat icon={<Wind size={13} />}     label="Wind"       value={`${formatWindSpeed(weather.wind.speed, unit)} ${getWindDirection(weather.wind.deg)}`} textColor={colors.text} />
          <Stat icon={<Eye size={13} />}      label="Visibility" value={formatVisibility(weather.visibility)}                                  textColor={colors.text} />
          <Stat icon={<Gauge size={13} />}    label="Pressure"   value={`${weather.main.pressure} hPa`}                                        textColor={colors.text} />
          <Stat icon={<Sunrise size={13} />}  label="Sunrise"    value={formatTime(weather.sys.sunrise, weather.timezone)}                     textColor={colors.text} />
          <Stat icon={<Sunset size={13} />}   label="Sunset"     value={formatTime(weather.sys.sunset, weather.timezone)}                      textColor={colors.text} />
        </div>

        {/* Cloud cover strip */}
        <div className="flex items-center gap-2 mt-3 opacity-60">
          <Cloud size={12} />
          <span className="text-xs">Cloud cover {weather.clouds.all}%</span>
          <div className="flex-1 h-1 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,.2)' }}>
            <div className="h-full rounded-full" style={{ width: `${weather.clouds.all}%`, background: 'rgba(255,255,255,.6)' }} />
          </div>
        </div>
      </div>
    </motion.div>
  );
};
