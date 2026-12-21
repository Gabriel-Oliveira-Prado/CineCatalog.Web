import { Eye } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Button } from '../../components/ui';
import api from '../../services/api';

// Assistir não atribui nota e não altera as listas pessoais.
export default function WatchedButton({ movieId, userId }) {
  const client = useQueryClient();
  const key = ['watched',userId,movieId];
  const path = '/api/me/watched/' + movieId;
  const seen = useQuery({
    queryKey:key, queryFn:async ({signal}) => (await api.get(path,{signal})).data === true,
    enabled:!!userId, gcTime:0, retry:false
  });
  const update = useMutation({
    mutationFn: () => seen.data ? api.delete(path) : api.put(path),
    onSuccess() {
      client.setQueryData(key,!seen.data);
      client.invalidateQueries({queryKey:['review-activity',userId]});
      toast.success(seen.data ? 'Removido dos assistidos.' : 'Marcado como assistido.');
    },
    onError: () => toast.error('Não foi possível atualizar os assistidos.')
  });
  return <Button leftIcon={<Eye size={16} aria-hidden/>} variant={seen.data?'watched':'primary'}
    aria-pressed={!!seen.data} isLoading={update.isPending} disabled={seen.isPending}
    onClick={() => seen.isError ? seen.refetch() : update.mutate()}>
    {seen.isError ? 'Recarregar' : seen.data ? 'Assistido' : 'Já vi'}
  </Button>;
}
