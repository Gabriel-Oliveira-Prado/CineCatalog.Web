/** Carrega a lista privada Quero assistir apenas quando a sessão tem acesso. */
import { useScreenDirectory } from '../context/ScreenDirectory';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export function useWatchlist() {
  const directory=useScreenDirectory();
  const { user, isAuthenticated } = useAuth();
  return useQuery({
    queryKey: ['watchlist', user?.id],
    enabled: Boolean(isAuthenticated && user?.id && (!directory || directory.find("/quero-assistir")?.allowed)),
    queryFn: async ({signal}) => (await api.get('/api/watchlist', {signal})).data,
  });
}
