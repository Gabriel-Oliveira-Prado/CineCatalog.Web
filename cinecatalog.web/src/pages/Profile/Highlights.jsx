import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { Button } from '../../components/ui';
import { useFavorites } from '../../hooks/useFavorites';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { slugify } from '../../utils/slugify';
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
export default function Highlights({ films, editable, privateFavorites }) {
  const dialog = useRef(null);
  const [open, setOpen] = useState(false);
  if (!editable && !films.length) return null;
  return <section className={styles.highlights} aria-label="Favoritos em destaque">
    <div className={styles.between}>
      <h2>Favoritos em destaque</h2>
      {editable && <Button size="sm" variant="secondary" onClick={() => { setOpen(true); dialog.current.showModal(); }}>
        {films.length ? 'Editar destaques' : 'Escolher destaques'}
      </Button>}
    </div>
    {editable && privateFavorites && <p>Só você vê seus destaques. <Link to="/preferencias">Alterar visibilidade</Link></p>}
    {films.length > 0 && <div className={styles.four}>{films.map(m =>
      <Link key={m.id} to={'/filme/'+m.id+'/'+slugify(m.title)} title={m.title}>
        {m.imageUrl ? <img alt={m.title} src={m.imageUrl}/> : m.title}
      </Link>)}</div>}
    {editable && <dialog className={styles.dialog} ref={dialog} aria-label="Escolher destaques" onClose={() => setOpen(false)}>
      {open && <Choose films={films} close={() => dialog.current.close()}/>}
    </dialog>}
  </section>;
}
