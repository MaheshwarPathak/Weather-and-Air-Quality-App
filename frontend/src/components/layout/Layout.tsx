import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Navbar } from './Navbar';
import { WeatherAnimations } from '../weather/WeatherAnimations';
import { useWeatherStore } from '../../store/weatherStore';
import { useTheme } from '../../hooks/useTheme';

export const Layout: React.FC = () => {
  const { weatherTheme } = useWeatherStore();
  const { isDark } = useTheme();
  const location = useLocation();

  return (
    <div className="min-h-screen" style={{ background: 'rgb(var(--bg))' }}>
      {/* Subtle weather particle layer */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <WeatherAnimations theme={weatherTheme} />
        {/* Ambient gradient orb */}
        {isDark && (
          <>
            <div
              className="absolute -top-40 -right-40 w-[600px] h-[600px] rounded-full opacity-[0.04] blur-3xl"
              style={{ background: 'radial-gradient(circle, #6366f1, transparent)' }}
            />
            <div
              className="absolute -bottom-40 -left-40 w-[500px] h-[500px] rounded-full opacity-[0.03] blur-3xl"
              style={{ background: 'radial-gradient(circle, #8b5cf6, transparent)' }}
            />
          </>
        )}
      </div>

      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar />
        <AnimatePresence mode="wait">
          <motion.main
            key={location.pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6"
          >
            <Outlet />
          </motion.main>
        </AnimatePresence>
      </div>
    </div>
  );
};
