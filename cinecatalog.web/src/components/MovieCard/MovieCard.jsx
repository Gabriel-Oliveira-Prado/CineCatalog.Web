/** Apresenta um filme como cartaz com ações adequadas ao dispositivo. */
import { memo, useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { slugify } from '../../utils/slugify';
import { useDesktopPointer } from '../../hooks/useDesktopPointer';
import styles from './MovieCard.module.css';

const formatRating = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

function MovieCard({ movie }) {
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [imageError, setImageError] = useState(false);
  const panel = useId();
  const ratingId = useId();
  const rated = movie.averageRating > 0;
  const rating = rated ? formatRating.format(movie.averageRating) : 'N/A';
  const ratingLabel = rated ? `Nota média: ${rating} de 5` : 'Sem avaliações';
  const visible = open || hovered;
  const desktop = useDesktopPointer();
  const target = `/filme/${movie.id}/${slugify(movie.title)}`;
  const Trigger = desktop ? Link : 'button';
  const triggerProps = desktop
    ? { to: target, 'aria-label': `Ver ${movie.title}`, onFocus: () => setOpen(true) }
    : { type: 'button', 'aria-label': `Informações de ${movie.title}`, 'aria-controls': panel,
        'aria-expanded': visible, onClick: () => { setOpen(!visible); setHovered(false); } };
  return (
    <article className={styles.card}
      onPointerEnter={e => { if (e.pointerType === 'mouse') setHovered(true); }}
      onPointerLeave={() => setHovered(false)}
      onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}
      onKeyDown={e => { if (e.key === 'Escape') { e.currentTarget.querySelector('a,button').focus(); setOpen(false); setHovered(false); } }}>
      <Trigger {...triggerProps} aria-describedby={ratingId} className={styles.posterButton}>
        {movie.imageUrl && !imageError
          ? <img className={styles.poster} src={movie.imageUrl} alt={`Pôster do filme ${movie.title}`}
              loading="lazy" decoding="async" onError={() => setImageError(true)} />
          : <span className={styles.placeholder}>{movie.title}</span>}
        {movie.currentUserReviewRating > 0 && <span className={styles.reviewed}>Avaliado · {movie.currentUserReviewRating}/5</span>}
      </Trigger>
      <span id={ratingId} className={styles.ratingBadge} role="img" aria-label={ratingLabel} title={ratingLabel}>
        <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" fill={rated ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
          <path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.9-6.2-3.3-6.2 3.3 1.2-6.9-5-4.9 6.9-1z" />
        </svg>
        {rating}
      </span>
      <div id={panel} hidden={!visible} className={styles.panel}>
        <h3>{movie.title}</h3>
        {movie.releaseYear > 0 && <p>{movie.releaseYear}</p>}
        {movie.genres?.length > 0 && <p>{movie.genres.map(genre => genre.name).join(' · ')}</p>}
        {!desktop && <Link to={target} onFocus={() => setOpen(true)}>Ver filme</Link>}
      </div>
    </article>
  );
}

export default memo(MovieCard);
