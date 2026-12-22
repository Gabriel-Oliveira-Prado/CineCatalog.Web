import { GradeOptions } from '../../components/Grade/Grade';
import CompactCount from '../../components/CompactCount';
import { formatCount } from '../../utils/count';
import ErrorPage from '../NotFound/NotFound';
import { useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { GalleryHorizontalEnd, Grid2X2, Settings, ChevronDown, Rows3 } from 'lucide-react';
import { useRailDrag } from '../../hooks/useRailDrag';
import { useQuery, keepPreviousData, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { Button } from '../../components/ui';
import ReviewTiers, { ReviewDialog } from './ReviewTiers';
import MovieCard from '../../components/MovieCard/MovieCard';
import ActivityCalendar from './ActivityCalendar';
import Recommendations from './Recommendations';
import {useScreenDirectory} from '../../context/ScreenDirectory';
import ProfileCover from './ProfileCover';
import ProfileEditor from './ProfileEditor';
import { Stats, ProfileComments } from './ProfileInsights';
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

const views = [
  {key:'tiers', label:'Ver em tier list', icon:Rows3},
  {key:'rail', label:'Ver em fileiras', icon:GalleryHorizontalEnd},
  {key:'grid', label:'Ver em grade', icon:Grid2X2},
];

function PublishedList({ owner, listId }) {
  const [page, setPage] = useState(1);
  const query = useQuery({
    queryKey:['published-list', owner, listId, page], gcTime:0,
    queryFn:async ({signal}) => (await api.get('/api/profiles/'+owner+'/lists/'+listId, {params:{page},signal})).data,
  });
  if (query.isPending) return <p role="status">Carregando filmes…</p>;
  if (query.isError) return <Button onClick={()=>query.refetch()}>Tentar novamente</Button>;
  return <>
    {query.data.items.length === 0 ? <p>Não há filmes disponíveis nesta playlist.</p> :
      <ul className={styles.reviewGrid}>
        {query.data.items.map(movie=><li key={movie.id}><MovieCard movie={movie}/></li>)}
      </ul>}
    <Pages result={query.data} page={page} setPage={setPage} label="Páginas da playlist"/>
  </>;
}

function CopyPlaylist({list,user}) {
  const [name,setName]=useState(list.name);
  const client=useQueryClient();
  const copy=useMutation({
    mutationFn:()=>api.post('/api/me/lists/'+list.id+'/copy',{name:name.trim()}),
    onSuccess:()=>{
      client.invalidateQueries({queryKey:['personal-lists',user.id]});
      toast.success('Cópia privada salva em Playlists.');
    },
    onError:e=>toast.error(e.message),
  });
  if(copy.isSuccess)return <Link to="/listas">Ver cópia em Playlists</Link>;
  return <form className={styles.copy} onSubmit={e=>{e.preventDefault();if(name.trim())copy.mutate();}}>
    <label>Nome da cópia privada<input maxLength={80} required value={name} onChange={e=>setName(e.target.value)}/></label>
    <Button type="submit" disabled={!name.trim() || copy.isPending}>Salvar uma cópia</Button>
  </form>;
}

function PublishedLists({ owner, lists, copyUser }) {
  const [open, setOpen] = useState(null);
  return <section className={styles.section} aria-labelledby="lists-heading">
    <h2 id="lists-heading">Playlists <span>{lists.length}</span></h2>
    {lists.map(list=><div className={styles.published} key={list.id}>
      <button type="button" aria-expanded={open===list.id}
        onClick={()=>setOpen(open===list.id ? null : list.id)}>
        <ChevronDown size={18} aria-hidden/>
        <span>{list.name}</span>
        <small>{list.count} {list.count===1?'filme':'filmes'}</small>
      </button>
      {open===list.id && copyUser && <CopyPlaylist user={copyUser} list={list}/>}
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
  const [view,setView] = useState('tiers');
  const [selected,setSelected] = useState(null);
  function filterGrade(value) {
    setGrade(value);
    setReviewsPage(1);
  }
  function changeView(mode) {
    if (mode === 'tiers') setReviewsPage(1);
    setView(mode);
  }
  const drag = useRailDrag();
  const {data, isLoading, isFetching, error, refetch} = useQuery({queryKey:['social-profile',id,mine,favoritesPage,reviewsPage,grade], placeholderData:keepPreviousData,
    gcTime:0, refetchOnWindowFocus:true, retry:false,
    queryFn:async ({signal})=>{
      const path = mine ? '/api/profiles/me' : `/api/profiles/${encodeURIComponent(id)}`;
      const {data} = await api.get(path,{params:{favoritesPage,reviewsPage,grade:grade||undefined},signal});
      // Outra aba pode ter trocado a sessão desde que o menu foi aberto.
      if (mine && data.person.id !== id) await refreshProfile();
      return {...data, appliedGrade:grade, appliedPage:reviewsPage};
    }});
  if (isLoading) return <p role="status">Carregando perfil…</p>;
  if (error) return <ErrorPage status={mine && error.status === 404 ? 401 : error.status ?? 500} resource="perfil" retry={refetch}/>;
  const {person, favorites, reviews} = data;
  const filtering = data.appliedGrade !== grade || data.appliedPage !== reviewsPage;
  const tierMode = view === 'tiers';
  const tiers = grade ? [{rating:Number(grade),totalCount:reviews.totalCount,items:reviews.items}] : data.tiers ?? [];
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
      {own && (!directory || directory.visible('/seguindo')) ? <>
        <Link to="/seguindo?aba=followers" title={formatCount(data.followers ?? 0).exact}>{formatCount(data.followers ?? 0).short} {data.followers===1?'seguidor':'seguidores'}</Link>
        <Link to="/seguindo?aba=following" title={formatCount(data.followingCount ?? 0).exact}>Seguindo {formatCount(data.followingCount ?? 0).short}</Link>
        <Link to="/seguindo?aba=interactions">Interações</Link>
        <Link to="/seguindo?aba=search">Buscar pessoas</Link>
        <Link to="/seguindo">Feed</Link>
      </> : <>
        <CompactCount value={data.followers} singular="seguidor" plural="seguidores"/>
        <span>Seguindo <CompactCount value={data.followingCount}/></span>
        {!own && user && (!directory || directory.visible('/seguindo')) && <FollowButton author={person.id}/>}
      </>}
    </div>
    <Stats stats={data.stats}/>
    <Highlights films={data.highlights || []} editable={editable && (!directory || directory.visible('/favoritos'))}
      privateFavorites={!(data.shareFavorites ?? favorites)} favorites={favorites} page={favoritesPage} setPage={setFavoritesPage}/>
    <section className={styles.section} aria-labelledby="rated-heading">
      <div className={styles.sectionHead}>
        <h2 id="rated-heading">Filmes avaliados {!filtering && <CompactCount value={reviews.totalCount}/>}</h2>
        <div className={styles.reviewTools}>
          <label className={styles.filter}>Filtrar por nota
            <select value={grade} onChange={e=>filterGrade(e.target.value)}>
              <GradeOptions/>
            </select>
          </label>
          <div role="group" aria-label="Visualização dos filmes" className={styles.modes}>
            {views.map(({key,label,icon:Icon})=>
              <button key={key} className={styles.viewToggle} type="button" aria-pressed={view===key}
                aria-label={label} title={label} onClick={()=>changeView(key)}>
                <Icon size={19} aria-hidden/>
              </button>)}
          </div>
        </div>
      </div>
      <div aria-busy={isFetching}>
        {filtering ? <p role="status">Filtrando avaliações…</p> :
          !reviews.items.length ? <p>{grade?'Nenhum filme avaliado com essa nota.':'Ainda não há filmes avaliados.'}</p> :
          tierMode ? <>
            <p className={styles.caption}>{own ? 'Sua nota' : 'A nota do perfil'} define a fileira. A média geral aparece em cada cartaz.</p>
            <ReviewTiers tiers={tiers} own={own} onOpen={setSelected} key={grade+':'+reviewsPage}
              onShowAll={grade ? undefined : value=>{filterGrade(value); changeView('grid');}}/>
          </> : (
            <ul aria-labelledby="rated-heading" key={grade + ':' + reviewsPage}
              className={view==='grid' ? styles.reviewGrid : styles.reviewRail} {...(view==='grid' ? {} : drag)}>
              {reviews.items.map(r => <li key={r.movieId}>
                <MovieCard movie={{id:r.movieId,title:r.movieTitle,imageUrl:r.imageUrl,
                  releaseYear:r.releaseYear,averageRating:r.averageRating}}
                  reviewRating={r.rating} own={own} onReview={()=>setSelected(r)}/>
              </li>)}
            </ul>
          )}
        {(!tierMode || grade) && !filtering && <Pages result={reviews} page={reviewsPage} setPage={setReviewsPage} label="Páginas de avaliações"/>}
      </div>
      {selected && <ReviewDialog review={selected} own={own} onClose={()=>setSelected(null)}/>}
    </section>
    {data.activity && <ActivityCalendar days={data.activity} own={own}/>}
    <Recommendations films={data.recommendations || []} editable={editable}/>
    {!!data.lists?.length && <PublishedLists owner={person.id} lists={data.lists} copyUser={!own && (!directory || directory.visible('/listas')) && user}/>}
    <ProfileComments profile={data}/>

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
