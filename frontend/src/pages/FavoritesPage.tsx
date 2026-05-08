import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, MapPin, Star, Trash2, Plus, Lock } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { locationsApi } from '../lib/api';
import { useAuthStore } from '../store/authStore';
import { useWeatherStore } from '../store/weatherStore';
import { SavedLocation } from '../types';
import toast from 'react-hot-toast';

export const FavoritesPage: React.FC = () => {
  const { isAuthenticated } = useAuthStore();
  const { setSelectedLocation } = useWeatherStore();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const { data: locations, isLoading } = useQuery({
    queryKey: ['saved-locations'],
    queryFn: async () => (await locationsApi.getAll()).data.data as SavedLocation[],
    enabled: isAuthenticated,
  });

  const del = useMutation({
    mutationFn: (id: string) => locationsApi.delete(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['saved-locations'] }); toast.success('Removed'); },
  });

  const setDef = useMutation({
    mutationFn: (id: string) => locationsApi.setDefault(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['saved-locations'] }); toast.success('Default updated'); },
  });

  const view = (loc: SavedLocation) => {
    setSelectedLocation({ name: loc.city_name, lat: loc.lat, lon: loc.lon, country: loc.country, state: loc.state });
    navigate('/');
  };

  if (!isAuthenticated) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
      <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-5"
        style={{ background: 'rgb(var(--surface-2))', border: '1px solid rgb(var(--border))' }}>
        <Lock size={24} style={{ color: 'rgb(var(--text-3))' }} />
      </div>
      <h2 className="text-xl font-bold mb-2" style={{ color: 'rgb(var(--text))' }}>Sign in to save favorites</h2>
      <p className="text-sm mb-6 max-w-xs" style={{ color: 'rgb(var(--text-3))' }}>
        Save cities and access them from any device.
      </p>
      <Link to="/login" className="btn-primary">Sign in</Link>
    </div>
  );

  return (
    <div className="max-w-xl mx-auto">
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
        <h1 className="text-xl font-bold flex items-center gap-2" style={{ color: 'rgb(var(--text))' }}>
          <Heart size={18} className="text-red-400" /> Favorites
        </h1>
        <p className="text-sm mt-1" style={{ color: 'rgb(var(--text-3))' }}>
          {locations?.length ?? 0} saved location{locations?.length !== 1 ? 's' : ''}
        </p>
      </motion.div>

      {isLoading ? (
        <div className="space-y-2">
          {[1,2,3].map(i => (
            <div key={i} className="card p-4 animate-pulse flex items-center gap-3">
              <div className="skeleton w-10 h-10 rounded-xl" />
              <div className="flex-1 space-y-2"><div className="skeleton h-4 w-32" /><div className="skeleton h-3 w-20" /></div>
            </div>
          ))}
        </div>
      ) : locations?.length ? (
        <AnimatePresence>
          <div className="space-y-2">
            {locations.map((loc, i) => (
              <motion.div
                key={loc.id}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 12 }}
                transition={{ delay: i * 0.04 }}
                className="card p-4 flex items-center gap-3 group transition-all"
                onMouseEnter={e => (e.currentTarget.style.borderColor = 'rgba(99,102,241,.3)')}
                onMouseLeave={e => (e.currentTarget.style.borderColor = 'rgb(var(--border))')}
              >
                <button onClick={() => view(loc)} className="flex items-center gap-3 flex-1 text-left min-w-0">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ background: 'rgba(99,102,241,.1)' }}>
                    <MapPin size={16} style={{ color: 'rgb(var(--accent))' }} />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold truncate" style={{ color: 'rgb(var(--text))' }}>{loc.city_name}</p>
                      {loc.is_default && (
                        <span className="text-xs px-1.5 py-0.5 rounded-md font-medium flex-shrink-0"
                          style={{ background: 'rgba(99,102,241,.1)', color: 'rgb(var(--accent))' }}>
                          Default
                        </span>
                      )}
                    </div>
                    <p className="text-xs truncate" style={{ color: 'rgb(var(--text-3))' }}>
                      {[loc.state, loc.country].filter(Boolean).join(', ')}
                    </p>
                  </div>
                </button>

                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  {!loc.is_default && (
                    <button onClick={() => setDef.mutate(loc.id)}
                      className="p-1.5 rounded-lg transition-colors"
                      style={{ color: 'rgb(var(--text-3))' }}
                      onMouseEnter={e => (e.currentTarget.style.color = '#f59e0b')}
                      onMouseLeave={e => (e.currentTarget.style.color = 'rgb(var(--text-3))')}
                      title="Set as default"
                    >
                      <Star size={14} />
                    </button>
                  )}
                  <button onClick={() => del.mutate(loc.id)}
                    className="p-1.5 rounded-lg transition-colors"
                    style={{ color: 'rgb(var(--text-3))' }}
                    onMouseEnter={e => (e.currentTarget.style.color = '#ef4444')}
                    onMouseLeave={e => (e.currentTarget.style.color = 'rgb(var(--text-3))')}
                    title="Remove"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </AnimatePresence>
      ) : (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-16">
          <div className="text-5xl mb-4">🗺️</div>
          <h3 className="text-base font-semibold mb-2" style={{ color: 'rgb(var(--text))' }}>No saved locations</h3>
          <p className="text-sm mb-5" style={{ color: 'rgb(var(--text-3))' }}>Search for a city and save it</p>
          <Link to="/" className="btn-primary inline-flex"><Plus size={14} /> Find a city</Link>
        </motion.div>
      )}
    </div>
  );
};
