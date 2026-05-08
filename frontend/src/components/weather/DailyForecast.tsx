import React from 'react';
import { motion } from 'framer-motion';
import { Droplets } from 'lucide-react';
import { ForecastItem } from '../../types';
import { formatTemp, getWeatherIcon, groupForecastByDay } from '../../lib/weatherUtils';

interface Props {
  forecastList: ForecastItem[];
  unit: 'metric' | 'imperial';
}

export const DailyForecast: React.FC<Props> = ({ forecastList, unit }) => {
  const days = groupForecastByDay(forecastList).slice(0, 7);

  // Global min/max for the temp bar
  const allMax = Math.max(...days.map(d => d.temp_max));
  const allMin = Math.min(...days.map(d => d.temp_min));
  const range  = allMax - allMin || 1;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: 0.16 }}
      className="card p-5"
    >
      <p className="label mb-4">7-Day Forecast</p>

      <div className="space-y-1">
        {days.map((day, i) => {
          const barLeft  = ((day.temp_min - allMin) / range) * 100;
          const barWidth = ((day.temp_max - day.temp_min) / range) * 100;

          return (
            <motion.div
              key={day.dt}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.04 }}
              className="grid items-center gap-3 px-2 py-2.5 rounded-xl transition-colors"
              style={{
                gridTemplateColumns: '80px 28px 1fr 80px',
              }}
              onMouseEnter={e => (e.currentTarget.style.background = 'rgb(var(--surface-2))')}
              onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
            >
              {/* Day name */}
              <div>
                <p className="text-sm font-semibold" style={{ color: 'rgb(var(--text))' }}>
                  {i === 0 ? 'Today' : day.date.split(',')[0]}
                </p>
                {day.pop > 0.1 && (
                  <div className="flex items-center gap-0.5 mt-0.5">
                    <Droplets size={9} className="text-blue-400" />
                    <span className="text-xs text-blue-400">{Math.round(day.pop * 100)}%</span>
                  </div>
                )}
              </div>

              {/* Icon */}
              <span style={{ fontSize: 20 }}>{getWeatherIcon(day.weather[0])}</span>

              {/* Temp range bar */}
              <div className="relative h-1.5 rounded-full" style={{ background: 'rgb(var(--border))' }}>
                <div
                  className="absolute h-full rounded-full"
                  style={{
                    left: `${barLeft}%`,
                    width: `${Math.max(barWidth, 8)}%`,
                    background: 'linear-gradient(90deg, #60a5fa, #f59e0b)',
                  }}
                />
              </div>

              {/* Temps */}
              <div className="flex items-center justify-end gap-2">
                <span className="text-sm font-semibold" style={{ color: 'rgb(var(--text))' }}>
                  {formatTemp(day.temp_max, unit)}
                </span>
                <span className="text-sm" style={{ color: 'rgb(var(--text-3))' }}>
                  {formatTemp(day.temp_min, unit)}
                </span>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
};
