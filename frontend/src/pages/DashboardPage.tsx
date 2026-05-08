import React from 'react';
import { motion } from 'framer-motion';
import { BarChart2, MapPin, Clock, TrendingUp, Lock } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { locationsApi } from '../lib/api';
import { useAuthStore } from '../store/authStore';
import { useWeatherStore } from '../store/weatherStore';
import { SearchHistory, SavedLocation } from '../types';
import { formatDate } from '../lib/weatherUtils';

const StatCard: React.FC<{ icon: React.ReactNode; label: string; value: string | number; color: string }> = ({
  icon, label, value, color,
}) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.95 }}
    animate={{ opacity: 1, scale: 1 }}
    className="glass-card-solid p-5"
  >
    <div className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center mb-3`}>
      {icon}
    </div>
    <p className="text-2xl font-bold text-slate-800 dark:text-slate-100">{value}</p>
    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{label}</p>
  </motion.div>
);

export const DashboardPage: React.FC = () => {
  const { isAuthenticated, user } = useAuthStore();
  const { setSelectedLocation, recentSearches } = useWeatherStore();
  const navigate = useNavigate();

  const { data: savedLocations } = useQuery({
    queryKey: ['saved-locations'],
    queryFn: async () => {
      const res = await locationsApi.getAll();
      return res.data.data as SavedLocation[];
    },
    enabled: isAuthenticated,
  });

  const { data: searchHistory } = useQuery({
    queryKey: ['search-history'],
    queryFn: async () => {
      const res = await locationsApi.getHistory(20);
      return res.data.data as SearchHistory[];
    },
    enabled: isAuthenticated,
  });

  if (!isAuthenticated) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center justify-center min-h-[60vh] text-center"
      >
        <div className="w-20 h-20 rounded-3xl bg-primary-100 dark:bg-primary-900/20 flex items-center justify-center mb-6">
          <Lock size={32} className="text-primary-500" />
        </div>
        <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-2">
          Sign in to view your dashboard
        </h2>
        <p className="text-slate-500 dark:text-slate-400 mb-6 max-w-sm">
          Track your weather history, saved locations, and personalized insights.
        </p>
        <Link to="/login" className="btn-primary">Sign In</Link>
      </motion.div>
    );
  }

  const handleLocationClick = (location: { name: string; lat: number; lon: number; country: string; state?: string }) => {
    setSelectedLocation(location);
    navigate('/');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
          <BarChart2 size={24} className="text-primary-500" />
          Dashboard
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
          Welcome back, {user?.name?.split(' ')[0]}
        </p>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          icon={<MapPin size={18} className="text-primary-500" />}
          label="Saved Locations"
          value={savedLocations?.length || 0}
          color="bg-primary-100 dark:bg-primary-900/20"
        />
        <StatCard
          icon={<Clock size={18} className="text-blue-500" />}
          label="Searches This Week"
          value={searchHistory?.length || 0}
          color="bg-blue-100 dark:bg-blue-900/20"
        />
        <StatCard
          icon={<TrendingUp size={18} className="text-green-500" />}
          label="Recent Searches"
          value={recentSearches.length}
          color="bg-green-100 dark:bg-green-900/20"
        />
        <StatCard
          icon={<BarChart2 size={18} className="text-purple-500" />}
          label="Cities Explored"
          value={new Set(searchHistory?.map((h) => h.city_name)).size || 0}
          color="bg-purple-100 dark:bg-purple-900/20"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Saved Locations */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card-solid p-5"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-slate-800 dark:text-slate-100">Saved Locations</h2>
            <Link to="/favorites" className="text-xs text-primary-500 hover:text-primary-600">
              View all
            </Link>
          </div>

          {savedLocations && savedLocations.length > 0 ? (
            <div className="space-y-2">
              {savedLocations.slice(0, 5).map((loc) => (
                <button
                  key={loc.id}
                  onClick={() => handleLocationClick({ name: loc.city_name, lat: loc.lat, lon: loc.lon, country: loc.country, state: loc.state })}
                  className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors text-left"
                >
                  <MapPin size={14} className="text-primary-500 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-800 dark:text-slate-100 truncate">
                      {loc.city_name}
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                      {[loc.state, loc.country].filter(Boolean).join(', ')}
                    </p>
                  </div>
                  {loc.is_default && (
                    <span className="text-xs text-primary-500 font-medium">Default</span>
                  )}
                </button>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500 text-center py-4">No saved locations</p>
          )}
        </motion.div>

        {/* Search History */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-card-solid p-5"
        >
          <h2 className="font-semibold text-slate-800 dark:text-slate-100 mb-4">Recent Searches</h2>

          {searchHistory && searchHistory.length > 0 ? (
            <div className="space-y-2">
              {searchHistory.slice(0, 8).map((item) => (
                <button
                  key={item.id}
                  onClick={() => item.lat && item.lon && handleLocationClick({
                    name: item.city_name || item.query,
                    lat: item.lat,
                    lon: item.lon,
                    country: item.country || '',
                  })}
                  className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors text-left"
                >
                  <Clock size={14} className="text-slate-400 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-slate-700 dark:text-slate-300 truncate">{item.query}</p>
                    <p className="text-xs text-slate-400">
                      {formatDate(new Date(item.searched_at).getTime() / 1000)}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500 text-center py-4">No search history</p>
          )}
        </motion.div>
      </div>
    </div>
  );
};
