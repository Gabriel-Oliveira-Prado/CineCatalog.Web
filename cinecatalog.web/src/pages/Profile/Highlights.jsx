import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { Button } from '../../components/ui';
import { useFavorites } from '../../hooks/useFavorites';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import MovieCard from '../../components/MovieCard/MovieCard';
import profile from './SocialProfile.module.css';
import styles from '../Community/Community.module.css';

function Choose({ films, close }) {
  const { user } = useAuth();
  const favorites = useFavorites();
  const client = useQueryClient();
  const [ids, setIds] = useState(films.map(m => m.id));
  const save = useMutation({
    mutationFn: () => api.put('/api/me/highlights', { movieIds:ids }),
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey:['social-profile',user.id] });
      toast.success('Destaques atualizados.');
      close();
    },
    onError:e => toast.error(e.message),
  });
  return <>
    <h2>Escolher destaques · {ids.length}/4</h2>
    <p>Selecione até quatro favoritos na ordem em que devem aparecer.</p>
    {favorites.isLoading ? <p role="status">Carregando favoritos…</p> :
      favorites.isError ? <Button onClick={() => favorites.refetch()}>Tentar novamente</Button> :
      !favorites.data?.length ? <Link to="/catalogo">Explore o catálogo e favorite um filme.</Link> :
      <div className={styles.choices}>
        {favorites.data.map(m => {
          const pos = ids.indexOf(m.id);
          return <button type="button" key={m.id} aria-pressed={pos >= 0} disabled={save.isPending || (pos < 0 && ids.length >= 4)}
            onClick={() => setIds(pos >= 0 ? ids.filter(id => id !== m.id) : [...ids, m.id])}>
            <img src={m.imageUrl} alt=""/>{pos >= 0 && <b>{pos + 1}</b>}{m.title}
          </button>;
        })}
      </div>}
    <div className={styles.line}>
      <Button disabled={!favorites.data?.length || save.isPending} onClick={() => save.mutate()}>Salvar destaques</Button>
      <Button variant="cancel" onClick={close}>Cancelar</Button>
    </div>
  </>;
}

// A API omite os destaques privados de qualquer outra pessoa.
export default function Highlights({ films, editable, privateFavorites, favorites, page, setPage }) {
  const dialog = useRef(null);
  const [open, setOpen] = useState(false);
  const [all, setAll] = useState(false);
  if (!editable && !films.length && !favorites?.totalCount) return null;
  const expanded = all || !films.length;
  const items = expanded ? favorites?.items ?? [] : films;
  return <section className={styles.highlights} aria-label="Favoritos em destaque">
    <div className={styles.between}>
      <h2>{expanded && favorites?.totalCount ? 'Favoritos' : 'Favoritos em destaque'}</h2>
      <div className={styles.line}>
        {films.length > 0 && favorites?.totalCount > films.length &&
          <Button size="sm" variant="secondary" aria-expanded={all} onClick={() => { setPage(1);setAll(!all); }}>
            {all ? 'Ver destaques' : 'Ver todos (' + favorites.totalCount + ')'}
          </Button>}
      {editable && <Button size="sm" variant="secondary" onClick={() => { setOpen(true); dialog.current.showModal(); }}>
        {films.length ? 'Editar destaques' : 'Escolher destaques'}
      </Button>}
      </div>
    </div>
    {editable && privateFavorites && <p>Só você vê seus destaques. <Link to="/preferencias">Alterar visibilidade</Link></p>}
    {items.length > 0 && <ul className={profile.posters}>{items.map(m =>
      <li key={m.id}><MovieCard movie={m}/></li>)}</ul>}
    {expanded && (page>1 || favorites?.hasNextPage) &&
      <nav aria-label="Páginas de favoritos" className={styles.line}>
        <Button size="sm" disabled={page===1} onClick={()=>setPage(page-1)}>Anterior</Button>
        Página {page}
        <Button size="sm" disabled={!favorites?.hasNextPage} onClick={()=>setPage(page+1)}>Próxima</Button>
      </nav>}
    {editable && <dialog className={styles.dialog} ref={dialog} aria-label="Escolher destaques" onClose={() => setOpen(false)}>
      {open && <Choose films={films} close={() => dialog.current.close()}/>}
    </dialog>}
  </section>;
}
