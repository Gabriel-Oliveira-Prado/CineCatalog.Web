import { useId, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Grid2X2, GalleryHorizontalEnd } from 'lucide-react';
import MovieCard from '../../components/MovieCard/MovieCard';
import MovieCardSkeleton from '../../components/MovieCard/MovieCardSkeleton';
import styles from './Home.module.css';
import useEmblaCarousel from 'embla-carousel-react';

export default function MovieShelf({ title, movies, loading, message, grid, toggleGrid }) {
  const label = useId();
  const [viewport, carousel] = useEmblaCarousel({
    active: !grid && !loading && typeof window.matchMedia === 'function',
    align: 'start', slidesToScroll: 'auto', dragFree: true, containScroll: 'trimSnaps',
    duration: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 0 : 22,
  });
  useEffect(() => {
    if (!carousel || grid || loading) return;
    const node = carousel.rootNode();
    function wheel(event) {
      if (event.ctrlKey || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      const forward = event.deltaY > 0;
      if (forward ? carousel.canScrollNext() : carousel.canScrollPrev()) {
        event.preventDefault();
        if (forward) carousel.scrollNext(); else carousel.scrollPrev();
      }
    }
    node.addEventListener('wheel', wheel, { passive: false });
    return () => node.removeEventListener('wheel', wheel);
  }, [carousel, grid, loading]);
  const viewLabel = grid ? 'Ver em fileiras' : 'Ver em grade';
  return (
    <section className={styles.highlights} aria-labelledby={label}>
      <div className={styles.highlightsHeader}>
        <h2 id={label} className={styles.highlightsTitle}>{title}</h2>
        <div className={styles.railActions}>
          {toggleGrid && <>
            <Link to="/catalogo" className={styles.seeAllLink}>Ver catálogo completo</Link>
            <button className={styles.viewToggle} type="button" aria-pressed={grid}
              aria-label={viewLabel} title={viewLabel} onClick={toggleGrid}>
              {grid ? <GalleryHorizontalEnd size={20} aria-hidden="true" /> : <Grid2X2 size={20} aria-hidden="true" />}
            </button>
          </>}
          {!grid && movies.length > 1 && <>
            <button className={styles.control} type="button" aria-label={`Cartazes anteriores: ${title}`} onClick={() => carousel?.scrollPrev()}>‹</button>
            <button className={styles.control} type="button" aria-label={`Próximos cartazes: ${title}`} onClick={() => carousel?.scrollNext()}>›</button>
          </>}
        </div>
      </div>
      {loading || movies.length ? (
        <div ref={grid || loading || !window.matchMedia ? null : viewport} className={grid ? undefined : styles.viewport} aria-busy={loading}>
          <div className={grid ? styles.verticalGrid : styles.grid}>
          {loading ? Array.from({ length: 12 }, (_, i) => <MovieCardSkeleton key={i} />)
            : movies.map(movie => <MovieCard key={movie.id} movie={movie} />)}
          </div>
        </div>
      ) : <p className={styles.statusContainer}>{message}</p>}
    </section>
  );
}
