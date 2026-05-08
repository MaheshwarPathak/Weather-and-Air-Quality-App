import React from 'react';
import { motion } from 'framer-motion';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer,
} from 'recharts';
import { ForecastItem } from '../../types';
import { formatTime } from '../../lib/weatherUtils';

interface Props { forecastList: ForecastItem[]; unit: 'metric' | 'imperial' }

const CustomTooltip: React.FC<{ active?: boolean; payload?: Array<{ value: number; name: string }>; label?: string }> = ({
  active, payload, label,
}) => {
  if (!active || !payload?.length) return null;
  return (
    <div
      className="rounded-xl px-3 py-2.5 text-xs shadow-card-lg"
      style={{ background: 'rgb(var(--surface))', border: '1px solid rgb(var(--border))' }}
    >
      <p className="mb-1.5 font-medium" style={{ color: 'rgb(var(--text-3))' }}>{label}</p>
      {payload.map((p, i) => (
        <p key={i} className="font-semibold" style={{ color: i === 0 ? '#818cf8' : '#a78bfa' }}>
          {p.name}: {Math.round(p.value)}°
        </p>
      ))}
    </div>
  );
};

export const TemperatureChart: React.FC<Props> = ({ forecastList }) => {
  const data = forecastList.slice(0, 16).map(item => ({
    time:  formatTime(item.dt),
    temp:  Math.round(item.main.temp),
    feels: Math.round(item.main.feels_like),
  }));

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: 0.12 }}
      className="card p-5"
    >
      <p className="label mb-4">Temperature Trend</p>

      <ResponsiveContainer width="100%" height={150}>
        <AreaChart data={data} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
          <defs>
            <linearGradient id="gTemp" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%"   stopColor="#6366f1" stopOpacity={0.25} />
              <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="gFeels" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%"   stopColor="#8b5cf6" stopOpacity={0.15} />
              <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,.08)" vertical={false} />
          <XAxis
            dataKey="time"
            tick={{ fontSize: 10, fill: 'rgb(var(--text-3))' }}
            tickLine={false} axisLine={false}
            interval={3}
          />
          <YAxis
            tick={{ fontSize: 10, fill: 'rgb(var(--text-3))' }}
            tickLine={false} axisLine={false}
            tickFormatter={v => `${v}°`}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'rgba(99,102,241,.2)', strokeWidth: 1 }} />
          <Area type="monotone" dataKey="temp"  name="Temp"       stroke="#6366f1" strokeWidth={2}   fill="url(#gTemp)"  dot={false} />
          <Area type="monotone" dataKey="feels" name="Feels like" stroke="#8b5cf6" strokeWidth={1.5} fill="url(#gFeels)" dot={false} strokeDasharray="4 3" />
        </AreaChart>
      </ResponsiveContainer>

      <div className="flex gap-4 mt-3">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-0.5 rounded bg-primary-500" />
          <span className="text-xs" style={{ color: 'rgb(var(--text-3))' }}>Temperature</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-0.5 rounded bg-purple-500 opacity-70" style={{ borderTop: '1px dashed' }} />
          <span className="text-xs" style={{ color: 'rgb(var(--text-3))' }}>Feels like</span>
        </div>
      </div>
    </motion.div>
  );
};
