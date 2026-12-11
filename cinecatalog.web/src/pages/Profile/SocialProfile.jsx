import { useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { Button } from '../../components/ui';
import { slugify } from '../../utils/slugify';
import styles from './SocialProfile.module.css';
import SignOutButton from './SignOutButton';

function Pages({result, page, setPage, label}) {
  if (!result || (!result.hasNextPage && page === 1)) return null;
  return <nav aria-label={label} className={styles.actions}>
    <Button variant="secondary" disabled={page === 1} onClick={() => setPage(page-1)}>Anterior</Button>
    <span>Página {page}</span>
    <Button variant="secondary" disabled={!result.hasNextPage} onClick={() => setPage(page+1)}>Próxima</Button>
  </nav>;
}

function FindPeople() {
  const [input, setInput] = useState('');
  const [name, setName] = useState('');
  const [page, setPage] = useState(1);
  const query = useQuery({queryKey:['profile-search',name,page], enabled:name.length>=2,
    queryFn: async ({signal}) => (await api.get('/api/profiles',{params:{name,page},signal})).data});
  return <section className={styles.section}><h2>Encontrar pessoas</h2>
    <form className={styles.actions} onSubmit={e=>{e.preventDefault();setPage(1);setName(input.trim());}}>
      <input type="search" aria-label="Nome da pessoa" placeholder="Nome da pessoa" maxLength={60} value={input} onChange={e=>setInput(e.target.value)} />
      <Button type="submit" disabled={input.trim().length<2}>Buscar</Button>
    </form>
    {name && (query.isLoading ? <p role="status">Procurando…</p> : query.isError ? <p role="alert">Não foi possível procurar perfis. <button onClick={()=>query.refetch()}>Tentar de novo</button></p> :
      <><ul>{query.data?.items.map(p=><li key={p.id}><Link to={`/perfil/${p.id}`}>{p.name}</Link></li>)}</ul>
      {!query.data?.items.length && <p>Nenhuma pessoa encontrada.</p>}
      <Pages result={query.data} page={page} setPage={setPage} label="Resultados da busca" /></>)}
  </section>;
}

function ProfileView({id, user}) {
  const [favoritesPage, setFavoritesPage] = useState(1);
  const [reviewsPage, setReviewsPage] = useState(1);
  const {data, isLoading, error, refetch} = useQuery({queryKey:['social-profile',id,favoritesPage,reviewsPage],
    gcTime:0, refetchOnWindowFocus:true, retry:false,
    queryFn:async ({signal})=>(await api.get(`/api/profiles/${encodeURIComponent(id)}`,{params:{favoritesPage,reviewsPage},signal})).data});
  if (isLoading) return <p role="status">Carregando perfil…</p>;
  if (error) return <section><h1>{error.status===404?'Perfil não encontrado':'Não foi possível abrir o perfil'}</h1>
    {error.status!==404 && <Button onClick={()=>refetch()}>Tentar novamente</Button>} <Link to="/catalogo">Voltar ao catálogo</Link>
    {user?.id===id && <SignOutButton />}</section>;
  const {person, favorites, reviews} = data;
  const own = user?.id===person.id;
  return <div className={styles.profile}>
    <header className={styles.identity}>
      <img src={person.avatarUrl || '/default-avatar.png'} referrerPolicy="no-referrer" alt="" width="72" height="72" />
      <div><p>Perfil de cinema</p><h1>{person.name}</h1></div>
      {own && <div className={styles.accountActions}><Link className={styles.settings} to="/configuracoes">Configurações da conta</Link><SignOutButton /></div>}
    </header>
    <section className={styles.section}><h2>Favoritos</h2>
      {!favorites ? <p>{own ? <>Seus favoritos estão privados. Você pode mostrá-los nas <Link to="/configuracoes">configurações</Link>.</> : 'Esta pessoa não compartilha seus favoritos.'}</p> :
        <>{favorites.items.length===0 && <p>Nenhum favorito nesta página.</p>}
        <ul className={styles.posters}>{favorites.items.map(m=><li key={m.id}><Link to={`/filme/${m.id}/${slugify(m.title)}`}>
          <img src={m.imageUrl} alt="" loading="lazy" /><strong>{m.title}</strong><small>{m.releaseYear}</small></Link></li>)}</ul>
        <Pages result={favorites} page={favoritesPage} setPage={setFavoritesPage} label="Páginas de favoritos" /></>}
    </section>
    <section className={styles.section}><h2>Filmes avaliados</h2>
      {reviews.items.length===0 && <p>Nenhuma avaliação nesta página.</p>}
      <ul className={styles.reviews}>{reviews.items.map(r=><li key={r.movieId}>
        <Link to={`/filme/${r.movieId}/${slugify(r.movieTitle)}`}>{r.movieTitle}</Link>
        <small>Nota {r.rating}/5 · {new Date(r.activityAt).toLocaleDateString('pt-BR')}</small>
        {r.comment && <p>{r.comment}</p>}</li>)}</ul>
      <Pages result={reviews} page={reviewsPage} setPage={setReviewsPage} label="Páginas de avaliações" />
    </section>
    {user && <FindPeople />}
  </div>;
}

export default function SocialProfile() {
  const {id} = useParams();
  const {user} = useAuth();
  if (!id) return <Navigate to={`/perfil/${user.id}`} replace />;
  return <ProfileView key={id} id={id} user={user} />;
}
