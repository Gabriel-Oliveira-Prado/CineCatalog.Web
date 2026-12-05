import { memo, useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { slugify } from '../../utils/slugify';
import styles from './MovieCard.module.css';

function MovieCard({ movie }) {
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [imageError, setImageError] = useState(false);
  const panel = useId();
  const visible = open || hovered;
  return (
    <article className={styles.card}
      onPointerEnter={e => { if (e.pointerType === 'mouse') setHovered(true); }}
      onPointerLeave={() => setHovered(false)}
      onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}
      onKeyDown={e => { if (e.key === 'Escape') { setOpen(false); setHovered(false); e.currentTarget.querySelector('button').focus(); } }}>
      <button type="button" className={styles.posterButton} aria-label={`Informações de ${movie.title}`}
        aria-controls={panel} aria-expanded={visible}
        onClick={() => { setOpen(!open); setHovered(false); }}>
        {movie.imageUrl && !imageError
          ? <img className={styles.poster} src={movie.imageUrl} alt={`Pôster do filme ${movie.title}`}
              loading="lazy" decoding="async" onError={() => setImageError(true)} />
          : <span className={styles.placeholder}>{movie.title}</span>}
        {movie.currentUserReviewRating > 0 && <span className={styles.reviewed}>Avaliado · {movie.currentUserReviewRating}/5</span>}
        <span aria-hidden="true" className={styles.toggle}>{visible ? '−' : '+'}</span>
      </button>
      <div id={panel} hidden={!visible} className={styles.panel}>
        <h3>{movie.title}</h3>
        <p><span>{movie.releaseYear}</span> · <span>{movie.durationMinutes} min</span></p>
        <p>{movie.director}</p>
        <p>{movie.genres?.slice(0, 2).map(g => g.name).join(' / ')}</p>
        {movie.averageRating > 0 && <p>Nota média {movie.averageRating.toFixed(1)}</p>}
        <Link to={`/filme/${movie.id}/${slugify(movie.title)}`}>Ver filme</Link>
      </div>
    </article>
  );
}

export default memo(MovieCard);
