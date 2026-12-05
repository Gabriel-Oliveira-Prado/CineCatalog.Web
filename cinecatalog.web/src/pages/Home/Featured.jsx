import { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { slugify } from '../../utils/slugify';
import styles from './Home.module.css';

export default function Featured({ movies }) {
  const [index, setIndex] = useState(0);
  const [hover, setHover] = useState(false);
  const [open, setOpen] = useState(false);
  const [focused, setFocused] = useState(false);
  const [paused, setPaused] = useState(() => Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches));
  const reveal = useRef(null);
  const panel = useId();
  const count = movies.length;
  const active = index % count;
  const movie = movies[active];
  const visible = open || hover;
  const art = movie.backdropUrl || movie.imageUrl;

  useEffect(() => {
    if (count < 2 || paused || hover || open || focused) return;
    const timer = window.setInterval(() => setIndex(i => (i + 1) % count), 7000);
    return () => window.clearInterval(timer);
  }, [count, paused, hover, open, focused]);

  function step(offset) {
    setIndex(i => (i + offset + count) % count);
    setOpen(false);
  }
  return (
    <section aria-label="Filmes em destaque" className={styles.featured}>
      <article className={`${styles.featuredCard} ${visible ? styles.revealed : ''}`}
        onPointerEnter={e => { if (e.pointerType === 'mouse') setHover(true); }}
        onPointerLeave={() => setHover(false)}
        onFocus={() => setFocused(true)}
        onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) { setFocused(false); setOpen(false); } }}
        onKeyDown={e => { if (e.key === 'Escape') { setHover(false); setOpen(false); reveal.current.focus(); } }}>
        {art && <img className={styles.featuredBackground} src={art} alt="" decoding="async" />}
        <div className={styles.shade} />
        <button ref={reveal} type="button" className={styles.reveal} aria-expanded={visible} aria-controls={panel}
          aria-label={`${visible ? 'Ocultar' : 'Mostrar'} informações de ${movie.title}`}
          onClick={() => { setOpen(!visible); setHover(false); }}>
          <span>{visible ? 'Ocultar informações' : 'Sobre o filme'}</span>
        </button>
        {!art && !visible && <h1 className={styles.featuredContent}>{movie.title}</h1>}
        <div id={panel} hidden={!visible} className={styles.featuredContent}>
          <p className={styles.featuredMeta}>{[movie.releaseYear, movie.durationMinutes > 0 && `${movie.durationMinutes} min`].filter(Boolean).join(' · ')}</p>
          <h1 className={styles.featuredMovieTitle}>{movie.title}</h1>
          {movie.description && <p className={styles.featuredDescription}>{movie.description}</p>}
          <Link className={styles.details} onFocus={() => setOpen(true)} to={`/filme/${movie.id}/${slugify(movie.title)}`}>Ver detalhes do filme</Link>
        </div>
        {count > 1 && <div className={styles.controls} role="group" aria-label="Controles do destaque">
          <button className={styles.control} type="button" aria-label="Filme anterior" onClick={() => step(-1)}>‹</button>
          <span className={styles.count}>{active + 1} / {count}</span>
          <button className={styles.control} type="button" aria-label="Próximo filme" onClick={() => step(1)}>›</button>
          <button className={styles.control} type="button" aria-label={paused ? 'Retomar carrossel' : 'Pausar carrossel'} onClick={() => setPaused(!paused)}>{paused ? '▷' : 'Ⅱ'}</button>
        </div>}
      </article>
    </section>
  );
}
