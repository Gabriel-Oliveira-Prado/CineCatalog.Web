import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Button } from '../../components/ui';
import api from '../../services/api';
import { avatarSource } from '../../utils/avatarSource';
import Records from './Records';
import styles from './Admin.module.css';

// Buscar uma conta e ler seu conteúdo são consultas independentes e explícitas.
export default function Comments() {
  const [author, setAuthor] = useState(null);
  const [input, setInput] = useState('');
  const [term, setTerm] = useState('');
  const [page, setPage] = useState(1);
  const authors = useQuery({
    queryKey:['admin','comment-authors',term,page],
    enabled:!author && term.length >= 2, gcTime:0, staleTime:60_000, retry:false, refetchOnWindowFocus:false,
    queryFn:async ({signal}) => (await api.get('/api/admin/comments/authors',{params:{q:term,page},signal})).data,
  });
  if (author) return <>
    <div className={styles.authorLine}>
      <img alt="" width="40" height="40" src={avatarSource(author.image)}/>
      <strong>{author.title}</strong>
      <Button size="sm" onClick={()=>setAuthor(null)}>Trocar conta</Button>
    </div>
    <Records section="comments" label="Comentários" authorId={author.id}/>
  </>;
  return <>
    <form className={styles.authorSearch} onSubmit={e=>{
      e.preventDefault();
      if (input.trim().length >= 2) { setPage(1); setTerm(input.trim()); }
    }}>
      <label htmlFor="author">Buscar conta</label>
      <div className={styles.toolbar}>
        <input type="search" id="author" placeholder="Início do nome" required minLength={2} maxLength={100}
          value={input} onChange={e=>{setInput(e.target.value);setTerm('');}}/>
        <Button type="submit" disabled={input.trim().length < 2 || authors.isFetching}>Buscar</Button>
      </div>
      <small>Digite pelo menos duas letras e selecione uma conta para ler seus comentários.</small>
    </form>
    {authors.isFetching && <p role="status">Buscando contas…</p>}
    {authors.isError && <Button onClick={()=>authors.refetch()}>Tentar novamente</Button>}
    {authors.data?.items.length === 0 && <p role="status">Nenhuma conta encontrada.</p>}
    {authors.data?.items.map(item=><div key={item.id} className={styles.authorLine}>
      <img alt="" width="40" height="40" src={avatarSource(item.image)}/>
      <strong>{item.title}</strong>
      <Button size="sm" aria-label={'Ver comentários de '+item.title} onClick={()=>setAuthor(item)}>Ver comentários</Button>
    </div>)}
    {(authors.data?.hasMore || (page > 1 && authors.data)) && <div className={styles.pages}>
      <Button disabled={page===1} onClick={()=>setPage(page-1)}>Anterior</Button>
      Página {page}
      <Button disabled={!authors.data.hasMore} onClick={()=>setPage(page+1)}>Próxima</Button>
    </div>}
  </>;
}
