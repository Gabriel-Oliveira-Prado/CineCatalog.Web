import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export function useWatchlist() {
  const { user, isAuthenticated } = useAuth();
  return useQuery({
    queryKey: ['watchlist', user?.id],
    enabled: Boolean(isAuthenticated && user?.id),
    queryFn: async ({signal}) => (await api.get('/api/watchlist', {signal})).data,
  });
}
