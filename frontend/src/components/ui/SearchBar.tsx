import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, MapPin, X, Loader2, Clock, Navigation, Command } from 'lucide-react';
import { useWeatherSearch, useGeolocation } from '../../hooks/useWeather';
import { useWeatherStore } from '../../store/weatherStore';
import { GeoLocation } from '../../types';
import toast from 'react-hot-toast';

interface Props {
  onLocationSelect?: (location: GeoLocation) => void;
  placeholder?: string;
  className?: string;
}

export const SearchBar: React.FC<Props> = ({
  onLocationSelect,
  placeholder = 'Search city, country…',
  className = '',
}) => {
  const [query, setQuery]         = useState('');
  const [open, setOpen]           = useState(false);
  const [locating, setLocating]   = useState(false);
  const inputRef                  = useRef<HTMLInputElement>(null);
  const containerRef              = useRef<HTMLDivElement>(null);

  const { setSelectedLocation, addRecentSearch, recentSearches } = useWeatherStore();
  const { getLocationAndWeather } = useGeolocation();
  const { data: results, isLoading } = useWeatherSearch(query);

  const handleSelect = useCallback((loc: GeoLocation) => {
    setSelectedLocation(loc);
    addRecentSearch(loc);
    setQuery('');
    setOpen(false);
    onLocationSelect?.(loc);
  }, [setSelectedLocation, addRecentSearch, onLocationSelect]);

  const handleLocate = async () => {
    setLocating(true);
    try {
      const loc = await getLocationAndWeather();
      onLocationSelect?.(loc);
      toast.success(`📍 ${loc.name}`);
    } catch {
      toast.error('Location access denied');
    } finally {
      setLocating(false);
    }
  };

  // Close on outside click
  useEffect(() => {
    const fn = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', fn);
    return () => document.removeEventListener('mousedown', fn);
  }, []);

  // Keyboard shortcut ⌘K / Ctrl+K
  useEffect(() => {
    const fn = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      }
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', fn);
    return () => document.removeEventListener('keydown', fn);
  }, []);

  const showRecent  = open && query.length < 2 && recentSearches.length > 0;
  const showResults = open && query.length >= 2;
  const showDropdown = showRecent || showResults;

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      {/* Input */}
      <div
        className="flex items-center gap-2 px-3.5 rounded-xl transition-all duration-150"
        style={{
          background: 'rgb(var(--surface))',
          border: open ? '1px solid rgb(var(--accent))' : '1px solid rgb(var(--border))',
          boxShadow: open ? '0 0 0 3px rgba(99,102,241,.12)' : '0 1px 2px rgba(0,0,0,.04)',
          height: 44,
        }}
      >
        {isLoading
          ? <Loader2 size={15} className="text-primary-500 animate-spin flex-shrink-0" />
          : <Search size={15} style={{ color: 'rgb(var(--text-3))' }} className="flex-shrink-0" />
        }

        <input
          ref={inputRef}
          value={query}
          onChange={e => { setQuery(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          placeholder={placeholder}
          className="flex-1 bg-transparent text-sm outline-none"
          style={{ color: 'rgb(var(--text))' }}
          autoComplete="off"
          aria-label="Search city"
        />

        <div className="flex items-center gap-1 flex-shrink-0">
          {query ? (
            <button
              onClick={() => { setQuery(''); inputRef.current?.focus(); }}
              className="p-1 rounded-lg transition-colors"
              style={{ color: 'rgb(var(--text-3))' }}
              onMouseEnter={e => (e.currentTarget.style.color = 'rgb(var(--text))')}
              onMouseLeave={e => (e.currentTarget.style.color = 'rgb(var(--text-3))')}
            >
              <X size={13} />
            </button>
          ) : (
            <div
              className="hidden sm:flex items-center gap-0.5 px-1.5 py-0.5 rounded text-xs font-mono"
              style={{ background: 'rgb(var(--surface-2))', color: 'rgb(var(--text-3))', border: '1px solid rgb(var(--border))' }}
            >
              <Command size={9} />K
            </div>
          )}
          <button
            onClick={handleLocate}
            disabled={locating}
            className="p-1.5 rounded-lg transition-colors"
            style={{ color: locating ? 'rgb(var(--accent))' : 'rgb(var(--text-3))' }}
            title="Use my location"
          >
            {locating
              ? <Loader2 size={14} className="animate-spin" />
              : <Navigation size={14} />
            }
          </button>
        </div>
      </div>

      {/* Dropdown */}
      <AnimatePresence>
        {showDropdown && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.99 }}
            transition={{ duration: 0.12 }}
            className="absolute top-full left-0 right-0 mt-2 rounded-xl overflow-hidden z-50 shadow-card-lg"
            style={{ background: 'rgb(var(--surface))', border: '1px solid rgb(var(--border))' }}
          >
            {showRecent && (
              <div className="px-3 pt-3 pb-1">
                <p className="label mb-2 flex items-center gap-1.5">
                  <Clock size={10} /> Recent
                </p>
              </div>
            )}

            <ul className="max-h-64 overflow-y-auto p-1.5">
              {(showResults ? results : recentSearches)?.map((loc, i) => (
                <li key={`${loc.lat}-${loc.lon}-${i}`}>
                  <button
                    onClick={() => handleSelect(loc)}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-colors"
                    onMouseEnter={e => (e.currentTarget.style.background = 'rgb(var(--surface-2))')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                  >
                    <div
                      className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                      style={{ background: 'rgba(99,102,241,.1)' }}
                    >
                      <MapPin size={13} style={{ color: 'rgb(var(--accent))' }} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate" style={{ color: 'rgb(var(--text))' }}>
                        {loc.name}
                      </p>
                      <p className="text-xs truncate" style={{ color: 'rgb(var(--text-3))' }}>
                        {[loc.state, loc.country].filter(Boolean).join(', ')}
                      </p>
                    </div>
                  </button>
                </li>
              ))}

              {showResults && !isLoading && (!results || results.length === 0) && (
                <li className="px-3 py-6 text-center">
                  <p className="text-sm" style={{ color: 'rgb(var(--text-3))' }}>No results for "{query}"</p>
                </li>
              )}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
