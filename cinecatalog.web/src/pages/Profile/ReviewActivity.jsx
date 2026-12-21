import { Grade } from '../../components/Grade/Grade';
/** Guarda apenas os cursores visitados; os registros são carregados por categoria. */
import { useScreenDirectory } from '../../context/ScreenDirectory';
import { useState } from 'react';
import { ArrowLeft, Eye, Heart, Bookmark, MessageSquare, Film } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import { confirmAction } from '../../utils/confirmAction';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { slugify } from '../../utils/slugify';
import { Button } from '../../components/ui';
import ReviewText from '../../components/ReviewText';
import ReviewTimestamp from '../MovieDetails/ReviewTimestamp';
import styles from './Profile.module.css';

const action = {opened:'Abriu o filme',favorited:'Marcou como favorito',unfavorited:'Removeu dos favoritos',saved:'Salvou em Quero assistir',unsaved:'Removeu de Quero assistir',reviewed:'Avaliou o filme',reviewEdited:'Editou a avaliação',reviewRemoved:'Removeu a avaliação'};

const icons={opened:Eye,favorited:Heart,unfavorited:Heart,saved:Bookmark,unsaved:Bookmark,reviewed:MessageSquare,reviewEdited:MessageSquare,reviewRemoved:MessageSquare};
function EventIcon({kind}) {const Icon=icons[kind]??Film;return <span className={styles.activityIcon} aria-hidden="true"><Icon size={20}/></span>;}

export default function ReviewActivity() {
  const directory=useScreenDirectory();
  const { user } = useAuth();
  const [cursors, setCursors] = useState([null]);
  const cursor = cursors.at(-1);
  const page = cursors.length;
  const [group,setGroup]=useState(null);
  const reviewsOnly=group==='comments';
  const groups=[['films','Filmes abertos'],['watched','Assistidos'],['searches','Pesquisas recentes'],['comments','Comentários e notas'],['favorites','Favoritos'],['watchlist','Quero assistir'],['reviews','Alterações nas avaliações']];
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['review-activity', user.id, group, cursor], enabled:!!group,
    gcTime:0,
    queryFn: async ({ signal }) => {
      if (group==='searches') return {items:(await api.get('/api/me/searches',{signal})).data};
      const params = cursor ? {group, cursor} : {group};
      return (await api.get('/api/me/activity/history', {params, signal})).data;
    },
  });
  const clear = useMutation({
    mutationFn: () => api.delete('/api/me/searches'),
    onSuccess() { if (group==='searches') refetch(); toast.success('Histórico de pesquisas apagado.'); },
    onError() { toast.error('Não foi possível limpar as pesquisas.'); }
  });

  return <section className={`${styles.container} ${styles.activityPage}`} aria-labelledby="activity-title">
    {(!directory || directory.visible('/perfil')) && <Link to="/perfil" className={styles.backLink}><ArrowLeft size={16} aria-hidden="true"/> Voltar ao perfil</Link>}
    <header className={styles.headerSection}>
      <h1 id="activity-title" className={styles.title}>Minha atividade</h1>
      <p className={styles.subtitle}>Só você vê este histórico de visitas, playlists e avaliações. As ações mais recentes aparecem primeiro.</p>
    </header>
    {groups.map(([key,label])=><div key={key}><button className={styles.groupToggle} aria-expanded={group===key} aria-controls={'activity-'+key} onClick={()=>{setGroup(group===key?null:key);setCursors([null]);}}>{label}<span aria-hidden="true">{group===key?'−':'+'}</span></button>
    {group===key &&     <div id={'activity-'+key} className={styles.activityFeed}>
      {isLoading ? <p role="status">Carregando atividade…</p> : isError ?
        <p role="alert">Não foi possível carregar sua atividade. <button type="button" onClick={() => refetch()}>Tentar novamente</button></p>
        : data?.items.length && group==='searches' ? <>
          <ul className={styles.activityList}>{data.items.map(item => <li key={item.term}>
            <EventIcon kind="searches"/><div><Link to={'/catalogo?q='+encodeURIComponent(item.term)}>{item.term}</Link>
            <small><ReviewTimestamp value={item.at} withTime/></small></div>
          </li>)}</ul>
          <Button variant="danger" disabled={clear.isPending} onClick={async()=>{
            if(await confirmAction({title:'Apagar pesquisas recentes?',text:'Esta ação não pode ser desfeita.',confirm:'Apagar',destructive:true})) clear.mutate();
          }}>Limpar pesquisas</Button>
        </> : data?.items.length ? <ul className={styles.activityList}>{data.items.map(item =>
          <li key={item.id ?? item.movieId}>
            <EventIcon kind={reviewsOnly?'reviewed':item.kind}/><div><Link to={`/filme/${item.movieId}/${slugify(item.movieTitle)}`}>{item.movieTitle}</Link>
            <small>{reviewsOnly ? <Grade value={item.rating}/> : item.kind==='watched'?'Assistido':action[item.kind]}{item.activityAt && <> · <ReviewTimestamp value={item.activityAt} withTime/></>}</small>
            {reviewsOnly && item.comment && <ReviewText review={item}/>}</div>
          </li>)}</ul> : <p>{page === 1 ? 'Nenhuma atividade registrada ainda.' : 'Não há mais atividades nesta página.'}</p>}
      {(page > 1 || data?.nextCursor) && <nav className={styles.activityNav} aria-label="Páginas de atividade">
        <Button variant="secondary" disabled={page === 1 || isLoading} onClick={() => setCursors(cursors.slice(0, -1))}>Anterior</Button>
        <span aria-live="polite">Página {page}</span>
        <Button variant="secondary" disabled={!data?.nextCursor} onClick={() => setCursors([...cursors, data.nextCursor])}>Próxima</Button>
      </nav>}
    </div>}</div>)}
  </section>;
}
