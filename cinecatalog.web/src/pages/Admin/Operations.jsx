import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Button, Skeleton } from '../../components/ui';
import toast from 'react-hot-toast';
import { confirmAction } from '../../utils/confirmAction';
import api from '../../services/api';
import { stamp } from './timestamp';
import styles from './Admin.module.css';

const path = '/api/admin/operations/';
const names = {'catalog-index':'Índice de busca','catalog-popular':'Filmes em alta'};
const status = {Succeeded:'Concluída',Processing:'Em andamento',Enqueued:'Na fila',Failed:'Falhou',Scheduled:'Agendada'};

export default function Operations({section,overview}) {
  const client = useQueryClient();
  const list = useQuery({
    queryKey:['admin',section], enabled:section!=='cache',gcTime:0,retry:false,
    refetchInterval:60_000,
    queryFn:async ({signal}) => (await api.get(path+section,{signal})).data
  });
  const action = useMutation({
    mutationFn:({route,data})=>api.post(path+route,data),
    onSuccess({data}){
      if(section==='cache'){
        if(data?.queued) toast.success('Cache invalidado. Sincronização dos populares na fila do Hangfire.');
        else toast('Cache invalidado. As próximas consultas vão recarregá-lo. Sincronização não enfileirada.');
      } else toast.success(section==='errors'?'Erro marcado como resolvido.':'Tarefa enfileirada no Hangfire.');
      client.invalidateQueries({queryKey:['admin',section==='cache'?'overview':section]});
    },
    onError(){ toast.error('Não foi possível concluir a ação. Tente novamente.'); }
  });
  function control(label,route,text,data) {
    return <Button size="sm" disabled={action.isPending} onClick={async()=>{
      if (await confirmAction({title:label+'?',text,confirm:label})) action.mutate({route,data});
    }}>{label}</Button>;
  }
  const c = overview.data.cache;
  const reads = c.hits+c.misses+c.coalesced;
  if (section==='cache') return <section className={styles.panel}>
    <h2>Cache do catálogo</h2>
    <dl>
      <div><dt>Entradas locais</dt><dd>{c.entries} / {c.capacity}</dd></div>
      <div><dt>Acertos</dt><dd>{reads ? (100*c.hits/reads).toFixed(1)+'%' : 'Sem leituras'}</dd></div>
      <div><dt>Redis</dt><dd>{c.redis}</dd></div>
      <div><dt>Acertos no Redis</dt><dd>{c.distributedHits}</dd></div>
      <div><dt>Leituras agrupadas</dt><dd>{c.coalesced}</dd></div>
      <div><dt>Consultas à origem</dt><dd>{c.misses}</dd></div>
    </dl>
    <div className={styles.bottom}>{control('Atualizar cache','refresh','Limpa o cache público e coloca a sincronização dos populares na fila de tarefas, se disponível.')}
      <span>Última sincronização: {stamp(overview.data.catalog.lastRefresh)}</span></div>
  </section>;
  if (list.isPending) return <Skeleton height="200px"/>;
  if (list.isError) return <Button onClick={()=>list.refetch()}>Tentar novamente</Button>;
  return <>
    <div className={styles.toolbar}>
      <span>Atualizado às {new Date(list.dataUpdatedAt).toLocaleTimeString('pt-BR')}</span>
      <Button size="sm" onClick={()=>list.refetch()} disabled={list.isFetching}>Atualizar</Button>
    </div>
    {section==='health' && list.data.map(item=><article key={item.name} className={styles.row}>
      <div className={styles.identity}><h2>{item.name}</h2></div>
      <span className={styles.meta}>{item.milliseconds>0 && item.milliseconds+' ms · '}
        <strong style={{color:item.status==='Online'?'var(--text-main)':'var(--accent-color)'}}>{item.status}</strong></span>
    </article>)}
    {section==='jobs' && <>
      {!list.data.length && <p>Nenhuma tarefa configurada.</p>}
      {list.data.map(job=><article className={styles.panel} key={job.id}>
        <h2>{names[job.id]} · {status[job.lastJobState] ?? 'Aguardando'}</h2>
        <div className={styles.bottom}><span>Última: {stamp(job.lastExecution)}</span><span>Próxima: {stamp(job.nextExecution)}</span></div>
        <dl>{job.failures.map(f=><div key={f.key}><dt>Falha #{f.key}</dt><dd>{stamp(f.failedAt)}</dd></div>)}
          {job.recent.map(run=><div key={run.key}><dt>Concluída #{run.key}</dt><dd>{stamp(run.succeededAt)}</dd></div>)}</dl>
        <div className={styles.bottom}>{control('Reprocessar','jobs/'+job.id,'Enfileira uma nova execução de '+names[job.id]+'.')}</div>
      </article>)}
    </>}
    {section==='errors' && <>
      <p className={styles.meta}>Falhas 5xx nesta instância desde a inicialização. Uma nova ocorrência reabre o grupo.</p>
      {!list.data.length && <p className={styles.panel}>Nenhuma falha registrada.</p>}
      {list.data.map(e=><article key={e.code+e.route} className={styles.row}>
        <div className={styles.identity}><div>
          <h2>{e.code} · {e.route}</h2><p>{e.count} ocorrência(s) · {stamp(e.last)}</p>
          {e.traceId && <small>Trace: {e.traceId}</small>}
        </div></div>
        {e.resolved ? <strong>Resolvido</strong> :
          control('Marcar como resolvido','errors/resolve','Registra a revisão deste grupo de falhas.',{code:e.code,route:e.route})}
      </article>)}
    </>}
  </>;
}
