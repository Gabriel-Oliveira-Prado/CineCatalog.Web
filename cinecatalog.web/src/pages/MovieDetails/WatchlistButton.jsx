/** Inclui ou remove um filme da lista Quero assistir da conta autenticada. */
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Bookmark } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { useWatchlist } from '../../hooks/useWatchlist';
import { Button } from '../../components/ui';
import api from '../../services/api';

export default function WatchlistButton({movieId, featured = false}) {
  const { user } = useAuth();
  const list = useWatchlist();
  const client = useQueryClient();
  const saved = list.data?.some(movie => movie.id === movieId) ?? false;
  const toggle = useMutation({
    mutationFn: () => saved ? api.delete(`/api/watchlist/${movieId}`) : api.put(`/api/watchlist/${movieId}`),
    onSuccess: async () => {
      await client.invalidateQueries({queryKey:['watchlist', user.id]});
      toast.success(saved ? 'Removido de Quero assistir.' : 'Salvo em Quero assistir.');
    },
    onError: () => toast.error('Não foi possível atualizar Quero assistir. Tente novamente.'),
  });
  if (list.isError) return <Button variant="secondary" onClick={() => list.refetch()}>Recarregar Quero assistir</Button>;
  const label = featured ? 'Adicionar à lista' : 'Quero assistir';
  return <Button variant={saved ? 'accent' : 'primary'} disabled={!list.isSuccess}
    isLoading={toggle.isPending} onClick={() => toggle.mutate()} aria-label={saved ? 'Na lista: Quero assistir' : label} aria-pressed={saved}
    leftIcon={<Bookmark size={16} aria-hidden="true" fill={saved ? 'currentColor' : 'none'} />}>
    {saved ? 'Na lista' : featured ? label :
      <><span data-watch="long">Quero assistir</span><span data-watch="short">Quero ver</span></>}
  </Button>;
}
