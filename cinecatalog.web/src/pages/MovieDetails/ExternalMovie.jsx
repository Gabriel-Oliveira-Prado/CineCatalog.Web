import { useQuery } from '@tanstack/react-query';
import { Link, Navigate, useParams } from 'react-router-dom';
import api from '../../services/api';
import { Button } from '../../components/ui';

// Só importa o filme quando a pessoa abre a ficha; a URL final usa o ID local.
export default function ExternalMovie() {
  const { externalId, slug } = useParams();
  const { data, isError, refetch } = useQuery({
    queryKey: ['resolve-movie', externalId],
    queryFn: async () => (await api.get('/api/Movies/external/' + encodeURIComponent(externalId))).data,
    staleTime: 300000, retry: false,
  });
  if (isError) return <section><h1>Não foi possível abrir o filme</h1>
    <Button onClick={() => refetch()}>Tentar novamente</Button> <Link to="/catalogo">Voltar ao catálogo</Link>
  </section>;
  if (!data?.id) return <p role="status">Abrindo filme…</p>;
  return <Navigate replace to={'/filme/' + data.id + '/' + (slug || '')} />;
}
