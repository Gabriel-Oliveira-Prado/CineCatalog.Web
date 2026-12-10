import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { slugify } from '../../utils/slugify';
import { Button } from '../../components/ui';
import styles from './Profile.module.css';

export default function ReviewActivity() {
  const { user } = useAuth();
  const [page, setPage] = useState(1);
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['review-activity', user.id, page],
    queryFn: async ({ signal }) => (await api.get('/api/Movies/me/reviews', { params: { page }, signal })).data,
  });

  return <section className={styles.container} aria-labelledby="activity-title">
    <Link to="/perfil" className={styles.backLink}>Voltar ao perfil</Link>
    <header className={styles.headerSection}>
      <h1 id="activity-title" className={styles.title}>Minha atividade</h1>
      <p className={styles.subtitle}>Suas avaliações e comentários, dos mais recentes aos mais antigos.</p>
    </header>
    <div>
      {isLoading ? <p role="status">Carregando avaliações…</p> : isError ?
        <p role="alert">Não foi possível carregar sua atividade. <button type="button" onClick={() => refetch()}>Tentar novamente</button></p>
        : data?.items.length ? <ul className={styles.activityList}>{data.items.map(item =>
          <li key={item.movieId}>
            <Link to={`/filme/${item.movieId}/${slugify(item.movieTitle)}`}>{item.movieTitle}</Link>
            <small>Nota {item.rating}/5 · {new Date(item.activityAt).toLocaleDateString('pt-BR')}</small>
            {item.comment && <p>{item.comment}</p>}
          </li>)}</ul> : <p>{page === 1 ? 'Você ainda não avaliou nenhum filme.' : 'Não há mais avaliações nesta página.'}</p>}
      {(page > 1 || data?.hasNextPage) && <nav className={styles.activityNav} aria-label="Páginas de atividade">
        <Button variant="secondary" disabled={page === 1} onClick={() => setPage(page - 1)}>Anterior</Button>
        <span>Página {page}</span>
        <Button variant="secondary" disabled={!data?.hasNextPage} onClick={() => setPage(page + 1)}>Próxima</Button>
      </nav>}
    </div>
  </section>;
}
