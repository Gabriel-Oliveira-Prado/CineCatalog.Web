import { Grade, GradeOptions } from '../../components/Grade/Grade';
import ErrorPage from '../NotFound/NotFound';
import { useState, useRef } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { GalleryHorizontalEnd, Grid2X2, Settings, ChevronDown } from 'lucide-react';
import { useRailDrag } from '../../hooks/useRailDrag';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { Button } from '../../components/ui';
import { slugify } from '../../utils/slugify';
import MovieCard from '../../components/MovieCard/MovieCard';
import ActivityCalendar from './ActivityCalendar';
import Recommendations from './Recommendations';
import {useScreenDirectory} from '../../context/ScreenDirectory';
import ProfileCover from './ProfileCover';
import ProfileEditor from './ProfileEditor';
import { Stats, ProfileComments } from './ProfileInsights';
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

  return <>
    <MovieCard movie={{ id:r.movieId,title:r.movieTitle,imageUrl:r.imageUrl,releaseYear:r.releaseYear,averageRating:r.rating }}
      onReview={()=>dialog.current.showModal()}/>
    <dialog ref={dialog} className={styles.reviewDialog} aria-label={'Avaliação de '+r.movieTitle}>
      <p className={styles.score}><Grade value={r.rating} label="Nota do perfil"/>{r.activityAt && <> · <ReviewTimestamp value={r.activityAt}/></>}</p>
      <h2>{r.movieTitle}</h2><ReviewText review={r} className={styles.comment}/>
      <div className={styles.actions}><Link to={'/filme/'+r.movieId+'/'+slugify(r.movieTitle)}>Abrir filme</Link><Button autoFocus onClick={()=>dialog.current.close()}>Fechar</Button></div>
    </dialog>
  </>;
}

function PublishedList({ owner, listId }) {
  const [page, setPage] = useState(1);
  const query = useQuery({
    queryKey:['published-list', owner, listId, page], gcTime:0,
    queryFn:async ({signal}) => (await api.get('/api/profiles/'+owner+'/lists/'+listId, {params:{page},signal})).data,
  });
  if (query.isPending) return <p role="status">Carregando filmes…</p>;
  if (query.isError) return <Button onClick={()=>query.refetch()}>Tentar novamente</Button>;
  return <>
    {query.data.items.length === 0 ? <p>Não há filmes disponíveis nesta lista.</p> :
      <ul className={styles.reviewGrid}>
        {query.data.items.map(movie=><li key={movie.id}><MovieCard movie={movie}/></li>)}
      </ul>}
    <Pages result={query.data} page={page} setPage={setPage} label="Páginas da lista"/>
  </>;
}

function PublishedLists({ owner, lists }) {
  const [open, setOpen] = useState(null);
  return <section className={styles.section} aria-labelledby="lists-heading">
    <h2 id="lists-heading">Listas <span>{lists.length}</span></h2>
    {lists.map(list=><div className={styles.published} key={list.id}>
      <button type="button" aria-expanded={open===list.id}
        onClick={()=>setOpen(open===list.id ? null : list.id)}>
        <ChevronDown size={18} aria-hidden/>
        <span>{list.name}</span>
        <small>{list.count} {list.count===1?'filme':'filmes'}</small>
      </button>
      {open===list.id && <PublishedList owner={owner} listId={list.id}/>}
    </div>)}
  </section>;
}

function ProfileView({id, user, mine}) {
  const directory=useScreenDirectory();
  const {refreshProfile} = useAuth();
  const [favoritesPage, setFavoritesPage] = useState(1);
  const [reviewsPage, setReviewsPage] = useState(1);
  const [grade,setGrade] = useState('');
  const [grid, setGrid] = useState(false);
  const viewLabel = grid ? 'Ver em fileiras' : 'Ver em grade';
  const drag = useRailDrag();
  const {data, isLoading, isFetching, error, refetch} = useQuery({queryKey:['social-profile',id,mine,favoritesPage,reviewsPage,grade], placeholderData:keepPreviousData,
    gcTime:0, refetchOnWindowFocus:true, retry:false,
    queryFn:async ({signal})=>{
      const path = mine ? '/api/profiles/me' : `/api/profiles/${encodeURIComponent(id)}`;
      const {data} = await api.get(path,{params:{favoritesPage,reviewsPage,grade:grade||undefined},signal});
      // Outra aba pode ter trocado a sessão desde que o menu foi aberto.
      if (mine && data.person.id !== id) await refreshProfile();
      return {...data, appliedGrade:grade};
    }});
  if (isLoading) return <p role="status">Carregando perfil…</p>;
  if (error) return <ErrorPage status={mine && error.status === 404 ? 401 : error.status ?? 500} resource="perfil" retry={refetch}/>;
  const {person, favorites, reviews} = data;
  const filtering = data.appliedGrade !== grade;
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
      privateFavorites={!(data.shareFavorites ?? favorites)} favorites={favorites} page={favoritesPage} setPage={setFavoritesPage}/>
    <Recommendations films={data.recommendations || []} editable={editable}/>
    <section className={styles.section} aria-labelledby="rated-heading">
      <div className={styles.sectionHead}>
        <h2 id="rated-heading">Filmes avaliados {!filtering && <span>{reviews.totalCount}</span>}</h2>
        <div className={styles.reviewTools}>
          <label className={styles.filter}>Filtrar por nota
            <select value={grade} onChange={e=>{setGrade(e.target.value);setReviewsPage(1);}}>
              <GradeOptions/>
            </select>
          </label>
          <button className={styles.viewToggle} type="button" aria-pressed={grid}
            aria-controls="rated-posters" aria-label={viewLabel} title={viewLabel}
            onClick={() => setGrid(value => !value)}>
            {grid ? <GalleryHorizontalEnd size={20} aria-hidden="true"/> : <Grid2X2 size={20} aria-hidden="true"/>}
          </button>
        </div>
      </div>
      {filtering ? <p role="status">Filtrando avaliações…</p> : <>
      <div aria-busy={isFetching}>
      {!reviews.items.length && <p>{grade?'Nenhum filme avaliado com essa nota.':'Ainda não há filmes avaliados.'}</p>}
      <ul id="rated-posters" aria-labelledby="rated-heading" key={grade + ':' + reviewsPage}
        className={grid ? styles.reviewGrid : styles.reviewRail} {...(grid ? {} : drag)}>
        {reviews.items.map(r => <li key={r.movieId}><ReviewPoster review={r}/></li>)}
      </ul></div>
      <Pages result={reviews} page={reviewsPage} setPage={setReviewsPage} label="Páginas de avaliações" />
      </>}
    </section>
    {!!data.lists?.length && <PublishedLists owner={person.id} lists={data.lists}/>}
    <ProfileComments profile={data}/>
    {data.activity && <ActivityCalendar days={data.activity} own={own}/>}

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
