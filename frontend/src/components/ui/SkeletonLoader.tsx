import React from 'react';
import { motion } from 'framer-motion';

const Sk: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`skeleton ${className}`} />
);

export const WeatherCardSkeleton: React.FC = () => (
  <div className="rounded-2xl p-6 animate-pulse" style={{ background: 'rgb(var(--surface))', border: '1px solid rgb(var(--border))' }}>
    <Sk className="h-5 w-40 mb-1" />
    <Sk className="h-3 w-24 mb-6" />
    <Sk className="h-20 w-28 mb-3" />
    <Sk className="h-4 w-36 mb-6" />
    <div className="grid grid-cols-3 gap-2">
      {Array.from({ length: 6 }).map((_, i) => <Sk key={i} className="h-14 rounded-xl" />)}
    </div>
  </div>
);

export const ForecastSkeleton: React.FC = () => (
  <div className="card p-5 animate-pulse">
    <Sk className="h-3 w-28 mb-4" />
    <div className="flex gap-2 overflow-hidden">
      {Array.from({ length: 8 }).map((_, i) => <Sk key={i} className="h-24 w-16 flex-shrink-0 rounded-xl" />)}
    </div>
  </div>
);

export const DailyForecastSkeleton: React.FC = () => (
  <div className="card p-5 animate-pulse">
    <Sk className="h-3 w-28 mb-4" />
    <div className="space-y-3">
      {Array.from({ length: 7 }).map((_, i) => (
        <div key={i} className="flex items-center justify-between gap-3">
          <Sk className="h-4 w-16" />
          <Sk className="h-6 w-6 rounded-full" />
          <Sk className="flex-1 h-1.5 rounded-full" />
          <Sk className="h-4 w-20" />
        </div>
      ))}
    </div>
  </div>
);

export const PageSkeleton: React.FC = () => (
  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
    <div className="h-11 rounded-xl skeleton max-w-xl" />
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-3">
      <div className="xl:col-span-2 space-y-3">
        <WeatherCardSkeleton />
        <ForecastSkeleton />
        <DailyForecastSkeleton />
      </div>
      <div className="space-y-3">
        <div className="card p-5 animate-pulse h-64"><Sk className="h-full rounded-xl" /></div>
        <div className="card p-5 animate-pulse h-40"><Sk className="h-full rounded-xl" /></div>
      </div>
    </div>
  </motion.div>
);
