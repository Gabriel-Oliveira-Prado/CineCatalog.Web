import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '../../services/api';
import { Skeleton } from '../../components/ui';
import MovieCard from '../../components/MovieCard/MovieCard';
import styles from './Home.module.css';
import Featured from './Featured';
import { useAuth } from '../../context/AuthContext';
import MovieCardSkeleton from '../../components/MovieCard/MovieCardSkeleton';

const HIGHLIGHTS_PAGE_SIZE = 12;

const Home = () => {
  const { user, loading } = useAuth();

  // Busca os filmes populares em alta (trending) do TMDb para a seção Hero/Destaque
  const { data: trendingData } = useQuery({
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
  const rail = useRef(null);
  const scrollPosters = direction => rail.current?.scrollBy({ left: direction * rail.current.clientWidth * .85 });

  return (
    <div>
      {featuredMovies.length > 0 ? <Featured movies={featuredMovies} /> : (isLoading || loading) && (
        <section className={styles.featured} aria-label="Carregando destaques">
          <div className={styles.featuredCard}><Skeleton variant="text" width="35%" height="24px" /></div>
        </section>
      )}

      {/* Destaques / Lançamentos recentes */}
      <section className={styles.highlights}>
        <div className={styles.highlightsHeader}>
          <h2 className={styles.highlightsTitle}>Recém-chegados</h2>
          <div className={styles.railActions}>
            <Link to="/catalogo" className={styles.seeAllLink}>Ver catálogo completo</Link>
            {movies.length > 1 && <>
              <button className={styles.control} type="button" aria-label="Cartazes anteriores" onClick={() => scrollPosters(-1)}>‹</button>
              <button className={styles.control} type="button" aria-label="Próximos cartazes" onClick={() => scrollPosters(1)}>›</button>
            </>}
          </div>
        </div>

        {isLoading ? (
          <div className={styles.grid}>
            {[...Array(HIGHLIGHTS_PAGE_SIZE)].map((_, i) => (
              <MovieCardSkeleton key={i} />
            ))}
          </div>
        ) : isError ? (
          <div className={styles.statusContainer}>

            <p className={styles.statusText}>{error?.message || 'Não foi possível carregar os filmes em destaque.'}</p>
          </div>
        ) : movies.length === 0 ? (
          <div className={styles.statusContainer}>

            <p className={styles.statusText}>Nenhum filme cadastrado no catálogo ainda.</p>
          </div>
        ) : (
          <div ref={rail} className={styles.grid}>
            {movies.map((movie) => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default Home;
