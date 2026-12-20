import { useEffect, useId, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { useDebounce } from '../../hooks/useDebounce';
import api from '../../services/api';
import { slugify } from '../../utils/slugify';
import styles from './SiteNavigation.module.css';

// A tecla Enter mantém a busca completa, a menos que uma sugestão esteja selecionada.
export default function FilmSearch({ initial, remember = false }) {
  const [term, setTerm] = useState(initial);
  const [mobile, setMobile] = useState(false);
  const [editing, setEditing] = useState(false);
  const [items, setItems] = useState([]);
  const [feedback, setFeedback] = useState('');
  const [active, setActive] = useState(-1);
  const input = useRef(null);
  const toggle = useRef(null);
  const navigate = useNavigate();
  const list = useId();
  const query = useDebounce(term.trim(), 220);
  const open = editing && term.trim() === query && query.length >= 2 && items.length > 0;

  useEffect(() => { if (mobile) input.current?.focus(); }, [mobile]);
  useEffect(() => {
    if (!editing || query.length < 2 || query !== term.trim()) return;
    const controller = new AbortController();
    api.get('/api/Movies/suggestions', { params: { q: query }, signal: controller.signal })
      .then(({ data }) => {
        if (controller.signal.aborted) return;
        const options = Array.isArray(data) ? data.slice(0, 6) : [];
        setItems(options);
        setFeedback(options.length ? '' : 'Sem sugestões. Busque no catálogo.');
      })
      .catch(() => { if (!controller.signal.aborted) setFeedback('Sugestões indisponíveis. Busque no catálogo.'); });
    return () => controller.abort();
  }, [editing, query, term]);

  function close() {
    setEditing(false);
    setActive(-1);
    setMobile(false);
  }
  function choose(movie) {
    if (remember && term.trim().length >= 2)
      api.post('/api/me/searches',{term:term.trim()}).catch(() => {});
    close();
    navigate('/filme/' + movie.id.replace(/^external-/, 'externo/') + '/' + slugify(movie.title));
  }
  function keys(e) {
    if (e.key === 'Escape') {
      close();
      if (mobile) toggle.current?.focus();
    } else if (open && ['ArrowDown', 'ArrowUp'].includes(e.key)) {
      e.preventDefault();
      const next = e.key === 'ArrowDown' ? (active + 1) % items.length :
        (active <= 0 ? items.length - 1 : active - 1);
      setActive(next);
      document.getElementById(list + '-' + next)?.scrollIntoView?.({ block:'nearest' });
    }
  }

  return <>
    <form role="search" aria-label="Pesquisa de filmes" className={`${styles.search} ${mobile ? styles.openSearch : ''}`}
      onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget) && e.relatedTarget !== toggle.current) close(); }}
      onKeyDown={keys} onSubmit={e => {
        e.preventDefault();
        if (open && active >= 0) return choose(items[active]);
        close();
        navigate('/catalogo' + (term.trim() ? '?' + new URLSearchParams({ q:term.trim() }) : ''));
      }}>
      <input ref={input} type="search" role="combobox" aria-label="Pesquisar filmes" placeholder="Pesquisar filmes"
        aria-autocomplete="list" aria-controls={open ? list : undefined} autoComplete="off" aria-expanded={open}
        aria-activedescendant={open && active >= 0 ? list + '-' + active : undefined}
        maxLength={200} value={term} onFocus={() => setEditing(true)}
        onChange={e => {
          setTerm(e.target.value); setEditing(true); setActive(-1); setItems([]);
          setFeedback(e.target.value.trim().length >= 2 ? 'Buscando…' : '');
        }} />
      <button aria-label="Buscar filmes"><Search size={18}/></button>
      {editing && feedback && !open && <p className={styles.suggestions + ' ' + styles.searchStatus} role="status">{feedback}</p>}
      {open && <ul className={styles.suggestions} id={list} role="listbox" aria-label="Filmes sugeridos">
        {items.map((movie, index) => <li key={movie.id} id={list + '-' + index} role="option"
          aria-selected={active === index} onMouseDown={e => e.preventDefault()} onClick={() => choose(movie)}>
          {movie.imageUrl ? <img src={movie.imageUrl} alt="" width="42" height="63" /> : <span/>}
          <div><strong>{movie.title}</strong><small>{movie.releaseYear || 'Sem data'}</small></div>
        </li>)}
      </ul>}
    </form>
    <button type="button" ref={toggle} className={`${styles.icon} ${styles.mobile}`} aria-expanded={mobile}
      aria-label={mobile ? 'Fechar pesquisa' : 'Abrir pesquisa'} onClick={() => mobile ? close() : setMobile(true)}>
      {mobile ? <X/> : <Search/>}
    </button>
  </>;
}
