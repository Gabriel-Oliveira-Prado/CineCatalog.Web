import { useState, useRef } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { Button } from '../../components/ui';
import { slugify } from '../../utils/slugify';
import styles from './SocialProfile.module.css';


function Pages({result, page, setPage, label}) {
  if (!result || (!result.hasNextPage && page === 1)) return null;
  return <nav aria-label={label} className={styles.actions}>
    <Button variant="secondary" disabled={page === 1} onClick={() => setPage(page-1)}>Anterior</Button>
    <span>Página {page}</span>
    <Button variant="secondary" disabled={!result.hasNextPage} onClick={() => setPage(page+1)}>Próxima</Button>
  </nav>;
}

// O cartaz mantém o perfil visual; nota e comentário ficam na ficha aberta por clique, toque ou teclado.
function ReviewPoster({review:r}) {
  const dialog=useRef(null);
  return <>
    <button className={styles.posterButton} aria-label={'Ler avaliação: '+r.movieTitle} aria-haspopup="dialog" onClick={()=>dialog.current.showModal()}>
      {r.imageUrl?<img src={r.imageUrl} alt="" loading="lazy"/>:r.movieTitle}
    </button>
    <dialog ref={dialog} className={styles.reviewDialog} aria-label={'Avaliação de '+r.movieTitle}>
      <p className={styles.score}>{r.rating} de 5 estrelas · {new Date(r.activityAt).toLocaleDateString('pt-BR')}</p>
      <h2>{r.movieTitle}</h2><p className={styles.comment}>{r.comment || 'Avaliação sem comentário.'}</p>
      <div className={styles.actions}><Link to={'/filme/'+r.movieId+'/'+slugify(r.movieTitle)}>Abrir filme</Link><button type="button" autoFocus onClick={()=>dialog.current.close()}>Fechar</button></div>
    </dialog>
  </>;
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
    </section>;
  const {person, favorites, reviews} = data;
  const own = user?.id===person.id;
  return <div className={styles.profile}>
    <header className={styles.identity}>
      <img src={person.avatarUrl || '/images/avatars/default-avatar.png'} referrerPolicy="no-referrer" alt="" width="72" height="72" />
      <div><h1>{person.name}</h1><p>{own?'Meu perfil':'Perfil público'}</p></div>
    </header>
    <section className={styles.section} aria-labelledby="rated-heading">
      <div className={styles.sectionHead}><div><h2 id="rated-heading">Filmes avaliados</h2><p>Mais recentes primeiro. Selecione um cartaz para ler a avaliação.</p></div>
        <label className={styles.filter}>Filtrar por nota
          <select value={stars} onChange={e=>{setStars(e.target.value);setReviewsPage(1);}}>
            <option value="">Todas as notas</option>{[5,4,3,2,1].map(n=><option key={n} value={n}>{n} {n===1?'estrela':'estrelas'}</option>)}
          </select>
        </label>
      </div>
      <div aria-busy={isFetching}>
      {!reviews.items.length && <p>{stars?'Nenhum filme avaliado com essa nota.':'Ainda não há filmes avaliados.'}</p>}
      <ul className={styles.reviewGrid}>{reviews.items.map(r=><li key={r.movieId}><ReviewPoster review={r}/></li>)}</ul></div>
      <Pages result={reviews} page={reviewsPage} setPage={setReviewsPage} label="Páginas de avaliações" />
    </section>
    <section className={styles.section}><h2>Favoritos</h2>
      {!favorites ? <p>{own ? <>Seus favoritos estão privados.</> : 'Esta pessoa não compartilha seus favoritos.'}</p> :
        <>{favorites.items.length===0 && <p>Nenhum favorito nesta página.</p>}
        <ul className={styles.posters}>{favorites.items.map(m=><li key={m.id}><Link to={`/filme/${m.id}/${slugify(m.title)}`}>
          <img src={m.imageUrl} alt="" loading="lazy" /><strong>{m.title}</strong><small>{m.releaseYear}</small></Link></li>)}</ul>
        <Pages result={favorites} page={favoritesPage} setPage={setFavoritesPage} label="Páginas de favoritos" /></>}
    </section>

  </div>;
}

export default function SocialProfile() {
  const {id} = useParams();
  const {user} = useAuth();
  if (!id) return <Navigate to={`/perfil/${user.id}`} replace />;
  return <ProfileView key={id} id={id} user={user} />;
}
