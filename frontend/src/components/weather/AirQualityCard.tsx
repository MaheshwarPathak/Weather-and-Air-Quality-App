import React from 'react';
import { motion } from 'framer-motion';
import { Wind2 } from 'lucide-react';
import { AirQualityData } from '../../types';
import { getAQILabel } from '../../lib/weatherUtils';

interface Props { airQuality: AirQualityData }

const aqiColors = ['#22c55e', '#eab308', '#f97316', '#ef4444', '#a855f7'];
const aqiLabels = ['Good', 'Fair', 'Moderate', 'Poor', 'Very Poor'];

interface BarProps { label: string; value: number; max: number; unit: string }
const PollutantBar: React.FC<BarProps> = ({ label, value, max, unit }) => {
  const pct = Math.min((value / max) * 100, 100);
  return (
    <div>
      <div className="flex justify-between mb-1.5">
        <span className="text-xs font-medium" style={{ color: 'rgb(var(--text-2))' }}>{label}</span>
        <span className="text-xs font-mono" style={{ color: 'rgb(var(--text-3))' }}>
          {value.toFixed(1)} {unit}
        </span>
      </div>
      <div className="h-1 rounded-full overflow-hidden" style={{ background: 'rgb(var(--border))' }}>
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.8, delay: 0.2, ease: 'easeOut' }}
          className="h-full rounded-full"
          style={{ background: `linear-gradient(90deg, #22c55e, ${pct > 70 ? '#ef4444' : pct > 40 ? '#f97316' : '#22c55e'})` }}
        />
      </div>
    </div>
  );
};

export const AirQualityCard: React.FC<Props> = ({ airQuality }) => {
  const aqiData = airQuality.list[0];
  if (!aqiData) return null;

  const aqi  = aqiData.main.aqi;
  const idx  = Math.min(aqi - 1, 4);
  const comp = aqiData.components;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: 0.24 }}
      className="card p-5"
    >
      <p className="label mb-4">Air Quality</p>

      {/* AQI score */}
      <div className="flex items-center gap-4 mb-5">
        <div
          className="w-14 h-14 rounded-2xl flex flex-col items-center justify-center flex-shrink-0"
          style={{ background: `${aqiColors[idx]}18`, border: `1px solid ${aqiColors[idx]}40` }}
        >
          <span className="text-xl font-bold leading-none" style={{ color: aqiColors[idx] }}>{aqi}</span>
          <span className="text-[9px] font-semibold mt-0.5 uppercase tracking-wide" style={{ color: aqiColors[idx] }}>AQI</span>
        </div>
        <div>
          <p className="text-base font-bold" style={{ color: aqiColors[idx] }}>{aqiLabels[idx]}</p>
          <p className="text-xs mt-0.5" style={{ color: 'rgb(var(--text-3))' }}>
            {airQuality.description?.description || 'Air quality index'}
          </p>
        </div>
      </div>

      {/* Scale dots */}
      <div className="flex items-center gap-1.5 mb-5">
        {aqiColors.map((c, i) => (
          <div key={i} className="flex-1 flex flex-col items-center gap-1">
            <div
              className="w-full h-1.5 rounded-full transition-all"
              style={{ background: c, opacity: i === idx ? 1 : 0.25 }}
            />
            <span className="text-[9px]" style={{ color: i === idx ? c : 'rgb(var(--text-3))' }}>
              {aqiLabels[i].split(' ')[0]}
            </span>
          </div>
        ))}
      </div>

      {/* Pollutants */}
      <div className="space-y-3">
        <PollutantBar label="PM2.5"     value={comp.pm2_5} max={75}    unit="μg/m³" />
        <PollutantBar label="PM10"      value={comp.pm10}  max={150}   unit="μg/m³" />
        <PollutantBar label="O₃ Ozone"  value={comp.o3}    max={180}   unit="μg/m³" />
        <PollutantBar label="NO₂"       value={comp.no2}   max={200}   unit="μg/m³" />
        <PollutantBar label="CO"        value={comp.co}    max={10000} unit="μg/m³" />
      </div>
    </motion.div>
  );
};
