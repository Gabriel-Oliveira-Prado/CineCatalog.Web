import {useState,useId} from 'react';
import {UsersRound} from 'lucide-react';
import {useQuery} from '@tanstack/react-query';
import {useRailDrag} from '../../hooks/useRailDrag';
import api from '../../services/api';
import styles from './MovieDetails.module.css';
export default function CastPanel({movie}){
  const drag = useRailDrag();
  const [open,setOpen]=useState(false),panel=useId();
  const query=useQuery({queryKey:['cast',movie.id],enabled:open,staleTime:3600000,queryFn:async({signal})=>(await api.get('/api/Movies/'+movie.id+'/cast',{signal})).data});
  const fallback=movie.cast.split(',').map(name=>({name:name.trim()})).filter(p=>p.name);
  return <section><h3 className={styles.sectionTitle}>Elenco principal</h3><div className={styles.castLine}><p>{movie.cast}</p>
    <button aria-expanded={open} aria-controls={panel} aria-label={open?'Ocultar cards do elenco':'Ver cards do elenco'} onClick={()=>setOpen(!open)}><UsersRound size={21}/></button></div>
    {open && <div id={panel}>{query.isPending?<p role="status">Carregando elenco…</p>:<>
    {query.isError && <p>Fotos indisponíveis. <button onClick={()=>query.refetch()}>Tentar novamente</button></p>}
    <ul {...drag} className={styles.castCards}>{(query.data?.length?query.data:fallback).map((p,i)=><li key={i}>
      <div>{p.photoUrl?<img src={p.photoUrl} alt="" loading="lazy" onError={e=>{e.currentTarget.hidden=true;}}/>:<UsersRound size={32} aria-hidden="true"/>}</div>
      <strong>{p.name}</strong>{p.character && <small>{p.character}</small>}</li>)}</ul></>}</div>}</section>;
}
