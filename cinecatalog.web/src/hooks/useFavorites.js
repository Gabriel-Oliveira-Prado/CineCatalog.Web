import { useQuery } from '@tanstack/react-query';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export function useFavorites() {
  const { user, isAuthenticated } = useAuth();
  return useQuery({
    queryKey: ['favorites', user?.id],
    enabled: Boolean(isAuthenticated && user?.id),
    queryFn: async ({ signal }) => (await api.get('/api/Favorites', { signal })).data ?? [],
  });
}
