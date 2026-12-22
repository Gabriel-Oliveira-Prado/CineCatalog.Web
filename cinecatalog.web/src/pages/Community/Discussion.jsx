import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AtSign, MessageCircle, X } from 'lucide-react';
import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import TextareaAutosize from 'react-textarea-autosize';
import { toast } from 'react-hot-toast';
import { Button } from '../../components/ui';
import ReviewText from '../../components/ReviewText';
import ReviewTimestamp from '../MovieDetails/ReviewTimestamp';
import { useAuth } from '../../context/AuthContext';
import { confirmAction } from '../../utils/confirmAction';
import { avatarSource } from '../../utils/avatarSource';
import api from '../../services/api';
import { usePeople } from './Following';
import styles from './Network.module.css';

export function Mention({person}) {
  return person && <Link className={styles.tag} to={'/perfil/'+person.id}>@{person.name}</Link>;
}

function FindMention({select}) {
  const [input,setInput]=useState('');
  const query=usePeople('search',input);
  return <div className={styles.matches}>
    <input autoFocus type="search" aria-label="Buscar pessoa para marcar" maxLength={60} autoComplete="off"
      value={input} onChange={e=>setInput(e.target.value)} placeholder="Digite pelo menos duas letras"
      onKeyDown={e=>{ if(e.key==='Enter'){ e.preventDefault(); if(query.people.length===1)select(query.people[0]); } }}/>
    {query.enabled && (query.waiting || query.isPending ? <p>Buscando…</p> : query.isError ?
      <button type="button" onClick={()=>query.refetch()}>Tentar novamente</button> :
      !query.people.length ? <p>Ninguém encontrado.</p> : query.people.slice(0,6).map(p=>
        <button key={p.id} type="button" onClick={()=>select(p)}>
          <img src={avatarSource(p.avatarUrl)} alt="" width="28" height="28"/>{p.name}
        </button>))}
  </div>;
}

export function TagPicker({person, select}) {
  const [open,setOpen]=useState(false);
  return <div className={styles.picker}>
    {person ? <button type="button" aria-label={'Remover marcação de '+person.name} onClick={()=>select(null)}>
      @{person.name} <X size={15}/></button> :
      <button type="button" aria-expanded={open} onClick={()=>setOpen(!open)}><AtSign size={16}/>Marcar pessoa</button>}
    {open && <FindMention select={p=>{select(p);setOpen(false);}}/>}
  </div>;
}

export default function Discussion({review, highlighted}) {
  const {user}=useAuth();
  const [open,setOpen]=useState(highlighted);
  const [text,setText]=useState('');
  const [tag,setTag]=useState(null);
  const [spoiler,setSpoiler]=useState(false);
  const client=useQueryClient();
  const path='/api/me/reviews/'+review.id+'/replies';
  const queryKey=['replies',user.id,review.id];
  const replies=useInfiniteQuery({queryKey,enabled:open,gcTime:0,initialPageParam:null,
    queryFn:async({pageParam,signal})=>(await api.get(path,{signal,params:{cursor:pageParam}})).data,
    getNextPageParam:last=>last.nextCursor??undefined});
  const change=useMutation({
    mutationFn:id=>id?api.delete('/api/me/replies/'+id):api.post(path,{comment:text.trim(),mentionId:tag?.id,hasSpoiler:spoiler}),
    onSuccess:async (_,id)=>{
      if(!id){setText('');setTag(null);setSpoiler(false);}
      await Promise.all([client.resetQueries({queryKey}),client.invalidateQueries({queryKey:['interactions',user.id]})]);
      toast.success(id?'Resposta excluída.':'Resposta publicada.');
    },
    onError:e=>toast.error(e.message)
  });

  const rows=replies.data?.pages.flatMap(p=>p.items);
  const count=rows && !replies.hasNextPage ? rows.length : review.replyCount;
  return <div className={styles.thread}>
    <button type="button" className={styles.toggle} aria-expanded={open} onClick={()=>setOpen(!open)}>
      <MessageCircle size={16}/>{open?'Fechar conversa':count ? count+' '+(count===1?'resposta':'respostas')+' · Responder':'Responder'}
    </button>
    {open && <>
      <form onSubmit={e=>{e.preventDefault();if(text.trim() && !change.isPending)change.mutate(null);}}>
        <TextareaAutosize minRows={2} maxRows={6} value={text} required maxLength={2000} placeholder="Escreva uma resposta"
          aria-label={'Responder a '+review.userName} onChange={e=>setText(e.target.value)}/>
        <TagPicker person={tag} select={setTag}/>
        <div className={styles.actions}>
          <label><input type="checkbox" checked={spoiler} onChange={e=>setSpoiler(e.target.checked)}/> Contém spoiler</label>
          <Button size="sm" type="submit" disabled={change.isPending || !text.trim()}>Publicar resposta</Button>
        </div>
      </form>
      {replies.isPending && <p role="status">Carregando respostas…</p>}
      {rows?.map(row=><article key={row.id} className={styles.reply}>
        <Link to={'/perfil/'+row.author.id}>{row.author.name}</Link> <small><ReviewTimestamp value={row.createdAt}/></small>
        <Mention person={row.mention}/>
        <ReviewText review={row} actions={<>
          {row.author.id!==user.id && <button type="button" onClick={()=>setTag(row.author)}>Responder a {row.author.name}</button>}
          {(row.author.id===user.id || review.userId===user.id) &&
            <button type="button" className={styles.erase} disabled={change.isPending} onClick={async()=>{
              if(await confirmAction({title:'Excluir resposta?',text:'A resposta será retirada da conversa.',confirm:'Excluir'}))change.mutate(row.id);
            }}>Excluir resposta</button>}
        </>}/>
      </article>)}
      {replies.isError?<Button onClick={()=>replies.refetch()}>Tentar novamente</Button>:
        replies.hasNextPage && <Button disabled={replies.isFetchingNextPage} onClick={()=>replies.fetchNextPage()}>Mostrar mais respostas</Button>}
    </>}
  </div>;
}
