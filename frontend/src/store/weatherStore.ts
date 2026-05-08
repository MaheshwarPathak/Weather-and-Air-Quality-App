import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { GeoLocation, WeatherTheme } from '../types';

interface WeatherStore {
  selectedLocation: GeoLocation | null;
  unit: 'metric' | 'imperial';
  theme: 'light' | 'dark' | 'system';
  weatherTheme: WeatherTheme;
  recentSearches: GeoLocation[];
  setSelectedLocation: (location: GeoLocation | null) => void;
  setUnit: (unit: 'metric' | 'imperial') => void;
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
  setWeatherTheme: (theme: WeatherTheme) => void;
  addRecentSearch: (location: GeoLocation) => void;
  clearRecentSearches: () => void;
}

export const useWeatherStore = create<WeatherStore>()(
  persist(
    (set) => ({
      selectedLocation: null,
      unit: 'metric',
      theme: 'system',
      weatherTheme: 'default',
      recentSearches: [],

      setSelectedLocation: (location) => set({ selectedLocation: location }),
      setUnit: (unit) => set({ unit }),
      setTheme: (theme) => set({ theme }),
      setWeatherTheme: (weatherTheme) => set({ weatherTheme }),

      addRecentSearch: (location) =>
        set((state) => {
          const filtered = state.recentSearches.filter(
            (l) => !(Math.abs(l.lat - location.lat) < 0.01 && Math.abs(l.lon - location.lon) < 0.01)
          );
          return { recentSearches: [location, ...filtered].slice(0, 8) };
        }),

      clearRecentSearches: () => set({ recentSearches: [] }),
    }),
    {
      name: 'skypulse-weather',
      partialize: (state) => ({
        selectedLocation: state.selectedLocation,
        unit: state.unit,
        theme: state.theme,
        recentSearches: state.recentSearches,
      }),
    }
  )
);
