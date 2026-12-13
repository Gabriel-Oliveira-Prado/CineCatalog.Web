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

  if (!stats?.rated) return null;
  const hours = Math.floor(stats.minutes / 60);
  const minutes = stats.minutes % 60;
  const time = [hours && hours + 'h', minutes && minutes + 'min'].filter(Boolean).join(' ');
  const metrics = [
    ['Filmes avaliados', stats.rated, 'Cada filme com nota conta uma vez, mesmo que a avaliação seja editada.'],
    ['Nota média', <>{stats.average.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} <small>/ 5</small></>,
      'Média de todas as notas dadas por este perfil, de 1 a 5 estrelas.'],
    ['Tempo assistido estimado', time || 'Sem duração', stats.knownDurations < stats.rated
      ? 'Soma a duração dos filmes avaliados. Filmes sem duração conhecida ficam de fora.'
      : 'Soma a duração de todos os filmes avaliados por este perfil.'],
    ['Gêneros favoritos', stats.genres.length ? stats.genres.join(' · ') : 'Sem notas de 4 ou 5 estrelas',
      'Os três gêneros mais frequentes entre os filmes que receberam 4 ou 5 estrelas.'],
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
  const { data, fetchNextPage, isFetchingNextPage, isFetchNextPageError, hasNextPage } = useInfiniteQuery({
    queryKey: ['profile-comments', person.id, recentComments[0]?.date, recentComments.length, hasMoreComments],
    initialPageParam: 1,
    initialData: { pages: [{ items: recentComments, hasNextPage: hasMoreComments }], pageParams: [1] },
    enabled: false,
    gcTime: 0,
    retry: false,
    queryFn: async ({ pageParam, signal }) =>
      (await api.get('/api/profiles/' + person.id + '/comments', { params:{ page: pageParam }, signal })).data,
    getNextPageParam: (last, pages) => last.hasNextPage ? pages.length + 1 : undefined,
  });
  // Uma edição pode mudar a ordem entre duas consultas. Não repita o mesmo filme.
  const items = new Map();
  for (const page of data.pages) for (const item of page.items) {
    if (!items.has(item.movieId)) items.set(item.movieId, item);
  }
  return <RecentComments comments={[...items.values()]}>
    {hasNextPage && <div className={styles.actions}>
      {isFetchNextPageError && <p role="alert">Não foi possível carregar mais comentários.</p>}
      <Button isLoading={isFetchingNextPage} onClick={() => fetchNextPage()}>
        {isFetchNextPageError ? 'Tentar novamente' : 'Mostrar mais'}
      </Button>
    </div>}
  </RecentComments>;
}

// Só exibe avaliações com texto; o link abre a ficha do filme comentado.
export function RecentComments({ comments, children }) {
  if (!comments?.length) return null;
  return <section className={styles.section} aria-labelledby="recent-comments">
    <h2 id="recent-comments">Últimos comentários</h2>
    <ol className={styles.comments}>
      {comments.map(item => {
        return <li key={item.movieId}>
          {item.imageUrl && <img src={item.imageUrl} width="60" height="90" alt="" loading="lazy" />}
          <div>
            <Link to={'/filme/' + item.movieId + '/' + slugify(item.title)}>{item.title}</Link>
            <small><strong>{item.rating}/5</strong> · {item.edited && 'Editado em '}
              <ReviewTimestamp value={item.date}/>
            </small>
            <ReviewText review={item} key={item.date}/>
          </div>
        </li>;
      })}
    </ol>
    {children}
  </section>;
}
