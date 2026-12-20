import { useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { X, Plus } from 'lucide-react';
import { Button } from '../../components/ui';
import MovieCard from '../../components/MovieCard/MovieCard';
import api from '../../services/api';
import { useDebounce } from '../../hooks/useDebounce';
import styles from './SocialProfile.module.css';
import shared from '../Community/Community.module.css';
import ui from './Curation.module.css';

// O usuário publica uma seleção própria, sem expor a lista de favoritos.
function Editor({ films, close }) {
  const [picks,setPicks] = useState(films);
  const [input,setInput] = useState('');
  const term = useDebounce(input.trim(),300);
  const client = useQueryClient();
  const search = useQuery({
    queryKey:['pick-movies',term], enabled:term.length>=2 && input.trim()===term && picks.length<8,
    queryFn:async ({signal})=>(await api.get('/api/Movies/suggestions',{params:{q:term},signal})).data,
    staleTime:60_000, gcTime:0, retry:false, refetchOnWindowFocus:false,
  });
  const select = useMutation({
    mutationFn:async movie => {
      if (!movie.id.startsWith('external-')) return movie;
      const {data} = await api.get('/api/Movies/external/'+movie.id.slice(9));
      return {...movie,id:data.id};
    },
    onSuccess:movie=>{
      setPicks(list=>list.some(m=>m.id===movie.id) ? list : [...list,movie]);
      setInput('');
    },
    onError:()=>toast.error('Não foi possível carregar o filme.'),
  });
  const save = useMutation({
    mutationFn:()=>api.put('/api/profiles/me/recommendations',{movieIds:picks.map(m=>m.id)}),
    onSuccess:()=>{
      client.invalidateQueries({queryKey:['social-profile']});
      toast.success('Recomendações salvas.');
      close();
    },
    onError:()=>toast.error('Não foi possível salvar as recomendações.'),
  });
  const busy = select.isPending || save.isPending;
  return <>
    <h2>Escolher recomendações · {picks.length}/8</h2>
    <p>Estes filmes ficam públicos no seu perfil, mesmo que seus favoritos sejam privados.</p>
    <fieldset disabled={busy} className={ui.picker}>
      {picks.map(m=><button key={m.id} onClick={()=>setPicks(picks.filter(x=>x.id!==m.id))}
        aria-label={'Retirar '+m.title}>{m.title}<X size={18} aria-hidden/></button>)}
      {picks.length<8 && <>
        <label htmlFor="recommend-search">Buscar filme</label>
        <input id="recommend-search" type="search" value={input} maxLength={120}
          placeholder="Digite um título" onChange={e=>setInput(e.target.value)}/>
        {term.length>=2 && term===input.trim() && (search.isFetching ? <p role="status">Buscando…</p> :
          search.isError ? <p role="alert">Busca indisponível. Tente novamente.</p> :
          !search.data?.length ? <p>Nenhum filme encontrado.</p> : search.data.map(m=>
            <button key={m.id} disabled={picks.some(x=>x.id===m.id)} onClick={()=>select.mutate(m)}>
              <span>{m.title} {m.releaseYear || ''}</span><Plus size={18} aria-hidden/>
            </button>))}
      </>}
    </fieldset>
    <div className={shared.line}>
      <Button disabled={busy} onClick={()=>save.mutate()}>Salvar recomendações</Button>
      <Button variant="cancel" disabled={save.isPending} onClick={close}>Cancelar</Button>
    </div>
  </>;
}

export default function Recommendations({films,editable}) {
  const dialog=useRef(null);
  const [open,setOpen]=useState(false);
  if (!editable && !films.length) return null;
  return <section className={styles.section} aria-labelledby="picks-title">
    <div className={styles.sectionHead}>
      <h2 id="picks-title">{editable ? 'Filmes que você recomenda' : 'Filmes recomendados'}</h2>
      {editable && <Button size="sm" onClick={()=>{setOpen(true);dialog.current.showModal();}}>
        {films.length ? 'Editar recomendações' : 'Recomendar filmes'}</Button>}
    </div>
    {!!films.length && <ul className={styles.posters}>{films.map(m=>
      <li key={m.id}><MovieCard movie={m}/></li>)}</ul>}
    {editable && <dialog ref={dialog} className={shared.dialog} aria-label="Escolher recomendações" onClose={()=>setOpen(false)}>
      {open && <Editor films={films} close={()=>dialog.current?.close()}/>}
    </dialog>}
  </section>;
}
