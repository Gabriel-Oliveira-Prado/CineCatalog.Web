/** Apresenta um filme como cartaz com ações adequadas ao dispositivo. */
import { memo, useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { slugify } from '../../utils/slugify';
import { useDesktopPointer } from '../../hooks/useDesktopPointer';
import styles from './MovieCard.module.css';

import RatingBadge from './RatingBadge';

function MovieCard({ movie }) {
  const poster = movie.imageUrl;
  const responsive = /^https:\/\/image\.tmdb\.org\/t\/p\/(?:w500|original)\//.test(poster);
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [imageError, setImageError] = useState(false);
  const panel = useId();
  const ratingId = useId();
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
              srcSet={responsive ? [185,342,500].map(w => poster.replace(/\/p\/(w500|original)\//,'/p/w'+w+'/')+' '+w+'w').join(', ') : undefined}
              sizes={responsive ? '(max-width: 540px) 43vw, (max-width: 1024px) 25vw, 245px' : undefined}
              loading="lazy" decoding="async" onError={() => setImageError(true)} />
          : <span className={styles.placeholder}>{movie.title}</span>}
        {movie.currentUserReviewRating > 0 && <span className={styles.reviewed}>Avaliado · {movie.currentUserReviewRating}/5</span>}
      </Trigger>
      <RatingBadge value={movie.averageRating} id={ratingId}/>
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
