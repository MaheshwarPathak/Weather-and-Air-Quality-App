import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { WeatherTheme } from '../../types';

interface WeatherAnimationsProps {
  theme: WeatherTheme;
}

const RainAnimation: React.FC = () => {
  const drops = useMemo(
    () =>
      Array.from({ length: 60 }, (_, i) => ({
        id: i,
        left: `${Math.random() * 100}%`,
        delay: Math.random() * 2,
        duration: 0.6 + Math.random() * 0.4,
        height: 10 + Math.random() * 20,
        opacity: 0.3 + Math.random() * 0.4,
      })),
    []
  );

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {drops.map((drop) => (
        <motion.div
          key={drop.id}
          className="absolute w-px bg-gradient-to-b from-transparent via-blue-300/60 to-transparent"
          style={{ left: drop.left, height: drop.height, opacity: drop.opacity }}
          animate={{ y: ['-10vh', '110vh'] }}
          transition={{
            duration: drop.duration,
            delay: drop.delay,
            repeat: Infinity,
            ease: 'linear',
          }}
        />
      ))}
    </div>
  );
};

const SnowAnimation: React.FC = () => {
  const flakes = useMemo(
    () =>
      Array.from({ length: 40 }, (_, i) => ({
        id: i,
        left: `${Math.random() * 100}%`,
        delay: Math.random() * 5,
        duration: 3 + Math.random() * 4,
        size: 4 + Math.random() * 8,
        drift: (Math.random() - 0.5) * 60,
      })),
    []
  );

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {flakes.map((flake) => (
        <motion.div
          key={flake.id}
          className="absolute rounded-full bg-white/70"
          style={{ left: flake.left, width: flake.size, height: flake.size }}
          animate={{
            y: ['-5vh', '105vh'],
            x: [0, flake.drift],
            rotate: [0, 360],
          }}
          transition={{
            duration: flake.duration,
            delay: flake.delay,
            repeat: Infinity,
            ease: 'linear',
          }}
        />
      ))}
    </div>
  );
};

const StormAnimation: React.FC = () => {
  const drops = useMemo(
    () =>
      Array.from({ length: 80 }, (_, i) => ({
        id: i,
        left: `${Math.random() * 100}%`,
        delay: Math.random() * 1.5,
        duration: 0.4 + Math.random() * 0.3,
        height: 15 + Math.random() * 25,
      })),
    []
  );

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {drops.map((drop) => (
        <motion.div
          key={drop.id}
          className="absolute w-px bg-gradient-to-b from-transparent via-blue-200/50 to-transparent"
          style={{ left: drop.left, height: drop.height }}
          animate={{ y: ['-10vh', '110vh'], x: [0, -20] }}
          transition={{
            duration: drop.duration,
            delay: drop.delay,
            repeat: Infinity,
            ease: 'linear',
          }}
        />
      ))}
      {/* Lightning flashes */}
      {[0, 1, 2].map((i) => (
        <motion.div
          key={`lightning-${i}`}
          className="absolute inset-0 bg-white/5"
          animate={{ opacity: [0, 0, 0.3, 0, 0.2, 0] }}
          transition={{
            duration: 3,
            delay: i * 2.5,
            repeat: Infinity,
            times: [0, 0.3, 0.35, 0.4, 0.45, 0.5],
          }}
        />
      ))}
    </div>
  );
};

const SunnyAnimation: React.FC = () => (
  <div className="absolute inset-0 overflow-hidden pointer-events-none">
    {/* Sun rays */}
    <motion.div
      className="absolute top-8 right-8 w-32 h-32 rounded-full bg-yellow-300/20 blur-xl"
      animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
      transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
    />
    <motion.div
      className="absolute top-4 right-4 w-16 h-16 rounded-full bg-yellow-200/30 blur-md"
      animate={{ scale: [1, 1.3, 1] }}
      transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
    />
    {/* Floating particles */}
    {Array.from({ length: 8 }, (_, i) => (
      <motion.div
        key={i}
        className="absolute w-1 h-1 rounded-full bg-yellow-300/40"
        style={{ left: `${10 + i * 12}%`, top: `${20 + (i % 3) * 20}%` }}
        animate={{ y: [0, -20, 0], opacity: [0.4, 0.8, 0.4] }}
        transition={{ duration: 3 + i * 0.5, repeat: Infinity, delay: i * 0.3 }}
      />
    ))}
  </div>
);

const CloudyAnimation: React.FC = () => (
  <div className="absolute inset-0 overflow-hidden pointer-events-none">
    {[
      { width: 120, top: '10%', delay: 0, duration: 20 },
      { width: 80, top: '25%', delay: 5, duration: 25 },
      { width: 100, top: '15%', delay: 10, duration: 18 },
    ].map((cloud, i) => (
      <motion.div
        key={i}
        className="absolute h-12 rounded-full bg-white/10 blur-sm"
        style={{ width: cloud.width, top: cloud.top }}
        animate={{ x: ['-20%', '120%'] }}
        transition={{
          duration: cloud.duration,
          delay: cloud.delay,
          repeat: Infinity,
          ease: 'linear',
        }}
      />
    ))}
  </div>
);

const NightAnimation: React.FC = () => {
  const stars = useMemo(
    () =>
      Array.from({ length: 50 }, (_, i) => ({
        id: i,
        left: `${Math.random() * 100}%`,
        top: `${Math.random() * 60}%`,
        size: 1 + Math.random() * 2,
        delay: Math.random() * 3,
      })),
    []
  );

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {stars.map((star) => (
        <motion.div
          key={star.id}
          className="absolute rounded-full bg-white"
          style={{ left: star.left, top: star.top, width: star.size, height: star.size }}
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 2 + Math.random() * 2, delay: star.delay, repeat: Infinity }}
        />
      ))}
      {/* Moon glow */}
      <motion.div
        className="absolute top-8 right-12 w-20 h-20 rounded-full bg-yellow-100/10 blur-xl"
        animate={{ opacity: [0.3, 0.6, 0.3] }}
        transition={{ duration: 5, repeat: Infinity }}
      />
    </div>
  );
};

export const WeatherAnimations: React.FC<WeatherAnimationsProps> = ({ theme }) => {
  switch (theme) {
    case 'rainy': return <RainAnimation />;
    case 'snowy': return <SnowAnimation />;
    case 'stormy': return <StormAnimation />;
    case 'sunny': return <SunnyAnimation />;
    case 'cloudy': return <CloudyAnimation />;
    case 'night': return <NightAnimation />;
    default: return null;
  }
};
