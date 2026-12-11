import { useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { Settings, History, Star } from 'lucide-react';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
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

function ProfileView({id, user}) {
  const [favoritesPage, setFavoritesPage] = useState(1);
  const [reviewsPage, setReviewsPage] = useState(1);
  const [stars,setStars] = useState('');
  const {data, isLoading, isFetching, error, refetch} = useQuery({queryKey:['social-profile',id,favoritesPage,reviewsPage,stars], placeholderData:keepPreviousData,
    gcTime:0, refetchOnWindowFocus:true, retry:false,
    queryFn:async ({signal})=>(await api.get(`/api/profiles/${encodeURIComponent(id)}`,{params:{favoritesPage,reviewsPage,stars:stars||undefined},signal})).data});
  if (isLoading) return <p role="status">Carregando perfil…</p>;
  if (error) return <section><h1>{error.status===404?'Perfil não encontrado':'Não foi possível abrir o perfil'}</h1>
    {error.status!==404 && <Button onClick={()=>refetch()}>Tentar novamente</Button>} <Link to="/catalogo">Voltar ao catálogo</Link>
    {user?.id===id && <SignOutButton />}</section>;
  const {person, favorites, reviews} = data;
  const own = user?.id===person.id;
  return <div className={styles.profile}>
    <header className={styles.identity}>
      <img src={person.avatarUrl || '/default-avatar.png'} referrerPolicy="no-referrer" alt="" width="72" height="72" />
      <div><p>Diário de cinema</p><h1>{person.name}</h1></div>
      {own && <div className={styles.accountActions}><Link className={styles.activity} to="/perfil/atividade"><History size={17}/>Minha atividade</Link><Link className={styles.settings} to="/configuracoes"><Settings size={17}/>Configurações da conta</Link></div>}
    </header>
    <section className={styles.section} aria-labelledby="rated-heading">
      <div className={styles.sectionHead}><div><h2 id="rated-heading">Filmes avaliados</h2><p>Avaliações e comentários, dos mais recentes aos mais antigos.</p></div>
        <label className={styles.filter}>Filtrar por nota
          <select value={stars} onChange={e=>{setStars(e.target.value);setReviewsPage(1);}}>
            <option value="">Todas as notas</option>{[5,4,3,2,1].map(n=><option key={n} value={n}>{n} {n===1?'estrela':'estrelas'}</option>)}
          </select>
        </label>
      </div>
      <div aria-busy={isFetching}>
      {!reviews.items.length && <p>{stars?'Nenhum filme avaliado com essa nota.':'Ainda não há filmes avaliados.'}</p>}
      <ul className={styles.reviewGrid}>{reviews.items.map(r=><li key={r.movieId}>
        <Link className={styles.reviewCard} to={`/filme/${r.movieId}/${slugify(r.movieTitle)}`}>
          <div className={styles.posterFrame}>{r.imageUrl && <img src={r.imageUrl} alt="" loading="lazy" />}</div>
          <div><small className={styles.score}><Star size={14} fill="currentColor" aria-hidden="true"/> Nota {r.rating}/5</small>
            <h3>{r.movieTitle}</h3><small>{r.releaseYear} · {new Date(r.activityAt).toLocaleDateString('pt-BR')}</small></div>
        </Link>{r.comment && <p className={styles.comment}>{r.comment}</p>}
      </li>)}</ul></div>
      <Pages result={reviews} page={reviewsPage} setPage={setReviewsPage} label="Páginas de avaliações" />
    </section>
    <section className={styles.section}><h2>Favoritos</h2>
      {!favorites ? <p>{own ? <>Seus favoritos estão privados. Você pode mostrá-los nas <Link to="/configuracoes">configurações</Link>.</> : 'Esta pessoa não compartilha seus favoritos.'}</p> :
        <>{favorites.items.length===0 && <p>Nenhum favorito nesta página.</p>}
        <ul className={styles.posters}>{favorites.items.map(m=><li key={m.id}><Link to={`/filme/${m.id}/${slugify(m.title)}`}>
          <img src={m.imageUrl} alt="" loading="lazy" /><strong>{m.title}</strong><small>{m.releaseYear}</small></Link></li>)}</ul>
        <Pages result={favorites} page={favoritesPage} setPage={setFavoritesPage} label="Páginas de favoritos" /></>}
    </section>
    {own && <div className={styles.signOut}><SignOutButton /></div>}
  </div>;
}

export default function SocialProfile() {
  const {id} = useParams();
  const {user} = useAuth();
  if (!id) return <Navigate to={`/perfil/${user.id}`} replace />;
  return <ProfileView key={id} id={id} user={user} />;
}
