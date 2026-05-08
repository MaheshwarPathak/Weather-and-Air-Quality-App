import { useQuery } from '@tanstack/react-query';
import { weatherApi } from '../lib/api';
import { useWeatherStore } from '../store/weatherStore';
import { CompleteWeatherData, GeoLocation } from '../types';

export const useWeatherSearch = (query: string) => {
  return useQuery({
    queryKey: ['weather-search', query],
    queryFn: async () => {
      const res = await weatherApi.search(query);
      return res.data.data as GeoLocation[];
    },
    enabled: query.length >= 2,
    staleTime: 5 * 60 * 1000,
  });
};

export const useCompleteWeather = (location: GeoLocation | null) => {
  const { unit } = useWeatherStore();

  return useQuery({
    queryKey: ['complete-weather', location?.lat, location?.lon, unit],
    queryFn: async () => {
      if (!location) throw new Error('No location');
      const res = await weatherApi.getComplete(
        location.lat,
        location.lon,
        unit,
        location.name,
        location.country,
        location.state
      );
      return res.data.data as CompleteWeatherData;
    },
    enabled: !!location,
    staleTime: 5 * 60 * 1000,
    refetchInterval: 10 * 60 * 1000, // Refresh every 10 minutes
  });
};

export const useGeolocation = () => {
  const { setSelectedLocation, addRecentSearch } = useWeatherStore();

  const detectLocation = () => {
    return new Promise<GeolocationPosition>((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation is not supported by your browser'));
        return;
      }
      navigator.geolocation.getCurrentPosition(resolve, reject, {
        timeout: 10000,
        maximumAge: 300000,
      });
    });
  };

  const getLocationAndWeather = async () => {
    const position = await detectLocation();
    const { latitude: lat, longitude: lon } = position.coords;

    const res = await weatherApi.reverseGeocode(lat, lon);
    const locations = res.data.data as GeoLocation[];

    if (locations.length > 0) {
      const location = { ...locations[0], lat, lon };
      setSelectedLocation(location);
      addRecentSearch(location);
      return location;
    }

    throw new Error('Could not determine your location');
  };

  return { getLocationAndWeather };
};
