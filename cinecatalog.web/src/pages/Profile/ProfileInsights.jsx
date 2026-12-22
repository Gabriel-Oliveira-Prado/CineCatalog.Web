import { Grade } from '../../components/Grade/Grade';
import { formatCount } from '../../utils/count';
import { useEffect, useId, useRef, useState } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import api from '../../services/api';
import { Button } from '../../components/ui';
import { Link } from 'react-router-dom';
import ReviewText from '../../components/ReviewText';
import ReviewTimestamp from '../MovieDetails/ReviewTimestamp';
import { slugify } from '../../utils/slugify';
import styles from './SocialProfile.module.css';

export function Stats({ stats }) {
  const [active, setActive] = useState(null);
  const group = useRef(null);
  const id = useId();
  useEffect(() => {
    if (active === null) return;
    const dismiss = event => {
      if (event.key === 'Escape' || !group.current?.contains(event.target)) setActive(null);
    };
    document.addEventListener('keydown', dismiss);
    document.addEventListener('pointerdown', dismiss);
    return () => {
      document.removeEventListener('keydown', dismiss);
      document.removeEventListener('pointerdown', dismiss);
    };
  }, [active]);

  if (!stats?.rated && !stats?.distinctMovies) return null;
  const hours = Math.floor(stats.minutes / 60);
  const minutes = stats.minutes % 60;
  const time = [hours && hours + 'h', minutes && minutes + 'min'].filter(Boolean).join(' ');
  const metrics = [
    ['Filmes avaliados', formatCount(stats.rated).short, formatCount(stats.rated).exact + ' no total. Cada filme com nota conta uma vez, mesmo que a avaliação seja editada.'],
    ['Nota média', stats.rated ? <Grade value={stats.average} label="Nota média"/> : 'Sem notas',
      'Média de todas as notas dadas por este perfil, arredondada para a letra mais próxima.'],
    ['Tempo assistido estimado', time || 'Sem duração',
      (stats.includesFavorites ? 'Soma a duração dos filmes avaliados e favoritos, sem repetir títulos.' : 'Soma apenas a duração dos filmes avaliados. Os favoritos deste perfil são privados.')
      + ' Filmes sem duração conhecida ficam de fora.'],
    ['Gêneros favoritos', stats.genres.length ? stats.genres.join(' · ') : 'Sem notas de B, A ou S',
      'Os três gêneros mais frequentes entre os filmes que receberam B, A ou S.'],
  ];
  return <section className={styles.insights} aria-label="Estatísticas do perfil">
    <dl ref={group}>
      {metrics.map(([label, value, hint], index) => {
        const open = active === index;
        const hintId = id + '-' + index;
        return <div key={label}
          onPointerEnter={e => { if (e.pointerType !== 'touch') setActive(index); }}
          onPointerLeave={e => { if (e.pointerType !== 'touch') setActive(null); }}>
          <dt><button type="button" aria-describedby={open ? hintId : undefined}
            onFocus={e => { if (e.target.matches(':focus-visible')) setActive(index); }}
            onBlur={() => setActive(null)}
            onClick={() => setActive(open ? null : index)}>{label}</button></dt>
          <dd>{value}{open && <span role="tooltip" id={hintId} className={styles.hint}>{hint}</span>}</dd>
        </div>;
      })}
    </dl>
  </section>;
}

// A primeira página vem com o perfil. As próximas só são consultadas ao pedir mais.
export function ProfileComments({ profile }) {
  const { person, recentComments = [], hasMoreComments } = profile;
  const [oldest,setOldest] = useState(false);
  const { data, fetchNextPage, isFetchingNextPage, isFetchNextPageError, hasNextPage, isError, refetch } = useInfiniteQuery({
    queryKey: ['profile-comments', person.id, recentComments[0]?.date, recentComments.length, hasMoreComments,oldest],
    initialPageParam: 1,
    initialData: oldest ? undefined : { pages: [{ items: recentComments, hasNextPage: hasMoreComments }], pageParams: [1] },
    enabled:oldest, refetchOnWindowFocus:false,
    gcTime: 0,
    retry: false,
    queryFn: async ({ pageParam, signal }) =>
      (await api.get('/api/profiles/' + person.id + '/comments', { params:oldest ? {page:pageParam,oldest:true} : {page:pageParam}, signal })).data,
    getNextPageParam: (last, pages) => last.hasNextPage ? pages.length + 1 : undefined,
  });
  // Uma edição pode mudar a ordem entre duas consultas. Não repita o mesmo filme.
  const items = new Map();
  if (!recentComments.length) return null;
  for (const page of data?.pages ?? []) for (const item of page.items) {
    if (!items.has(item.movieId)) items.set(item.movieId, item);
  }
  return <RecentComments comments={[...items.values()]} tools={
    <label className={styles.filter}>Ordenar comentários
      <select value={oldest?'old':'new'} onChange={e=>setOldest(e.target.value==='old')}>
        <option value="new">Mais recentes</option><option value="old">Mais antigos</option>
      </select>
    </label>}>
    {!data && (isError ? <Button onClick={()=>refetch()}>Tentar novamente</Button> : <p role="status">Carregando…</p>)}
    {hasNextPage && <div className={styles.actions}>
      {isFetchNextPageError && <p role="alert">Não foi possível carregar mais comentários.</p>}
      <Button isLoading={isFetchingNextPage} onClick={() => fetchNextPage()}>
        {isFetchNextPageError ? 'Tentar novamente' : 'Mostrar mais'}
      </Button>
    </div>}
  </RecentComments>;
}

// Só exibe avaliações com texto; o link abre a ficha do filme comentado.
export function RecentComments({ comments, children, tools }) {
  if (!comments?.length && !tools) return null;
  return <section className={styles.section} aria-labelledby="recent-comments">
    <div className={styles.sectionHead}><h2 id="recent-comments">Comentários</h2>{tools}</div>
    <ol className={styles.comments}>
      {comments.map(item => {
        return <li key={item.movieId}>
          {item.imageUrl && <img src={item.imageUrl} width="60" height="90" alt="" loading="lazy" />}
          <div>
            <Link to={'/filme/' + item.movieId + '/' + slugify(item.title)}>{item.title}</Link>
            <small><Grade value={item.rating}/> · {item.edited && 'Editado em '}
              <ReviewTimestamp value={item.date}/>
            </small>
            <ReviewText review={item} key={item.date}/>
            {item.reviewId && <Link className={styles.conversationLink}
              to={'/filme/'+item.movieId+'?conversa='+item.reviewId}>Abrir conversa</Link>}
          </div>
        </li>;
      })}
    </ol>
    {children}
  </section>;
}
