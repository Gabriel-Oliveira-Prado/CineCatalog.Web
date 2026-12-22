/** Controla o carrossel e a revelação da ficha do destaque por mouse, toque ou teclado. */
import { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Info } from 'lucide-react';
import WatchlistButton from '../MovieDetails/WatchlistButton';
import { slugify } from '../../utils/slugify';
import { useDesktopPointer } from '../../hooks/useDesktopPointer';
import styles from './Home.module.css';
import { ArtPlaceholder } from './FeaturedSkeleton';
import { featuredFocus, fitArtwork } from './featuredFocus';

function FeaturedArt({ art, poster, crossOrigin, onFailure }) {
  const [ready, setReady] = useState(false);
  const image = useRef(null);
  useEffect(() => {
    const element = image.current;
    const frame = element.closest('article');
    let revision = 0;
    let timer;
    function position() {
      const current = ++revision;
      const src = element.currentSrc;
      if (!element.naturalWidth || !frame.clientWidth || !frame.clientHeight) return;
      const fit = fitArtwork(frame.clientWidth, frame.clientHeight, element.naturalWidth, element.naturalHeight);
      element.style.width = fit.width * 100 + '%';
      element.style.height = fit.height * 100 + '%';
      element.dataset.fade = fit.width < 1 ? 'sides' : fit.height < 1 ? 'ends' : '';
      featuredFocus(element).catch(() => '').then(focus => {
        if (current === revision && src === element.currentSrc) element.style.objectPosition = focus;
      });
    }
    element.addEventListener('load', position);
    if (element.complete && element.naturalWidth) position();
    const resize = window.ResizeObserver && new ResizeObserver(() => {
      clearTimeout(timer);
      timer = setTimeout(position, 150);
    });
    resize?.observe(frame);
    return () => {
      revision++;
      clearTimeout(timer);
      resize?.disconnect();
      element.removeEventListener('load', position);
    };
  }, []);
  return <>
    {!ready && <ArtPlaceholder/>}
    <picture>
      {poster && <source media="(max-width: 700px) and (orientation: portrait)" srcSet={poster} />}
      <img ref={image} className={styles.featuredBackground} crossOrigin={crossOrigin} src={art} alt="" decoding="async" fetchPriority="high"
        onLoad={() => setReady(true)} onError={onFailure}/>
    </picture>
  </>;
}

export default function Featured({ movies, signedIn = false, showList = true }) {
  const [index, setIndex] = useState(0);
  const [hover, setHover] = useState(false);
  const [open, setOpen] = useState(false);
  const [focused, setFocused] = useState(false);
  const [paused, setPaused] = useState(() => Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches));
  const reveal = useRef(null);
  const controls = useRef(null);
  const panel = useId();
  const count = movies.length;
  const active = index % count;
  const movie = movies[active];
  const desktop = useDesktopPointer();
  const visible = open || hover;
  const target = `/filme/${movie.id}/${slugify(movie.title)}`;
  const [failed, setFailed] = useState({});
  const poster = !failed[movie.imageUrl] && movie.imageUrl;
  const backdrop = !failed[movie.backdropUrl] && movie.backdropUrl;
  const art = backdrop || poster;
  // Se o servidor não permite leitura pelo canvas, mantenha a imagem com o recorte do CSS.
  const [plainImages, setPlainImages] = useState({});
  const crossOrigin = plainImages[art] ? undefined : 'anonymous';

  useEffect(() => {
    if (count < 2 || paused || hover || open || focused) return;
    const timer = window.setInterval(() => setIndex(i => (i + 1) % count), 7000);
    return () => window.clearInterval(timer);
  }, [count, paused, hover, open, focused]);

  function step(offset) {
    setIndex(i => (i + offset + count) % count);
    setOpen(false);
    setHover(false);
  }
  return (
    <section aria-label="Filmes em destaque" className={styles.featured}>
      {art && <div aria-hidden="true" className={styles.ambient}><picture>
        {poster && <source media="(max-width:700px) and (orientation:portrait)" srcSet={poster}/>}
        <img crossOrigin={crossOrigin} src={art} alt="" decoding="async"/>
      </picture></div>}
      <article className={`${styles.featuredCard} ${visible ? styles.revealed : ''}`}
        onPointerOver={e => { if (desktop && e.pointerType === 'mouse') setHover(!controls.current?.contains(e.target)); }}
        onPointerLeave={() => setHover(false)}
        onFocus={() => setFocused(true)}
        onBlur={e => {
          if (e.currentTarget.contains(e.relatedTarget)) return;
          setFocused(false);
          // Desabilitar o botão durante o salvamento tira o foco no celular.
          if (desktop || e.relatedTarget) setOpen(false);
        }}
        onKeyDown={e => { if (e.key === 'Escape' && visible) { reveal.current.focus(); setHover(false); setOpen(false); } }}>
        {art && <FeaturedArt key={JSON.stringify([art,poster,crossOrigin])} art={art} poster={poster} crossOrigin={crossOrigin}
          onFailure={e => {
            if (crossOrigin) { setPlainImages(previous => ({...previous, [art]: true})); return; }
            const current = e.currentTarget.currentSrc || e.currentTarget.src;
            const failedUrl = [poster, backdrop].find(url => url && new URL(url, document.baseURI).href === current);
            setFailed(previous => ({...previous, [failedUrl || art]: true}));
          }}/>}

        <div className={styles.shade} />
        {desktop ? <Link ref={reveal} to={target} className={styles.reveal} onFocus={() => setOpen(true)} aria-label={`Ver ${movie.title}`} /> :
        <button ref={reveal} type="button" className={styles.reveal} aria-expanded={visible} aria-controls={panel}
          aria-label={`${visible ? 'Ocultar' : 'Mostrar'} informações de ${movie.title}`}
          onClick={() => { setOpen(!visible); setHover(false); }}>
          <span>{visible ? 'Ocultar informações' : 'Sobre o filme'}</span>
        </button>}
        {!art && !visible && <h1 className={styles.featuredContent}>{movie.title}</h1>}
        <div id={panel} hidden={!visible} className={styles.featuredContent}>
          <p className={styles.featuredMeta}>{[movie.releaseYear, movie.durationMinutes > 0 && `${movie.durationMinutes} min`, ...(movie.genres ?? []).map(g => g.name)].filter(Boolean).join(' · ')}</p>
          <h1 className={styles.featuredMovieTitle}>{movie.title}</h1>
          {movie.description && <p className={styles.featuredDescription}>{movie.description}</p>}
          <div className={styles.heroActions} onFocus={() => setOpen(true)}>
            <Link to={target}>
              <Info aria-hidden="true" strokeWidth={1.7}/>Ver detalhes
            </Link>
            {showList && (signedIn ? <WatchlistButton movieId={movie.id} featured/> :
              <Link to="/login" state={{from:{pathname:target}}} title="Entre para salvar em Quero assistir">
                <Bookmark aria-hidden="true" strokeWidth={1.5}/>Adicionar à lista
              </Link>)}
          </div>
        </div>
        {count > 1 && <div ref={controls} className={styles.controls} role="group" aria-label="Controles do destaque" onFocus={() => setOpen(false)}>
          <button className={styles.control} type="button" aria-label="Filme anterior" onClick={() => step(-1)}>‹</button>
          <span className={styles.count}>{active + 1} / {count}</span>
          <button className={styles.control} type="button" aria-label="Próximo filme" onClick={() => step(1)}>›</button>
          <button className={styles.control} type="button" aria-label={paused ? 'Retomar carrossel' : 'Pausar carrossel'} onClick={() => setPaused(!paused)}>{paused ? '▷' : 'Ⅱ'}</button>
        </div>}
      </article>
    </section>
  );
}
