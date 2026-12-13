import { useId, useRef } from 'react';
import { Link } from 'react-router-dom';
import MovieCard from '../../components/MovieCard/MovieCard';
import MovieCardSkeleton from '../../components/MovieCard/MovieCardSkeleton';
import styles from './Home.module.css';
import { useRailDrag } from '../../hooks/useRailDrag';

export default function MovieShelf({ title, movies, loading, message, grid, toggleGrid }) {
  const label = useId();
  const rail = useRef(null);
  const scroll = direction => rail.current?.scrollBy({ left: direction * rail.current.clientWidth * .85 });
  const drag = useRailDrag(rail);
  return (
    <section className={styles.highlights} aria-labelledby={label}>
      <div className={styles.highlightsHeader}>
        <h2 id={label} className={styles.highlightsTitle}>{title}</h2>
        <div className={styles.railActions}>
          {toggleGrid && <>
            <Link to="/catalogo" className={styles.seeAllLink}>Ver catálogo completo</Link>
            <button className={styles.viewToggle} type="button" aria-pressed={grid}
              onClick={toggleGrid}>{grid ? 'Ver em fileiras' : 'Ver em grade'}</button>
          </>}
          {!grid && movies.length > 1 && <>
            <button className={styles.control} type="button" aria-label={`Cartazes anteriores: ${title}`} onClick={() => scroll(-1)}>‹</button>
            <button className={styles.control} type="button" aria-label={`Próximos cartazes: ${title}`} onClick={() => scroll(1)}>›</button>
          </>}
        </div>
      </div>
      {loading || movies.length ? (
        <div {...(grid ? {} : drag)} className={grid ? styles.verticalGrid : styles.grid} aria-busy={loading}>
          {loading ? Array.from({ length: 12 }, (_, i) => <MovieCardSkeleton key={i} />)
            : movies.map(movie => <MovieCard key={movie.id} movie={movie} />)}
        </div>
      ) : <p className={styles.statusContainer}>{message}</p>}
    </section>
  );
}
