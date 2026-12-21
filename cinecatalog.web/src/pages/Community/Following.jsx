import { Grade } from '../../components/Grade/Grade';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { Button } from '../../components/ui';
import ReviewText from '../../components/ReviewText';
import ReviewTimestamp from '../MovieDetails/ReviewTimestamp';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { avatarSource } from '../../utils/avatarSource';
import { slugify } from '../../utils/slugify';
import styles from './Community.module.css';

function useFollowing() {
  const { user } = useAuth();
  return useQuery({ queryKey:['following',user.id], gcTime:0,
    queryFn:async ({signal}) => (await api.get('/api/me/following',{signal})).data });
}

export function FollowButton({ author }) {
  const client = useQueryClient();
  const { user } = useAuth();
  const query = useFollowing();
  const follows = query.data?.some(p => p.id === author);
  const change = useMutation({
    mutationFn:() => api[follows ? 'delete' : 'put']('/api/me/following/' + author),
    onSuccess:async () => {
      await Promise.all([['following',user.id],['feed',user.id],['social-profile',author]].map(queryKey =>
        client.invalidateQueries({ queryKey })));
      toast.success(follows ? 'Você deixou de seguir este perfil.' : 'Você está seguindo este perfil.');
    },
    onError: e => toast.error(e.message),
  });
  if (query.isError) return <Button size="sm" onClick={() => query.refetch()}>Tentar novamente</Button>;
  return <Button size="sm" variant={follows ? 'danger' : 'primary'} disabled={query.isLoading || change.isPending}
    onClick={() => change.mutate()}>{follows ? 'Deixar de seguir' : 'Seguir'}</Button>;
}

// A lista de pessoas e as avaliações ficam vinculadas à sessão ativa.
export default function Following() {
  const { user } = useAuth();
  const [page, setPage] = useState(1);
  const people = useFollowing();
  const feed = useQuery({ queryKey:['feed',user.id,page], gcTime:0,
    queryFn:async ({signal}) => (await api.get('/api/me/feed',{params:{page},signal})).data });
  return <div className={styles.page}>
    <h1>Seguindo</h1>
    {people.isLoading || feed.isLoading ? <p role="status">Carregando avaliações…</p> :
      people.isError || feed.isError ? <Button onClick={() => { people.refetch(); feed.refetch(); }}>Tentar novamente</Button> :
      !people.data.length ? <><p>Abra o perfil de quem avaliou um filme e selecione “Seguir” para acompanhar as avaliações aqui.</p>
        <Link to="/catalogo">Explorar filmes</Link></> : <>
        <nav className={styles.people} aria-label="Pessoas que você segue">{people.data.map(person =>
          <Link key={person.id} to={'/perfil/' + person.id}>
            <img src={avatarSource(person.avatarUrl)} referrerPolicy="no-referrer" alt="" width="52" height="52"/>{person.name}
          </Link>)}</nav>
        <h2>Avaliações recentes</h2>
        {!feed.data.items.length && <p>Ainda não há avaliações nesta página.</p>}
        {feed.data.items.map(r => <article key={r.id} className={styles.entry}>
          <Link to={'/filme/'+r.movie.id+'/'+slugify(r.movie.title)} aria-label={'Ver ' + r.movie.title}>
            {r.movie.imageUrl && <img src={r.movie.imageUrl} loading="lazy" alt=""/>}
          </Link>
          <div>
            <Link to={'/perfil/' + r.author.id}>{r.author.name}</Link> avaliou
            <h3><Link to={'/filme/'+r.movie.id+'/'+slugify(r.movie.title)}>{r.movie.title}</Link></h3>
            <small><Grade value={r.rating}/> · {r.edited && 'Editada em '}<ReviewTimestamp value={r.date}/></small>
            <ReviewText review={r} key={r.date}/>
          </div>
        </article>)}
        {(page > 1 || feed.data.hasNextPage) && <div className={styles.line}>
          <Button disabled={page === 1} onClick={() => setPage(page - 1)}>Anterior</Button>
          <Button disabled={!feed.data.hasNextPage} onClick={() => setPage(page + 1)}>Próxima</Button>
        </div>}
      </>}
  </div>;
}
