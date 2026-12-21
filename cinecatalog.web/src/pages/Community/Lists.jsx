import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { ChevronDown, ListPlus, X, Pencil, Trash2, Globe, LockKeyhole } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { Button, Skeleton } from '../../components/ui';
import MovieCard from '../../components/MovieCard/MovieCard';
import api from '../../services/api';
import { confirmAction } from '../../utils/confirmAction';
import styles from './Community.module.css';
import PersonalPage from '../../components/PersonalPage/PersonalPage';
import library from '../Favorites/Favorites.module.css';
import ui from './Lists.module.css';
import ListOrder from './ListOrder';

const path = '/api/me/lists';
function useLists() {
  const { user } = useAuth();
  const client = useQueryClient();
  const queryKey = ['personal-lists', user.id];
  const query = useQuery({ queryKey, gcTime:0, queryFn:async ({signal}) => (await api.get(path,{signal})).data });
  const change = useMutation({
    mutationFn: async ({ method, route = '', body }) => (await api[method](path + route, body)).data,
    onSuccess: async (_, { message }) => {
      await Promise.all([queryKey, ['social-profile'], ['published-list']].map(key =>
        client.invalidateQueries({ queryKey: key })));
      toast.success(message);
    },
    onError: error => toast.error(error.message || 'Não foi possível atualizar a playlist.'),
  });
  function toggle(listId, movieId, included) {
    change.mutate({ method:included ? 'delete' : 'put', route:'/' + listId + '/movies/' + movieId,
      message:included ? 'Filme removido da playlist.' : 'Filme adicionado à playlist.' });
  }
  return { query, change, toggle };
}

function ListName({ change, list, movieId, onSaved }) {
  const [name, setName] = useState(list?.name || '');
  return <form className={styles.line} onSubmit={e => {
    e.preventDefault();
    if (!name.trim()) return;
    change.mutate({ method:list ? 'put' : 'post', route:list ? '/' + list.id : '',
      body:{ name:name.trim(), movieId }, message:list ? 'Nome atualizado.' : movieId ? 'Playlist criada com o filme.' : 'Playlist criada.' },
      { onSuccess:data => { setName(''); onSaved?.(data); } });
  }}>
    <input value={name} maxLength={80} required aria-label={list ? 'Novo nome' : 'Nome da playlist'}
      placeholder="Filmes para o fim de semana" onChange={e => setName(e.target.value)} />
    <Button type="submit" disabled={!name.trim() || change.isPending}>{list ? 'Salvar' : 'Criar playlist'}</Button>
    {list && <Button variant="cancel" onClick={() => onSaved()}>Cancelar</Button>}
  </form>;
}

function ListOptions({ movieId }) {
  const { query, change, toggle } = useLists();
  if (query.isLoading) return <p role="status">Carregando playlists…</p>;
  if (query.isError) return <Button onClick={() => query.refetch()}>Tentar novamente</Button>;
  return <>
    {query.data.map(list => {
      const saved = list.movies.some(m => m.id === movieId);
      return <label className={styles.option} key={list.id}>
        <input type="checkbox" checked={saved} disabled={change.isPending}
          onChange={() => toggle(list.id, movieId, saved)} />{list.name}{list.isPublic && <small> · Pública</small>}
      </label>;
    })}
    <ListName change={change} movieId={movieId}/>
    <Link to="/listas">Gerenciar playlists</Link>
  </>;
}

// Abrir a ficha não carrega todas as playlists. A consulta só ocorre ao abrir o diálogo.
export function ListPicker({ movieId }) {
  const dialog = useRef(null);
  const [open, setOpen] = useState(false);
  return <>
    <Button aria-label="Adicionar à playlist" leftIcon={<ListPlus size={17}/>} onClick={() => {
      setOpen(true); dialog.current.showModal();
    }}><span className={styles.fullLabel}>Adicionar à playlist</span><span className={styles.shortLabel}>Playlists</span></Button>
    <dialog ref={dialog} aria-label="Adicionar à playlist" className={styles.dialog} onClose={() => setOpen(false)}>
      <div className={styles.between}><h2>Adicionar à playlist</h2>
        <button type="button" aria-label="Fechar playlists" onClick={() => dialog.current.close()}><X size={20}/></button>
      </div>
      {open && <ListOptions movieId={movieId}/>}
    </dialog>
  </>;
}

export default function Lists() {
  const { query, change, toggle } = useLists();
  const [edit, setEdit] = useState(null);
  const [collapsed, setCollapsed] = useState([]);
  const count = query.data?.length ?? 0;
  const summary = count + (count===1?' playlist':' playlists');
  async function publish(list) {
    const isPublic = !list.isPublic;
    if (isPublic && !await confirmAction({
      title: 'Exibir playlist no perfil?',
      text: 'Qualquer pessoa poderá ver “' + list.name + '” e os filmes que você adicionar agora ou depois.',
      confirm: 'Exibir no perfil', destructive: false,
    })) return;
    change.mutate({ method:'put', route:'/'+list.id+'/visibility', body:{isPublic},
      message:isPublic ? 'Playlist publicada no perfil.' : 'A playlist voltou a ser privada.' });
  }
  async function deleteList(list) {
    if (await confirmAction({
      title:'Excluir playlist?', text:'Excluir “' + list.name + '”? Os filmes continuarão no catálogo.', confirm:'Excluir playlist',
    })) change.mutate({ method:'delete', route:'/'+list.id, message:'Playlist excluída.' });
  }
  return <PersonalPage title="Playlists" collection summary={query.isSuccess && summary}
    tools={<div className={ui.create}><ListName change={change}/></div>}>
    <p className={ui.private}><LockKeyhole size={16} aria-hidden/>Novas playlists são privadas. Escolha quais exibir no perfil.</p>
    {query.isLoading && <Skeleton variant="rect" height="150px"/>}
    {query.isError && <div className={library.notice} role="alert">
      <h2>Não foi possível carregar as playlists.</h2>
      <Button onClick={()=>query.refetch()}>Tentar novamente</Button>
    </div>}
    {query.isSuccess && !count && <section className={library.empty}>
      <div>
        <h2>Crie sua primeira playlist</h2>
        <p>Dê um nome à playlist acima. Depois, abra um filme no catálogo e escolha “Adicionar à playlist”.</p>
        <Link to="/catalogo" className={library.explore}>Explorar catálogo</Link>
      </div>
      <img className={library.ticket} src="/brand/apoio/ingresso.svg" alt="" width="340" height="200"/>
    </section>}
    {query.data?.map(list=>{
      const open = !collapsed.includes(list.id);
      const total = list.movies.length;
      return <section key={list.id} className={ui.shelf} aria-label={list.name}>
        {edit === list.id ? <ListName list={list} change={change} onSaved={()=>setEdit(null)}/> :
          <div className={ui.row}>
            <h2><button type="button" aria-expanded={open} aria-controls={'list-'+list.id}
              onClick={()=>setCollapsed(open ? [...collapsed,list.id] : collapsed.filter(id=>id!==list.id))}>
              <ChevronDown size={20} aria-hidden/><span>{list.name}</span>
              <small>{total} {total===1?'filme':'filmes'}</small>
            </button></h2>
            <div className={ui.manage}>
              {total>1 && <ListOrder list={list} change={change} reload={query.refetch}/>}
              <Button size="sm" disabled={change.isPending} variant={list.isPublic?'secondary':'primary'}
                leftIcon={list.isPublic?<Globe size={16} aria-hidden/>:<LockKeyhole size={16} aria-hidden/>}
                onClick={()=>publish(list)}>{list.isPublic?'Retirar do perfil':'Exibir no perfil'}</Button>
              <Button size="sm" leftIcon={<Pencil size={15} aria-hidden/>} onClick={()=>setEdit(list.id)}>Renomear</Button>
              <Button size="sm" variant="danger" leftIcon={<Trash2 size={15} aria-hidden/>} disabled={change.isPending}
                onClick={()=>deleteList(list)}>Excluir playlist</Button>
            </div>
          </div>}
        <div id={'list-'+list.id} hidden={!open}>
          {open && (total === 0 ?
            <div className={ui.blank}><p>Esta playlist ainda não tem filmes.</p>
              <Link to="/catalogo">Explorar catálogo</Link></div> :
            <div className={library.grid}>{list.movies.map(movie=><div key={movie.id}>
              <MovieCard movie={movie}/>
              <Button variant="danger" size="sm" className={ui.remove} disabled={change.isPending}
                aria-label={'Remover '+movie.title+' de '+list.name}
                onClick={async()=>{
                  if (await confirmAction({title:'Remover da playlist?',text:movie.title+' sairá da playlist “'+list.name+'”.',confirm:'Remover'}))
                    toggle(list.id,movie.id,true);
                }}>Remover da playlist</Button>
            </div>)}</div>)}
        </div>
      </section>;
    })}
  </PersonalPage>;
}
