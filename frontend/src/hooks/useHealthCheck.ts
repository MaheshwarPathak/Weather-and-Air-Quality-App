import { useQuery } from '@tanstack/react-query';
import axios from 'axios';

interface HealthStatus {
  apiReachable: boolean;
  apiKeyConfigured: boolean;
  dbConnected: boolean;
}

export const useHealthCheck = (): HealthStatus => {
  const { data } = useQuery({
    queryKey: ['health-check'],
    queryFn: async (): Promise<HealthStatus> => {
      try {
        // Check if backend is reachable
        await axios.get('/api/v1/../health', { timeout: 3000 });

        // Check if weather API key works by doing a minimal search
        try {
          await axios.get('/api/v1/weather/search?q=London', { timeout: 5000 });
          return { apiReachable: true, apiKeyConfigured: true, dbConnected: true };
        } catch (err) {
          const error = err as { response?: { status?: number; data?: { message?: string } } };
          const msg = error.response?.data?.message || '';
          const apiKeyConfigured = !msg.toLowerCase().includes('api key') && error.response?.status !== 503;
          const dbConnected = !msg.toLowerCase().includes('database');
          return { apiReachable: true, apiKeyConfigured, dbConnected };
        }
      } catch {
        return { apiReachable: false, apiKeyConfigured: false, dbConnected: false };
      }
    },
    staleTime: 60 * 1000,
    retry: false,
  });

  return data ?? { apiReachable: true, apiKeyConfigured: true, dbConnected: true };
};
