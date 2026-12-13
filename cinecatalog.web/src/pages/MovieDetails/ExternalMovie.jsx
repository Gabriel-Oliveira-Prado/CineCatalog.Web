import { useQuery } from '@tanstack/react-query';
import { Navigate, useParams } from 'react-router-dom';
import api from '../../services/api';
import ErrorPage from '../NotFound/NotFound';

// Só importa o filme quando a pessoa abre a ficha; a URL final usa o ID local.
export default function ExternalMovie() {
  const { externalId, slug } = useParams();
  const { data, isError, error, refetch } = useQuery({
    queryKey: ['resolve-movie', externalId],
    queryFn: async () => (await api.get('/api/Movies/external/' + encodeURIComponent(externalId))).data,
    staleTime: 300000, retry: false,
  });
  if (isError) return <ErrorPage status={error?.status ?? 500} resource="filme" retry={refetch}/>;
  if (!data?.id) return <p role="status">Abrindo filme…</p>;
  return <Navigate replace to={'/filme/' + data.id + '/' + (slug || '')} />;
}
