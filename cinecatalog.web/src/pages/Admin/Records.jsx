import { useState } from 'react';
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import TextareaAutosize from 'react-textarea-autosize';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Button, Modal, Skeleton } from '../../components/ui';
import { confirmAction } from '../../utils/confirmAction';
import { avatarSource } from '../../utils/avatarSource';
import api from '../../services/api';
import { stamp } from './timestamp';
import styles from './Admin.module.css';

const filters = {
  users: [['','Todas as contas'],['active','Ativas'],['suspended','Suspensas'],['admin','Administradores']],
  reports: [['pending','Pendentes'],['closed','Encerradas']],
};

export default function Records({section, label, role, authorId}) {
  const [account,setAccount] = useState(null);
  const [historyPage,setHistoryPage] = useState(1);
  const history = useQuery({
    queryKey:['admin','history',account?.id,historyPage],enabled:!!account,gcTime:0,
    queryFn:async ({signal})=>(await api.get('/api/admin/users/'+account.id+'/history',{params:{page:historyPage},signal})).data
  });
  const [page,setPage] = useState(1);
  const [input,setInput] = useState('');
  const [filter,setFilter] = useState(section==='reports'?'pending':'');
  const [draft,setDraft] = useState(null);
  const [search,setSearch] = useState(null);
  const canSearch = input.trim().length>=2 || (section==='reports' && !input.trim());
  const ready = section==='comments' ? Boolean(authorId) : search!==null;
  const cache = useQueryClient();
  const list = useQuery({
    queryKey: ['admin', section, search, page,filter,authorId],
    enabled:ready, refetchOnWindowFocus:false,
    queryFn: async ({signal}) => (await api.get('/api/admin/'+section,
      { params:authorId ? {userId:authorId,page} : {q:search,page,filter},signal })).data,
    retry:false, gcTime:0,
  });
  const action = useMutation({
    mutationFn: ({path,data}) => data ? api.put('/api/admin/'+path,data) : api.delete('/api/admin/'+path),
    onSuccess() {
      setDraft(null);
      if (list.data?.items.length === 1 && page > 1) setPage(page - 1);
      cache.invalidateQueries({queryKey:['admin',section]});
      if (section !== 'users') {
        for (const key of ['movie','movies','film-reviews','social-profile','following'])
          cache.invalidateQueries({queryKey:[key]});
      }
      toast.success('Alteração salva.');
    },
    onError(error) { toast.error(error.message || 'Não foi possível concluir a alteração.'); },
  });

  async function ask(item, title, path, data, note = '') {
    if (await confirmAction({title:title+'?', text:item.title+note, confirm:title, destructive:!data}))
      action.mutate({path,data});
  }

  function controls(row) {
    const common = {size:'sm', disabled:action.isPending};
    if (section==='users' && role==='Support') return row.label==='Membro' && row.active
      ? <Button {...common} variant="cancel" onClick={()=>ask(row,'Encerrar sessão','users/'+row.id+'/session')}>Encerrar sessão</Button>
      : <small>Somente leitura</small>;
    if (section === 'users') return <>
      <Button {...common} onClick={()=>{setHistoryPage(1);setAccount(row);}}>Histórico</Button>
      {!row.protected && <select aria-label={'Função de '+row.title} disabled={action.isPending}
        value={{Membro:'Standard',Suporte:'Support',Moderador:'Moderator'}[row.label]}
        onChange={e=>ask(row,'Alterar função','users/'+row.id+'/role',{role:e.target.value},
          ' passará a ter a função '+e.target.selectedOptions[0].text+'. A sessão será encerrada.')}>
        <option value="Standard">Membro</option><option value="Moderator">Moderador</option><option value="Support">Suporte</option>
      </select>}
      {row.protected ? <small>Conta protegida</small> :
      row.active ? <>
        <Button {...common} variant="cancel" onClick={()=>ask(row,'Encerrar sessão','users/'+row.id+'/session')}>Encerrar sessão</Button>
        <Button {...common} variant="danger" onClick={()=>setDraft({id:row.id,title:row.title,text:''})}>Suspender</Button>
      </> : <Button {...common} onClick={()=>ask(row,'Reativar conta','users/'+row.id,{active:true})}>Reativar</Button>}
    </>;
    if (section === 'movies') return <Button {...common} onClick={()=>setDraft(row)}>Editar sinopse</Button>;
    if (section === 'audit' || !row.active) return null;
    return <>
      {section === 'reports' && <Button {...common} onClick={()=>ask(row,'Arquivar denúncia','reports/'+row.id+'/resolve',{})}>Arquivar</Button>}
      <Button {...common} variant="danger" onClick={()=>ask(row,'Remover comentário','comments/'+row.reviewId, null,'. A nota será mantida.')}>Remover comentário</Button>
    </>;
  }
  const accounts = section === 'users';
  const placeholder = { users:'Início do nome', movies:'Início do título', audit:'Ação, administrador ou ID do alvo',
    reports:'Filme ou autor' };
  return <>
    {!authorId && <form className={styles.toolbar} onSubmit={e=>{
      e.preventDefault();
      if (!canSearch || list.isFetching) return;
      if (search===input.trim() && page===1) list.refetch();
      setSearch(input.trim());setPage(1);
    }}>
      <input type="search" aria-label={'Buscar em '+label} maxLength={100} placeholder={placeholder[section]}
        value={input} onChange={e=>{setInput(e.target.value);setSearch(null);}}/>
      {filters[section] && <select aria-label={'Filtrar '+label} value={filter}
        onChange={e=>{setFilter(e.target.value);setSearch(null);}}>
        {filters[section].map(([id,name])=><option key={id} value={id}>{name}</option>)}
      </select>}
      <Button type="submit" disabled={!canSearch || list.isFetching}>{section==='reports'?'Consultar fila':'Buscar'}</Button>
    </form>}
    {!ready ? <p role="status" className={styles.panel}>
      {section==='reports' ? 'Escolha uma fila e clique em Consultar fila. O filtro por filme ou autor é opcional.' :
        'Digite pelo menos dois caracteres e clique em Buscar.'}
    </p> : list.isPending ? <Skeleton height="124px"/> : list.isError ?
      <Button onClick={()=>list.refetch()}>Tentar de novo</Button> : <>
      {!list.data.items.length && <p role="status" className={styles.panel}>
        {section === 'reports' && filter==='pending' && !search ? 'Nenhuma denúncia pendente.' : 'Nenhum registro encontrado.'}
      </p>}
      {list.data.items.map(row => <article key={row.id} className={styles.row}>
        <div className={styles.identity}>
          {(accounts || row.image) && <img alt="" className={accounts ? styles.avatar : styles.poster}
            loading="lazy" src={accounts ? avatarSource(row.image) : row.image} onError={e=>{e.currentTarget.hidden=true;}}/>}
          <div>
            <div className={styles.meta}>
              {row.label && <span>{row.label}</span>}
              {row.reason && <strong>{row.reason}</strong>}
              {accounts && <strong>{row.active ? 'Ativa' : 'Suspensa'}</strong>}
              <time>{stamp(row.date)}</time>
            </div>
            <h2>{row.title}</h2>
            {row.text && <p>{row.text}</p>}
            {section==='audit' ? <small>Alvo: {row.targetId}</small> :
              <Link to={accounts ? '/perfil/'+row.id : '/filme/'+(row.targetId||row.id)}>
                {accounts ? 'Ver perfil' : 'Ver filme'}
              </Link>}
          </div>
        </div>
        <div className={styles.actions}>{controls(row)}</div>
      </article>)}
      {(page > 1 || list.data.hasMore) && <div className={styles.pages}>
        <Button disabled={page===1} onClick={()=>setPage(page-1)}>Anterior</Button>
        <span aria-live="polite">Página {page}</span>
        <Button disabled={!list.data.hasMore} onClick={()=>setPage(page+1)}>Próxima</Button>
      </div>}
    </>}
    <Modal title={'Histórico · '+(account?.title||'')} isOpen={!!account} onClose={()=>setAccount(null)}>
      {account && (history.isPending ? <Skeleton height="124px"/> : history.isError ?
        <Button onClick={()=>history.refetch()}>Tentar novamente</Button> : <>
          {!history.data.items.length && <p>Nenhuma ação administrativa registrada.</p>}
          {history.data.items.map(item=><article key={item.id} className={styles.panel}>
            <strong>{item.title}</strong>
            <p>{item.label} · {stamp(item.date)}</p>
            {item.reason && <p>Motivo: {item.reason}</p>}
            {item.targetId!==account.id && <small>Alvo: {item.targetId}</small>}
          </article>)}
          <div className={styles.pages}>
            <Button disabled={historyPage===1} onClick={()=>setHistoryPage(historyPage-1)}>Anterior</Button>
            <Button disabled={!history.data.hasMore} onClick={()=>setHistoryPage(historyPage+1)}>Próxima</Button>
          </div>
        </>)}
    </Modal>
    <Modal title={accounts?'Suspender conta':'Editar sinopse'} isOpen={!!draft} onClose={()=>setDraft(null)}>
      {draft && <form className={styles.edit} onSubmit={e=>{
        e.preventDefault();
        const data=accounts?{active:false,reason:draft.text.trim()}:{synopsis:draft.text.trim()};
        action.mutate({path:section+'/'+draft.id,data});
      }}>
        <strong>{draft.title}</strong>
        {accounts && <p>A sessão será encerrada e o motivo ficará na auditoria. Não inclua dados pessoais.</p>}
        <label>{accounts?'Motivo da suspensão':'Sinopse'}
          <TextareaAutosize required minRows={accounts?3:5} maxRows={12} maxLength={accounts?180:4000}
            value={draft.text??''} onChange={e=>setDraft({...draft,text:e.target.value})}/>
        </label>
        <div className={styles.actions}>
          <Button type="submit" variant={accounts?'danger':'primary'} isLoading={action.isPending}
            disabled={(draft.text?.trim().length??0)<(accounts?3:1)}>{accounts?'Suspender conta':'Salvar sinopse'}</Button>
          <Button disabled={action.isPending} variant="cancel" onClick={()=>setDraft(null)}>Cancelar</Button>
        </div>
      </form>}
    </Modal>
  </>;
}
