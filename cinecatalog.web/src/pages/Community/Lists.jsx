import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { ArrowLeft, ListPlus, X } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/ui';
import MovieCard from '../../components/MovieCard/MovieCard';
import api from '../../services/api';
import { confirmAction } from '../../utils/confirmAction';
import styles from './Community.module.css';

const path = '/api/me/lists';
function useLists() {
  const { user } = useAuth();
  const client = useQueryClient();
  const queryKey = ['personal-lists', user.id];
  const query = useQuery({ queryKey, gcTime:0, queryFn:async ({signal}) => (await api.get(path,{signal})).data });
  const change = useMutation({
    mutationFn: async ({ method, route = '', body }) => (await api[method](path + route, body)).data,
    onSuccess: async (_, { message }) => {
      await client.invalidateQueries({ queryKey });
      toast.success(message);
    },
    onError: error => toast.error(error.message || 'Não foi possível atualizar a lista.'),
  });
  function toggle(listId, movieId, included) {
    change.mutate({ method:included ? 'delete' : 'put', route:'/' + listId + '/movies/' + movieId,
      message:included ? 'Filme removido da lista.' : 'Filme adicionado à lista.' });
  }
  return { query, change, toggle };
}

function ListName({ change, list, movieId, onSaved }) {
  const [name, setName] = useState(list?.name || '');
  return <form className={styles.line} onSubmit={e => {
    e.preventDefault();
    if (!name.trim()) return;
    change.mutate({ method:list ? 'put' : 'post', route:list ? '/' + list.id : '',
      body:{ name:name.trim(), movieId }, message:list ? 'Nome atualizado.' : movieId ? 'Lista criada com o filme.' : 'Lista criada.' },
      { onSuccess:data => { setName(''); onSaved?.(data); } });
  }}>
    <input value={name} maxLength={80} required aria-label={list ? 'Novo nome' : 'Nome da lista'}
      placeholder="Filmes para o fim de semana" onChange={e => setName(e.target.value)} />
    <Button type="submit" disabled={!name.trim() || change.isPending}>{list ? 'Salvar' : 'Criar lista'}</Button>
    {list && <Button variant="cancel" onClick={() => onSaved()}>Cancelar</Button>}
  </form>;
}

function ListOptions({ movieId }) {
  const { query, change, toggle } = useLists();
  if (query.isLoading) return <p role="status">Carregando listas…</p>;
  if (query.isError) return <Button onClick={() => query.refetch()}>Tentar novamente</Button>;
  return <>
    {query.data.map(list => {
      const saved = list.movies.some(m => m.id === movieId);
      return <label className={styles.option} key={list.id}>
        <input type="checkbox" checked={saved} disabled={change.isPending}
          onChange={() => toggle(list.id, movieId, saved)} />{list.name}
      </label>;
    })}
    <ListName change={change} movieId={movieId}/>
    <Link to="/listas">Gerenciar listas</Link>
  </>;
}

// Abrir a ficha não carrega todas as listas. A consulta só ocorre ao abrir o diálogo.
export function ListPicker({ movieId }) {
  const dialog = useRef(null);
  const [open, setOpen] = useState(false);
  return <>
    <Button aria-label="Adicionar à lista" leftIcon={<ListPlus size={17}/>} onClick={() => {
      setOpen(true); dialog.current.showModal();
    }}><span className={styles.fullLabel}>Adicionar à lista</span><span className={styles.shortLabel}>Listas</span></Button>
    <dialog ref={dialog} aria-label="Adicionar à lista" className={styles.dialog} onClose={() => setOpen(false)}>
      <div className={styles.between}><h2>Adicionar à lista</h2>
        <button type="button" aria-label="Fechar listas" onClick={() => dialog.current.close()}><X size={20}/></button>
      </div>
      {open && <ListOptions movieId={movieId}/>}
    </dialog>
  </>;
}

export default function Lists() {
  const { query, change, toggle } = useLists();
  const [edit, setEdit] = useState(null);
  async function deleteList(list) {
    if (await confirmAction({
      title:'Excluir lista?', text:'Excluir “' + list.name + '”? Os filmes continuarão no catálogo.', confirm:'Excluir lista',
    })) change.mutate({ method:'delete', route:'/'+list.id, message:'Lista excluída.' });
  }
  return <div className={styles.page}>
    <Link to="/perfil" className={styles.back}><ArrowLeft size={16} aria-hidden/>Voltar ao meu perfil</Link>
    <h1>Listas personalizadas</h1>
    <p>Visíveis só para você. Abra a ficha de um filme e escolha “Adicionar à lista”.</p>
    <ListName change={change}/>
    {query.isLoading && <p role="status">Carregando listas…</p>}
    {query.isError && <Button onClick={() => query.refetch()}>Tentar novamente</Button>}
    {query.data?.map(list => <section key={list.id} className={styles.group}>
      {edit === list.id ? <ListName list={list} change={change} onSaved={() => setEdit(null)}/> :
        <div className={styles.between}>
          <h2>{list.name} <small>({list.movies.length})</small></h2>
          <div className={styles.line}>
            <Button size="sm" onClick={() => setEdit(list.id)}>Renomear</Button>
            <Button size="sm" variant="danger" disabled={change.isPending} onClick={() => deleteList(list)}>Excluir lista</Button>
          </div>
        </div>}
      {!list.movies.length ? <Link to="/catalogo">Explorar filmes</Link> :
        <div className={styles.grid}>{list.movies.map(movie => <div key={movie.id}>
          <MovieCard movie={movie}/>
          <Button variant="danger" size="sm" className={styles.remove} disabled={change.isPending}
            aria-label={'Remover ' + movie.title + ' de ' + list.name}
            onClick={async () => {
              if (await confirmAction({title:'Remover da lista?', text:movie.title + ' sairá da lista “' + list.name + '”.', confirm:'Remover'}))
                toggle(list.id, movie.id, true);
            }}>Remover da lista</Button>
        </div>)}</div>}
    </section>)}
  </div>;
}
