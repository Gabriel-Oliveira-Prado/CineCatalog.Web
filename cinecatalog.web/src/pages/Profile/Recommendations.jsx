import { useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { X, Plus, Film } from 'lucide-react';
import { Button } from '../../components/ui';
import MovieCard from '../../components/MovieCard/MovieCard';
import api from '../../services/api';
import { useDebounce } from '../../hooks/useDebounce';
import styles from './SocialProfile.module.css';
import shared from '../Community/Community.module.css';
import ui from './Curation.module.css';

function PickCard({movie, chosen, onClick}) {
  const [failed,setFailed]=useState(false);
  const name = [movie.title, movie.releaseYear].filter(Boolean).join(' ');
  return <button type="button" className={ui.movie} onClick={onClick}
    aria-label={(chosen ? 'Retirar ' : 'Adicionar ')+name} title={name}>
    <span className={ui.art}>
      {movie.imageUrl && !failed
        ? <img src={movie.imageUrl.replace('/t/p/w500/','/t/p/w185/')} loading="lazy" alt="" onError={()=>setFailed(true)}/>
        : <Film size={26} aria-hidden/>}
      <span className={chosen ? ui.remove : ui.add}>
        {chosen ? <X size={17} aria-hidden/> : <Plus size={17} aria-hidden/>}
      </span>
    </span>
    <strong>{movie.title}</strong>
    {movie.releaseYear > 0 && <small>{movie.releaseYear}</small>}
  </button>;
}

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
  const trending = useQuery({
    queryKey:['movies','home-trending'], enabled:!input.trim() && picks.length < 8,
    queryFn:async ({signal})=>(await api.get('/api/Movies/trending',{signal})).data,
    staleTime:60_000, retry:false, refetchOnWindowFocus:false,
  });
  const source = input.trim() ? search : trending;
  const options = (source.data ?? []).filter(m=>!picks.some(p=>p.id===m.id));
  const select = useMutation({
    mutationFn:async movie => {
      if (!movie.id.startsWith('external-')) return movie;
      const {data} = await api.get('/api/Movies/external/'+movie.id.slice(9));
      return {...movie, ...data, imageUrl:data.imageUrl || movie.imageUrl};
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
    <h2>Escolher recomendações <span aria-live="polite">{picks.length}/8</span></h2>
    <p>As recomendações são públicas, mesmo quando seus favoritos são privados.</p>
    <fieldset disabled={busy} className={ui.picker}>
      {picks.length < 8 && <input type="search" value={input} maxLength={120} aria-label="Buscar filme"
        placeholder="Buscar filme pelo título" onChange={e=>setInput(e.target.value)}/>}
      {!!picks.length && <div className={ui.chosen} role="group" aria-label="Filmes escolhidos">
        {picks.map(m=><PickCard key={m.id} movie={m} chosen onClick={()=>setPicks(picks.filter(x=>x.id!==m.id))}/>)}
      </div>}
      {picks.length===8 ? <p role="status">Limite de oito filmes. Retire um para escolher outro.</p> :
        input.trim().length===1 ? <p role="status">Digite pelo menos duas letras.</p> :
        (input.trim() && input.trim()!==term) || source.isLoading ? <p role="status">Buscando filmes…</p> :
        source.isError ? <p role="alert">Não foi possível carregar os filmes. <button onClick={()=>source.refetch()}>Tentar novamente</button></p> :
        !options.length ? <p role="status">{input.trim()?'Nenhum outro filme encontrado.':'Busque um título para recomendar.'}</p> :
        <div key={term} className={ui.results} role="group" aria-label={input.trim()?'Resultados da busca':'Filmes em alta'}>
          <h3>{input.trim()?'Resultados da busca':'Em alta'}</h3>
          {options.map(m=><PickCard key={m.id} movie={m} onClick={()=>select.mutate(m)}/>)}
        </div>}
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
    {editable && <dialog ref={dialog} className={shared.dialog+' '+ui.chooser} aria-label="Escolher recomendações" onClose={()=>setOpen(false)}>
      {open && <Editor films={films} close={()=>dialog.current?.close()}/>}
    </dialog>}
  </section>;
}
