import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useVirtualizer } from '@tanstack/react-virtual';
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Search, UserRoundMinus } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { avatarSource } from '../../utils/avatarSource';
import { confirmAction } from '../../utils/confirmAction';
import api from '../../services/api';
import { Button } from '../../components/ui';
import { Grade } from '../../components/Grade/Grade';
import ReviewText from '../../components/ReviewText';
import ReviewTimestamp from '../MovieDetails/ReviewTimestamp';
import styles from './Network.module.css';

const tabs = {feed:'Avaliações', interactions:'Interações', followers:'Seguidores', following:'Seguindo', search:'Buscar pessoas'};

export function usePeople(group, input) {
  const { user } = useAuth();
  const term = input.trim().replace(/^@/, '');
  const [search, setSearch] = useState('');
  useEffect(() => {
    const timer = setTimeout(() => setSearch(term), 300);
    return () => clearTimeout(timer);
  }, [term]);
  const enabled = group !== 'search' || term.length >= 2;
  const query = useInfiniteQuery({
    queryKey:['people',user.id,group,search], gcTime:0, staleTime:30000,
    initialPageParam:null, enabled:enabled && term===search,
    queryFn:async ({signal,pageParam}) => (await api.get('/api/me/following',
      {params:{group,search,after:pageParam},signal})).data,
    getNextPageParam:last=>last.nextCursor ?? undefined,
  });
  return {...query, enabled, waiting:term!==search, people:term===search ?
    query.data?.pages.flatMap(page=>page.items) ?? [] : []};
}

export function FollowButton({author, person, remove = false}) {
  const { user } = useAuth();
  const client = useQueryClient();
  const relation = useQuery({
    queryKey:['relation',user.id,author], gcTime:0, enabled:!person,
    queryFn:async ({signal})=>(await api.get('/api/me/following/'+author,{signal})).data
  });
  const {following, followsYou} = person ?? relation.data ?? {};
  const change = useMutation({
    mutationFn:()=>remove ? api.delete('/api/me/followers/'+author)
      : api[following?'delete':'put']('/api/me/following/'+author),
    onSuccess:async ()=>{
      toast.success(remove?'Seguidor removido.':following?'Você deixou de seguir este perfil.':'Agora você segue este perfil.');
      await Promise.all([['relation',user.id,author],['people',user.id],['feed',user.id],['social-profile',author],
        ['social-profile',user.id]].map(queryKey=>client.invalidateQueries({queryKey})));
    },
    onError:e=>toast.error(e.message)
  });
  if(!person && relation.isError) return <Button onClick={()=>relation.refetch()}>Tentar novamente</Button>;
  if(remove) return <button type="button" className={styles.remove} aria-label={'Remover '+person.name+' dos seguidores'}
    disabled={change.isPending} onClick={async()=>{
      if(await confirmAction({title:'Remover seguidor?',text:person.name+' deixará de seguir você. Seu perfil continuará público.',confirm:'Remover'})) change.mutate();
    }}><UserRoundMinus size={18}/></button>;
  return <Button size="sm" variant={following?'secondary':'primary'} disabled={following===undefined || change.isPending}
    onClick={()=>change.mutate()}>{following ? 'Deixar de seguir' : followsYou ? 'Seguir de volta' : 'Seguir'}</Button>;
}

function People({group}) {
  const [input,setInput]=useState('');
  const query=usePeople(group,input);
  const scroll=useRef(null);
  const rows=useVirtualizer({
    count:query.people.length, getScrollElement:()=>scroll.current, estimateSize:()=>80,
    getItemKey:i=>query.people[i].id, overscan:5,
  });
  return <>
    <label className={styles.search}><Search size={18} aria-hidden/>
      <input type="search" value={input} maxLength={60} autoComplete="off" placeholder="Buscar por nome" aria-label={group==='search'?'Encontrar pessoas por nome':'Buscar por nome'}
        onChange={e=>{setInput(e.target.value); if(scroll.current) scroll.current.scrollTop=0;}}/></label>
    {!query.enabled ? <p>Digite pelo menos duas letras para encontrar um perfil.</p> :
      query.isPending || query.waiting ? <p role="status">Buscando pessoas…</p> :
      query.isError ? <Button onClick={()=>query.refetch()}>Tentar novamente</Button> :
      !query.people.length ? <p>{input?'Nenhum perfil encontrado.':group==='followers'?'Você ainda não tem seguidores.':'Você ainda não segue ninguém.'}</p> :
      <div ref={scroll} className={styles.viewport} tabIndex={0} role="region" aria-label={tabs[group]}>
        <ul style={{height:rows.getTotalSize(), position:'relative'}}>
          {rows.getVirtualItems().map(row=>{
            const p=query.people[row.index];
            return <li className={styles.person} key={p.id} data-index={row.index} ref={rows.measureElement}
              style={{transform:'translateY('+row.start+'px)'}}>
              <Link to={'/perfil/'+p.id}><img alt="" src={avatarSource(p.avatarUrl)} width="44" height="44"/>
                <span>{p.name}{p.followsYou && <small>Segue você</small>}</span></Link>
              <FollowButton author={p.id} person={p}/>
              {group==='followers' && <FollowButton author={p.id} person={p} remove/>}
            </li>;
          })}
        </ul>
        {query.hasNextPage && <Button disabled={query.isFetchingNextPage} onClick={()=>query.fetchNextPage()}>Mostrar mais pessoas</Button>}
      </div>}
  </>;
}

function Timeline({inbox}) {
  const {user}=useAuth();
  const query=useInfiniteQuery({
    queryKey:[inbox?'interactions':'feed',user.id], gcTime:0,
    initialPageParam:inbox?null:1,
    queryFn:async({signal,pageParam})=>(await api.get(inbox?'/api/me/interactions':'/api/me/feed',
      {signal,params:inbox?{cursor:pageParam}:{page:pageParam}})).data,
    getNextPageParam:(last,pages)=>inbox?last.nextCursor??undefined:last.hasNextPage?pages.length+1:undefined
  });
  if(query.isPending) return <p role="status">Carregando…</p>;
  if(query.isError) return <Button onClick={()=>query.refetch()}>Tentar novamente</Button>;
  const items=query.data.pages.flatMap(p=>p.items);
  if(!items.length) return <p>{inbox?'Respostas e menções a você vão aparecer aqui.':'Siga pessoas para acompanhar as avaliações delas aqui.'}</p>;
  return <>
    {items.map(item=>inbox ?
      <Link key={item.id} className={styles.notice} to={'/filme/'+item.movieId+'?conversa='+item.reviewId}>
        <strong>{item.author}</strong> {item.kind==='reply'?'respondeu ao seu comentário':'marcou você'} em <strong>{item.movieTitle}</strong>
        <small><ReviewTimestamp value={item.createdAt}/></small>
      </Link> :
      <article className={styles.entry} key={item.id}>
        <Link to={'/filme/'+item.movie.id}>{item.movie.imageUrl && <img loading="lazy" src={item.movie.imageUrl} alt=""/>}</Link>
        <div><Link to={'/perfil/'+item.author.id}>{item.author.name}</Link> avaliou
          <h2><Link to={'/filme/'+item.movie.id}>{item.movie.title}</Link> <Grade value={item.rating}/></h2>
          <small>{item.edited && 'Editada em '}<ReviewTimestamp value={item.date}/></small>
          <ReviewText review={item}/>
          {item.comment && <Link to={'/filme/'+item.movie.id+'?conversa='+item.id}>Abrir conversa</Link>}
        </div>
      </article>)}
    {query.hasNextPage && <Button disabled={query.isFetchingNextPage} onClick={()=>query.fetchNextPage()}>Mostrar mais</Button>}
  </>;
}

export default function Following() {
  const [params]=useSearchParams();
  const requested=params.get('aba');
  const tab=Object.hasOwn(tabs,requested)?requested:'feed';
  return <div className={styles.page}>
    <Link className={styles.back} to="/perfil"><ArrowLeft size={17}/> Voltar ao meu perfil</Link>
    <h1>Conexões</h1>
    <nav aria-label="Conexões">{Object.entries(tabs).map(([key,name])=>
      <Link key={key} aria-current={key===tab?'page':undefined} to={'?aba='+key}>{name}</Link>)}</nav>
    {tab==='feed' || tab==='interactions'?<Timeline key={tab} inbox={tab==='interactions'}/>:<People key={tab} group={tab}/>}
  </div>;
}
