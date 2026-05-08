import React from 'react';
import { motion } from 'framer-motion';
import { Heart, Loader2 } from 'lucide-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { locationsApi } from '../../lib/api';
import { useAuthStore } from '../../store/authStore';
import { GeoLocation, SavedLocation } from '../../types';
import toast from 'react-hot-toast';

interface SaveLocationButtonProps {
  location: GeoLocation;
}

export const SaveLocationButton: React.FC<SaveLocationButtonProps> = ({ location }) => {
  const { isAuthenticated } = useAuthStore();
  const queryClient = useQueryClient();

  const { data: savedLocations } = useQuery({
    queryKey: ['saved-locations'],
    queryFn: async () => {
      const res = await locationsApi.getAll();
      return res.data.data as SavedLocation[];
    },
    enabled: isAuthenticated,
  });

  const isSaved = savedLocations?.some(
    (l) => Math.abs(l.lat - location.lat) < 0.01 && Math.abs(l.lon - location.lon) < 0.01
  );

  const savedId = savedLocations?.find(
    (l) => Math.abs(l.lat - location.lat) < 0.01 && Math.abs(l.lon - location.lon) < 0.01
  )?.id;

  const saveMutation = useMutation({
    mutationFn: () =>
      locationsApi.save({
        city_name: location.name,
        country: location.country,
        state: location.state,
        lat: location.lat,
        lon: location.lon,
        display_name: [location.name, location.state, location.country].filter(Boolean).join(', '),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['saved-locations'] });
      toast.success(`${location.name} saved to favorites`);
    },
    onError: (error: unknown) => {
      const message = (error as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(message || 'Failed to save location');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => locationsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['saved-locations'] });
      toast.success(`${location.name} removed from favorites`);
    },
  });

  if (!isAuthenticated) return null;

  const isLoading = saveMutation.isPending || deleteMutation.isPending;

  return (
    <motion.button
      whileTap={{ scale: 0.9 }}
      onClick={() => {
        if (isSaved && savedId) {
          deleteMutation.mutate(savedId);
        } else {
          saveMutation.mutate();
        }
      }}
      disabled={isLoading}
      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium transition-all ${
        isSaved
          ? 'bg-red-100 dark:bg-red-900/20 text-red-500 hover:bg-red-200 dark:hover:bg-red-900/30'
          : 'bg-white/20 text-white hover:bg-white/30'
      }`}
      aria-label={isSaved ? 'Remove from favorites' : 'Save to favorites'}
    >
      {isLoading ? (
        <Loader2 size={14} className="animate-spin" />
      ) : (
        <Heart size={14} className={isSaved ? 'fill-current' : ''} />
      )}
      {isSaved ? 'Saved' : 'Save'}
    </motion.button>
  );
};
