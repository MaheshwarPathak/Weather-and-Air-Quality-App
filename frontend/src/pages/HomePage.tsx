import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, RefreshCw, Wind, Zap } from 'lucide-react';
import { SearchBar } from '../components/ui/SearchBar';
import { CurrentWeatherCard } from '../components/weather/CurrentWeatherCard';
import { HourlyForecast } from '../components/weather/HourlyForecast';
import { DailyForecast } from '../components/weather/DailyForecast';
import { AirQualityCard } from '../components/weather/AirQualityCard';
import { WeatherSuggestions } from '../components/weather/WeatherSuggestions';
import { TemperatureChart } from '../components/weather/TemperatureChart';
import { PageSkeleton } from '../components/ui/SkeletonLoader';
import { WeatherError } from '../components/ui/ErrorBoundary';
import { SetupBanner } from '../components/ui/SetupBanner';
import { MockDataBanner } from '../components/ui/MockDataBanner';
import { useCompleteWeather } from '../hooks/useWeather';
import { useHealthCheck } from '../hooks/useHealthCheck';
import { useWeatherStore } from '../store/weatherStore';
import { getWeatherTheme } from '../lib/weatherUtils';
import { GeoLocation } from '../types';

export const HomePage: React.FC = () => {
  const { selectedLocation, unit, setWeatherTheme } = useWeatherStore();
  const { data, isLoading, isError, error, refetch } = useCompleteWeather(selectedLocation);
  const health = useHealthCheck();

  useEffect(() => {
    if (data?.current) {
      const id = data.current.weather[0]?.id || 800;
      const night = data.current.weather[0]?.icon?.includes('n');
      setWeatherTheme(getWeatherTheme(id, night));
    }
  }, [data, setWeatherTheme]);

  const setupSteps = [
    { label: 'Backend running on port 5000',                                                          done: health.apiReachable },
    { label: 'Add OPENWEATHER_API_KEY to backend/.env (free at openweathermap.org/api)',              done: health.apiKeyConfigured },
    { label: 'PostgreSQL running + DATABASE_URL set + npm run db:migrate',                            done: health.dbConnected },
  ];
  const needsSetup = setupSteps.some(s => !s.done);

  if (!selectedLocation) return <EmptyState setupSteps={setupSteps} needsSetup={needsSetup} />;
  if (isLoading) return <PageSkeleton />;
  if (isError) return (
    <div className="space-y-3">
      {needsSetup && <SetupBanner steps={setupSteps} />}
      <WeatherError
        message={(error as { response?: { data?: { message?: string } } })?.response?.data?.message || (error as Error)?.message}
        onRetry={() => refetch()}
      />
    </div>
  );
  if (!data) return null;

  const locationName = [selectedLocation.name, selectedLocation.state, selectedLocation.country]
    .filter(Boolean).join(', ');

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={`${selectedLocation.lat}-${selectedLocation.lon}`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="space-y-3"
      >
        {data.isMockData && <MockDataBanner />}
        {needsSetup && <SetupBanner steps={setupSteps} />}

        {/* Top bar: search + refresh */}
        <div className="flex items-center gap-3">
          <SearchBar className="flex-1 max-w-xl" />
          <button
            onClick={() => refetch()}
            className="btn-ghost p-2.5 rounded-xl flex-shrink-0"
            title="Refresh"
          >
            <RefreshCw size={15} />
          </button>
        </div>

        {/* Main grid */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-3">
          {/* Left — primary */}
          <div className="xl:col-span-2 space-y-3">
            {data.current && (
              <CurrentWeatherCard
                weather={data.current}
                unit={unit}
                weatherTheme={getWeatherTheme(data.current.weather[0]?.id || 800, data.current.weather[0]?.icon?.includes('n'))}
                locationName={locationName}
                location={selectedLocation}
              />
            )}
            {data.forecast && (
              <>
                <HourlyForecast forecastList={data.forecast.list} unit={unit} timezone={data.current?.timezone} />
                <TemperatureChart forecastList={data.forecast.list} unit={unit} />
                <DailyForecast forecastList={data.forecast.list} unit={unit} />
              </>
            )}
          </div>

          {/* Right — secondary */}
          <div className="space-y-3">
            {data.airQuality && <AirQualityCard airQuality={data.airQuality} />}
            {data.suggestions?.length > 0 && <WeatherSuggestions suggestions={data.suggestions} />}
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

/* ─── Empty / Landing state ─────────────────────────────────────────────── */
interface EmptyStateProps {
  setupSteps: Array<{ label: string; done: boolean }>;
  needsSetup: boolean;
}

const EmptyState: React.FC<EmptyStateProps> = ({ setupSteps, needsSetup }) => {
  const { recentSearches, setSelectedLocation, addRecentSearch } = useWeatherStore();

  const handleSelect = (loc: GeoLocation) => {
    setSelectedLocation(loc);
    addRecentSearch(loc);
  };

  const features = [
    { icon: <Wind size={16} />,  label: 'Real-time weather' },
    { icon: <Zap size={16} />,   label: 'Hourly & 7-day forecast' },
    { icon: <MapPin size={16} />, label: 'Air quality index' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center min-h-[72vh] text-center px-4"
    >
      {needsSetup && (
        <div className="w-full max-w-lg mb-6">
          <SetupBanner steps={setupSteps} />
        </div>
      )}

      {/* Hero icon */}
      <motion.div
        animate={{ y: [0, -10, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        className="mb-6 select-none"
        style={{ fontSize: 72, filter: 'drop-shadow(0 8px 24px rgba(99,102,241,.3))' }}
      >
        🌤️
      </motion.div>

      <h1 className="text-3xl sm:text-4xl font-bold mb-3 tracking-tight" style={{ color: 'rgb(var(--text))' }}>
        Weather, beautifully simple
      </h1>
      <p className="text-base mb-8 max-w-sm" style={{ color: 'rgb(var(--text-2))' }}>
        Real-time forecasts, air quality, and smart suggestions — all in one place.
      </p>

      {/* Feature pills */}
      <div className="flex flex-wrap justify-center gap-2 mb-8">
        {features.map((f, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 + i * 0.06 }}
            className="flex items-center gap-2 px-3.5 py-2 rounded-full text-sm font-medium"
            style={{
              background: 'rgb(var(--surface))',
              border: '1px solid rgb(var(--border))',
              color: 'rgb(var(--text-2))',
            }}
          >
            <span style={{ color: 'rgb(var(--accent))' }}>{f.icon}</span>
            {f.label}
          </motion.div>
        ))}
      </div>

      {/* Search */}
      <SearchBar
        className="w-full max-w-md"
        placeholder="Search for a city…"
        onLocationSelect={handleSelect}
      />

      {/* Recent searches */}
      {recentSearches.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="mt-8 w-full max-w-md"
        >
          <p className="label mb-3 text-left">Recent</p>
          <div className="flex flex-wrap gap-2">
            {recentSearches.slice(0, 6).map(loc => (
              <button
                key={`${loc.lat}-${loc.lon}`}
                onClick={() => handleSelect(loc)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-all duration-150"
                style={{
                  background: 'rgb(var(--surface))',
                  border: '1px solid rgb(var(--border))',
                  color: 'rgb(var(--text-2))',
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.borderColor = 'rgb(var(--accent))';
                  e.currentTarget.style.color = 'rgb(var(--accent))';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.borderColor = 'rgb(var(--border))';
                  e.currentTarget.style.color = 'rgb(var(--text-2))';
                }}
              >
                <MapPin size={11} />
                {loc.name}{loc.country ? `, ${loc.country}` : ''}
              </button>
            ))}
          </div>
        </motion.div>
      )}
    </motion.div>
  );
};
