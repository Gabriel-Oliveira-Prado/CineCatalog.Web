/** Combina destaques, novidades, filmes em alta e favoritos disponíveis na sessão. */
import { useScreenDirectory } from '../../context/ScreenDirectory';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../../services/api';
import { Skeleton } from '../../components/ui';
import MovieShelf from './MovieShelf';
import styles from './Home.module.css';
import Featured from './Featured';
import ErrorPage from '../NotFound/NotFound';
import { useAuth } from '../../context/AuthContext';
import { useFavorites } from '../../hooks/useFavorites';

const HIGHLIGHTS_PAGE_SIZE = 12;

const Home = () => {
  const { user, loading } = useAuth();
  const directory=useScreenDirectory();
  const { data: favorites } = useFavorites();
  const { data: picks } = useQuery({
    queryKey: ['recommendations', user?.id],
    enabled: !loading && Boolean(user?.id),
    queryFn: async ({ signal }) => (await api.get('/api/Movies/recommendations', { signal })).data,
    gcTime: 0, retry: false,
  });

  // Busca os filmes populares em alta (trending) do TMDb para a seção Hero/Destaque
  const { data: trendingData, isLoading: trendingLoading, isError: trendingError } = useQuery({
    queryKey: ['movies', 'home-trending'],
    queryFn: async () => {
      const response = await api.get('/api/Movies/trending');
      return response.data;
    },
    staleTime: 1000 * 60 * 30, // 30 minutos de cache
  });

  // Busca os filmes mais recentes cadastrados no catálogo (sem repetição, direto da API paginada)
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['movies', 'home-highlights', user?.id],
    enabled: !loading,
    queryFn: async () => {
      const response = await api.get('/api/Movies', {
        params: {
          PageNumber: 1,
          PageSize: HIGHLIGHTS_PAGE_SIZE,
          SortBy: 'createdat',
          IsDescending: true,
        },
      });
      return response.data;
    },
  });

  const movies = data?.items || [];
  const featuredMovies = trendingData?.length ? trendingData : movies.slice(0, 5);
  const [grid, setGrid] = useState(false);
  if (isError && trendingError && !featuredMovies.length) return <ErrorPage status={error?.status ?? 503}/>;

  return (
    <div>
      {featuredMovies.length > 0 ? <Featured movies={featuredMovies} /> : (isLoading || loading || trendingLoading) && (
        <section className={styles.featured} aria-label="Carregando destaques">
          <div className={styles.featuredCard}><Skeleton variant="text" width="35%" height="24px" /></div>
        </section>
      )}

      <MovieShelf title="Recém-chegados" movies={movies} loading={isLoading || loading} grid={grid}
        toggleGrid={() => setGrid(value => !value)}
        message={isError ? error?.message || 'Não foi possível carregar os filmes.' : 'Nenhum filme cadastrado ainda.'} />
      <MovieShelf title="Em alta" movies={trendingData ?? []} loading={trendingLoading} grid={grid}
        message={trendingError ? 'Não foi possível carregar os filmes em alta.' : 'Nenhum filme em alta no momento.'} />
      {user && Array.isArray(picks) && picks.length > 0 && (
        <MovieShelf title="Para você" movies={picks} grid={grid} />
      )}
      {user && (!directory || directory.visible("/favoritos")) && favorites?.length > 0 && (
        <MovieShelf title="Seus favoritos" movies={favorites} grid={grid} />
      )}
    </div>
  );
};

export default Home;
