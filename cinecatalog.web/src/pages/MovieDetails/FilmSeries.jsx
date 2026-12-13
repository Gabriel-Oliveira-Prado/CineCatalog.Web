import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '../../services/api';
import { useRailDrag } from '../../hooks/useRailDrag';
import { slugify } from '../../utils/slugify';
import styles from './MovieDetails.module.css';

// Mantém o filme aberto na sequência, mas sem criar um link para ele mesmo.
export default function FilmSeries({ id }) {
  const drag = useRailDrag();
  const { data } = useQuery({
    queryKey: ['collection', id],
    queryFn: async ({ signal }) => (await api.get('/api/Movies/' + id + '/collection', { signal })).data || null,
    enabled: Boolean(id), staleTime: 3600000, retry: false,
  });
  if (!data?.items?.length) return null;

  return <section aria-label="Filmes da franquia">
    <h3 className={styles.sectionTitle}>Filmes da franquia</h3>
    <ol {...drag} className={styles.series} aria-label={data.name}>
      {data.items.map(movie => {
        const content = <>
          {movie.imageUrl ? <img loading="lazy" src={movie.imageUrl} alt=""/> : <span className={styles.noPoster}/>}
          <small>{movie.releaseYear || 'Sem data'}{movie.current && ' · Nesta página'}</small>
          <strong>{movie.title}</strong>
        </>;
        return <li key={movie.id}>
          {movie.current ? <div aria-current="page">{content}</div> :
            <Link to={'/filme/' + movie.id.replace(/^external-/, 'externo/') + '/' + slugify(movie.title)}>{content}</Link>}
        </li>;
      })}
    </ol>
  </section>;
}
