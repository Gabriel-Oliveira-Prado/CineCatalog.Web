/** Exibe os cartazes da coleção escolhida e trata carregamento, falha e lista vazia. */
import { useScreenDirectory } from '../../context/ScreenDirectory';
import { Link, NavLink } from 'react-router-dom';
import { Heart, Bookmark, AlertCircle } from 'lucide-react';
import { useWatchlist } from '../../hooks/useWatchlist';
import { useFavorites } from '../../hooks/useFavorites';
import { Button } from '../../components/ui';
import MovieCard from '../../components/MovieCard/MovieCard';
import MovieCardSkeleton from '../../components/MovieCard/MovieCardSkeleton';
import styles from './Favorites.module.css';

function Watchlist() {
  const query = useWatchlist();
  return <Collection query={query} watchlist />;
}

function FavoriteMovies() {
  const query = useFavorites();
  return <Collection query={query} />;
}

function Collection({query, watchlist}) {
  const { data: movies = [], isLoading, isError, error, refetch } = query;
  const directory=useScreenDirectory();
  const Icon = watchlist ? Bookmark : Heart;

  return (
    <div className={`page-fade-in ${styles.container}`}>
      <header className={styles.headerSection}>
        <nav className={styles.listNav} aria-label="Coleções de filmes">
          {(!directory || directory.visible('/listas')) && <NavLink to="/listas">Listas personalizadas</NavLink>}
          {(!directory || directory.visible('/favoritos')) && <NavLink to="/favoritos">Favoritos</NavLink>}{(!directory || directory.visible('/quero-assistir')) && <NavLink to="/quero-assistir">Quero assistir</NavLink>}
        </nav>
        <h1 className={styles.title}>{watchlist ? 'Quero assistir' : 'Seus Favoritos'}</h1>
        <p className={styles.subtitle}>{watchlist ? 'Filmes que você guardou para ver depois.' : 'Os filmes que você marcou com um coração.'}</p>
      </header>

      {isLoading ? (
        <div className={styles.grid}>
          {[...Array(4)].map((_, i) => (
            <MovieCardSkeleton key={i} />
          ))}
        </div>
      ) : isError ? (
        <div className={styles.emptyContainer}>
          <AlertCircle size={48} style={{ color: 'var(--color-error)', marginBottom: '20px' }} />
          <h3 className={styles.emptyTitle}>Erro ao carregar a lista</h3>
          <p className={styles.emptyText}>{error?.message || 'Não foi possível buscar seus filmes.'}</p>
          <Button variant="primary" onClick={() => refetch()}>Tentar Novamente</Button>
        </div>
      ) : movies.length === 0 ? (
        <div className={styles.emptyContainer}>
          <Icon size={48} className={styles.emptyIcon} />
          <h3 className={styles.emptyTitle}>{watchlist ? 'Nenhum filme para ver depois' : 'Nenhum filme favoritado'}</h3>
          <p className={styles.emptyText}>
            {watchlist ? 'Na página de um filme, toque em “Quero assistir” para guardá-lo aqui.' : 'Explore o catálogo e adicione aos favoritos as produções que você mais gosta.'}
          </p>
          <Link className={styles.explore} to="/catalogo">Explorar filmes</Link>
        </div>
      ) : (
        <div className={styles.grid}>
          {movies.map((movie) => (
            <MovieCard key={movie.id} movie={movie} />
          ))}
        </div>
      )}
    </div>
  );
};

export default function Favorites({watchlist = false}) {
  return watchlist ? <Watchlist /> : <FavoriteMovies />;
}
