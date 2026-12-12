/** Consulta os favoritos da conta atual sem misturar o cache de usuários diferentes. */
import { useScreenDirectory } from '../context/ScreenDirectory';
import { useQuery } from '@tanstack/react-query';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export function useFavorites() {
  const directory=useScreenDirectory();
  const { user, isAuthenticated } = useAuth();
  return useQuery({
    queryKey: ['favorites', user?.id],
    enabled: Boolean(isAuthenticated && user?.id && (!directory || directory.find("/favoritos")?.allowed)),
    queryFn: async ({ signal }) => (await api.get('/api/Favorites', { signal })).data ?? [],
  });
}
