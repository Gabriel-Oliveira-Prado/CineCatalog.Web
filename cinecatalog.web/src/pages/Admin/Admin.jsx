import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import TextareaAutosize from 'react-textarea-autosize';
import toast from 'react-hot-toast';
import { Shield, Users, Film, MessageSquare, Flag } from 'lucide-react';
import { Button, Modal, Skeleton } from '../../components/ui';
import { confirmAction } from '../../utils/confirmAction';
import { useDebounce } from '../../hooks/useDebounce';
import api from '../../services/api';
import styles from './Admin.module.css';

const sections = [
  ['reports', 'Denúncias', Flag], ['comments', 'Comentários', MessageSquare],
  ['movies', 'Filmes', Film], ['users', 'Usuários', Users],
];

function Records({ section, label }) {
  const [page, setPage] = useState(1);
  const [input, setInput] = useState('');
  const [movie, setMovie] = useState(null);
  const search = useDebounce(input.trim(), 250);
  const cache = useQueryClient();
  const list = useQuery({
    queryKey: ['admin', section, search, page],
    queryFn: async ({ signal }) => (await api.get('/api/admin/' + section,
      { params: { q: search, page }, signal })).data,
    retry: false, gcTime: 0,
  });
  const action = useMutation({
    mutationFn: ({ path, data, remove }) => remove
      ? api.delete('/api/admin/' + path) : api.put('/api/admin/' + path, data),
    onSuccess() {
      if (list.data.items.length === 1 && page > 1 && ['reports', 'comments'].includes(section)) setPage(page - 1);
      setMovie(null);
      cache.invalidateQueries();
      toast.success('Alteração salva.');
    },
    onError(error) { toast.error(error.message || 'Não foi possível concluir a alteração.'); },
  });
  async function confirm(item, operation) {
    const remove = operation === 'remove';
    const dismiss = operation === 'dismiss';
    const title = remove ? 'Remover comentário' : dismiss ? 'Arquivar denúncia' :
      item.active ? 'Suspender conta' : 'Reativar conta';
    if (!await confirmAction({ title: title + '?', confirm: title,
      text: item.title + (remove ? '. A nota será mantida.' : ''),
      destructive: remove || (!dismiss && item.active) })) return;
    action.mutate(remove ? { path: 'comments/' + item.reviewId, remove }
      : dismiss ? { path: 'reports/' + item.id + '/resolve' }
      : { path: 'users/' + item.id, data: { active: !item.active } });
  }
  return <>
    <div className={styles.toolbar}>
      <h2>{label}</h2>
      <input type="search" aria-label={'Buscar em ' + label} value={input} maxLength={100}
        placeholder={section === 'users' ? 'Nome do usuário' : section === 'movies' ? 'Título do filme' : 'Filme ou autor'}
        onChange={e => { setInput(e.target.value); setPage(1); }} />
    </div>
    {list.isPending ? <Skeleton height="104px"/> : list.isError ?
      <Button onClick={() => list.refetch()}>Tentar de novo</Button> : <>
      {!list.data.items.length && <p role="status">{section === 'reports' && !search ? 'Nenhuma denúncia pendente.' : 'Nenhum resultado.'}</p>}
      {list.data.items.map(item => <article key={item.id}>
        <div>
          {item.reason && <small>Denúncia · {item.reason}</small>}
          <h3>{item.title}</h3>
          {section === 'users' && <p>{item.active ? 'Conta ativa' : 'Conta suspensa'}</p>}
          {item.text && <p>{item.text}</p>}
        </div>
        <div className={styles.actions}>
          {section === 'movies' && <Button onClick={() => setMovie(item)}>Editar sinopse</Button>}
          {section === 'users' && <Button disabled={action.isPending} variant={item.active ? 'danger' : 'primary'}
            onClick={() => confirm(item, 'user')}>{item.active ? 'Suspender' : 'Reativar'}</Button>}
          {section === 'reports' && <Button disabled={action.isPending} onClick={() => confirm(item, 'dismiss')}>Arquivar</Button>}
          {item.reviewId && <Button disabled={action.isPending} variant="danger" onClick={() => confirm(item, 'remove')}>Remover comentário</Button>}
        </div>
      </article>)}
      {(page > 1 || list.data.hasMore) && <div className={styles.pages}>
        <Button disabled={page === 1} onClick={() => setPage(page - 1)}>Anterior</Button>
        <span aria-live="polite">Página {page}</span>
        <Button disabled={!list.data.hasMore} onClick={() => setPage(page + 1)}>Próxima</Button>
      </div>}
    </>}
    <Modal title="Editar sinopse" isOpen={!!movie} onClose={() => setMovie(null)}>
      {movie && <form className={styles.edit} onSubmit={e => {
        e.preventDefault();
        action.mutate({ path: 'movies/' + movie.id, data: { synopsis: movie.text.trim() } });
      }}>
        <label>{movie.title}
          <TextareaAutosize required minRows={5} maxRows={12} maxLength={4000} value={movie.text}
            onChange={e => setMovie({ ...movie, text: e.target.value })} />
        </label>
        <div className={styles.actions}>
          <Button variant="cancel" onClick={() => setMovie(null)}>Cancelar</Button>
          <Button type="submit" isLoading={action.isPending} disabled={!movie.text?.trim()}>Salvar sinopse</Button>
        </div>
      </form>}
    </Modal>
  </>;
}

export default function Admin() {
  const [current, setCurrent] = useState(sections[0]);
  return <div className={styles.admin}>
    <h1><Shield aria-hidden/>Administração</h1>
    <nav aria-label="Áreas administrativas">
      {sections.map(entry => {
        const [section, label, Icon] = entry;
        return <button key={section} aria-pressed={section === current[0]} onClick={() => setCurrent(entry)}>
          <Icon size={18} aria-hidden /> {label}
        </button>;
      })}
    </nav>
    <Records key={current[0]} section={current[0]} label={current[1]}/>
  </div>;
}
