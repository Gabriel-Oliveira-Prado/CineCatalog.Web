import { useState, useRef, useId } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { GalleryHorizontalEnd, Grid2X2, Settings } from 'lucide-react';
import { useRailDrag } from '../../hooks/useRailDrag';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { Button } from '../../components/ui';
import { slugify } from '../../utils/slugify';
import RatingBadge from '../../components/MovieCard/RatingBadge';
import {useScreenDirectory} from '../../context/ScreenDirectory';
import ProfileCover from './ProfileCover';
import ProfileEditor from './ProfileEditor';
import { Stats, RecentComments } from './ProfileInsights';
import ReviewText from '../../components/ReviewText';
import ReviewTimestamp from '../MovieDetails/ReviewTimestamp';
import Highlights from './Highlights';
import { FollowButton } from '../Community/Following';
import {avatarSource} from '../../utils/avatarSource';
import styles from './SocialProfile.module.css';


function Pages({result, page, setPage, label}) {
  if (!result || (!result.hasNextPage && page === 1)) return null;
  return <nav aria-label={label} className={styles.actions}>
    <Button variant="secondary" disabled={page === 1} onClick={() => setPage(page-1)}>Anterior</Button>
    <span>Página {page}</span>
    <Button variant="secondary" disabled={!result.hasNextPage} onClick={() => setPage(page+1)}>Próxima</Button>
  </nav>;
}

// A nota acompanha o cartaz; a ficha guarda o comentário completo.
function ReviewPoster({review:r}) {
  const dialog=useRef(null);
  const ratingId=useId();
  return <>
    <button className={styles.posterButton} aria-label={'Ler avaliação: '+r.movieTitle} aria-haspopup="dialog" aria-describedby={ratingId} onClick={()=>dialog.current.showModal()}>
      <RatingBadge value={r.rating} personal id={ratingId}/>
      {r.imageUrl?<img src={r.imageUrl} alt="" loading="lazy" draggable={false}/>:r.movieTitle}
    </button>
    <dialog ref={dialog} className={styles.reviewDialog} aria-label={'Avaliação de '+r.movieTitle}>
      <p className={styles.score}>{r.rating} de 5 estrelas{r.activityAt && <> · <ReviewTimestamp value={r.activityAt}/></>}</p>
      <h2>{r.movieTitle}</h2><ReviewText review={r} className={styles.comment}/>
      <div className={styles.actions}><Link to={'/filme/'+r.movieId+'/'+slugify(r.movieTitle)}>Abrir filme</Link><Button autoFocus onClick={()=>dialog.current.close()}>Fechar</Button></div>
    </dialog>
  </>;
}

function ProfileView({id, user, mine}) {
  const directory=useScreenDirectory();
  const {refreshProfile} = useAuth();
  const [favoritesPage, setFavoritesPage] = useState(1);
  const [reviewsPage, setReviewsPage] = useState(1);
  const [stars,setStars] = useState('');
  const [grid, setGrid] = useState(false);
  const viewLabel = grid ? 'Ver em fileiras' : 'Ver em grade';
  const drag = useRailDrag();
  const {data, isLoading, isFetching, error, refetch} = useQuery({queryKey:['social-profile',id,mine,favoritesPage,reviewsPage,stars], placeholderData:keepPreviousData,
    gcTime:0, refetchOnWindowFocus:true, retry:false,
    queryFn:async ({signal})=>{
      const path = mine ? '/api/profiles/me' : `/api/profiles/${encodeURIComponent(id)}`;
      const {data} = await api.get(path,{params:{favoritesPage,reviewsPage,stars:stars||undefined},signal});
      // Outra aba pode ter trocado a sessão desde que o menu foi aberto.
      if (mine && data.person.id !== id) await refreshProfile();
      return data;
    }});
  if (isLoading) return <p role="status">Carregando perfil…</p>;
  if (error) return <section className={styles.profile}><h1>{!mine && error.status===404?'Perfil não encontrado':'Não foi possível abrir o perfil'}</h1>
    {(mine || error.status!==404) && <Button onClick={()=>refetch()}>Tentar novamente</Button>}
    {!mine && user && <Link to="/perfil">Ir ao meu perfil</Link>} <Link to="/catalogo">Voltar ao catálogo</Link>
    </section>;
  const {person, favorites, reviews} = data;
  const own = user?.id===person.id;
  const editable = own && (!directory || directory.find('/perfil')?.allowed);
  return <div className={styles.profile}>
    <header className={styles.masthead}>
      <ProfileCover person={person} editable={editable}/>
      <div className={styles.identity}>
        {editable ? <ProfileEditor person={person}/> : <>
          <img src={avatarSource(person.avatarUrl)} referrerPolicy="no-referrer" alt="" width="120" height="120" />
          <div className={styles.identityText}><h1>{person.name}</h1>
            {person.bio && <p className={styles.bio}>{person.bio}</p>}</div>
        </>}
        {own && (!directory || (directory.visible('/configuracoes') && directory.find('/configuracoes')?.allowed)) &&
          <Link className={styles.settings} to="/configuracoes" aria-label="Configurações da conta" title="Configurações da conta">
            <Settings size={23} aria-hidden="true" />
          </Link>}
      </div>
    </header>
    <div className={styles.followRow}>
      <span>{data.followers ?? 0} {data.followers === 1 ? 'seguidor' : 'seguidores'}</span>
      {user && (!directory || directory.visible('/seguindo')) && (own
        ? <Link to="/seguindo">Seguindo</Link> : <FollowButton author={person.id}/>)}
    </div>
    <Stats stats={data.stats}/>
    <Highlights films={data.highlights || []} editable={editable && (!directory || directory.visible('/favoritos'))}
      privateFavorites={!favorites}/>
    <section className={styles.section} aria-labelledby="rated-heading">
      <div className={styles.sectionHead}>
        <h2 id="rated-heading">Filmes avaliados <span>{reviews.totalCount}</span></h2>
        <div className={styles.reviewTools}>
          <label className={styles.filter}>Filtrar por nota
            <select value={stars} onChange={e=>{setStars(e.target.value);setReviewsPage(1);}}>
              <option value="">Todas as notas</option>{[5,4,3,2,1].map(n=><option key={n} value={n}>{n} {n===1?'estrela':'estrelas'}</option>)}
            </select>
          </label>
          <button className={styles.viewToggle} type="button" aria-pressed={grid}
            aria-controls="rated-posters" aria-label={viewLabel} title={viewLabel}
            onClick={() => setGrid(value => !value)}>
            {grid ? <GalleryHorizontalEnd size={20} aria-hidden="true"/> : <Grid2X2 size={20} aria-hidden="true"/>}
          </button>
        </div>
      </div>
      <div aria-busy={isFetching}>
      {!reviews.items.length && <p>{stars?'Nenhum filme avaliado com essa nota.':'Ainda não há filmes avaliados.'}</p>}
      <ul id="rated-posters" aria-labelledby="rated-heading" key={stars + ':' + reviewsPage}
        className={grid ? styles.reviewGrid : styles.reviewRail} {...(grid ? {} : drag)}>
        {reviews.items.map(r => <li key={r.movieId}><ReviewPoster review={r}/></li>)}
      </ul></div>
      <Pages result={reviews} page={reviewsPage} setPage={setReviewsPage} label="Páginas de avaliações" />
    </section>
    <RecentComments comments={data.recentComments}/>
    <section className={styles.section}><h2>Favoritos {favorites && <span>{favorites.totalCount}</span>}</h2>
      {!favorites ? <p>{own ? <>Seus favoritos estão privados.</> : 'Esta pessoa não compartilha seus favoritos.'}</p> :
        <>{favorites.items.length===0 && <p>Nenhum favorito nesta página.</p>}
        <ul className={styles.posters}>{favorites.items.map(m=><li key={m.id}><Link to={`/filme/${m.id}/${slugify(m.title)}`}>
          <span className={styles.favoriteArt}><img src={m.imageUrl} alt="" loading="lazy" /><RatingBadge value={m.averageRating}/></span><strong>{m.title}</strong><small>{m.releaseYear}</small></Link></li>)}</ul>
        <Pages result={favorites} page={favoritesPage} setPage={setFavoritesPage} label="Páginas de favoritos" /></>}
    </section>

  </div>;
}

export default function SocialProfile() {
  const {id} = useParams();
  const {user, loading} = useAuth();
  if (!id && loading) return <p role="status">Carregando perfil…</p>;
  if (!id && !user?.id) return <Navigate to="/login" replace />;
  if (id && id === user?.id) return <Navigate to="/perfil" replace />;
  const profileId = id || user.id;
  return <ProfileView key={id || 'me:' + profileId} id={profileId} user={user} mine={!id} />;
}
