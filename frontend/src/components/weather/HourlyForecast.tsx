import React from 'react';
import { motion } from 'framer-motion';
import { Droplets } from 'lucide-react';
import { ForecastItem } from '../../types';
import { formatTemp, getWeatherIcon, formatTime } from '../../lib/weatherUtils';

interface Props {
  forecastList: ForecastItem[];
  unit: 'metric' | 'imperial';
  timezone?: number;
}

export const HourlyForecast: React.FC<Props> = ({ forecastList, unit, timezone }) => {
  const hourly = forecastList.slice(0, 24);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: 0.08 }}
      className="card p-5"
    >
      <p className="label mb-4">24-Hour Forecast</p>

      <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
        {hourly.map((item, i) => {
          const isNow = i === 0;
          return (
            <motion.div
              key={item.dt}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.02 }}
              className="flex-shrink-0 flex flex-col items-center gap-2 px-3 py-3.5 rounded-xl min-w-[68px] transition-all duration-150 cursor-default"
              style={{
                background: isNow ? 'rgba(99,102,241,.1)' : 'rgb(var(--surface-2))',
                border: isNow ? '1px solid rgba(99,102,241,.25)' : '1px solid rgb(var(--border))',
              }}
            >
              <span
                className="text-xs font-semibold"
                style={{ color: isNow ? 'rgb(var(--accent))' : 'rgb(var(--text-3))' }}
              >
                {isNow ? 'Now' : formatTime(item.dt, timezone)}
              </span>
              <span style={{ fontSize: 22 }}>{getWeatherIcon(item.weather[0])}</span>
              <span className="text-sm font-semibold" style={{ color: 'rgb(var(--text))' }}>
                {formatTemp(item.main.temp, unit)}
              </span>
              {item.pop > 0.1 && (
                <div className="flex items-center gap-0.5">
                  <Droplets size={9} className="text-blue-400" />
                  <span className="text-xs text-blue-400">{Math.round(item.pop * 100)}%</span>
                </div>
              )}
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
};
