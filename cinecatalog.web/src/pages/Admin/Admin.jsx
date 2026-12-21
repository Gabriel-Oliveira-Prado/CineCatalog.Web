import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { LayoutDashboard, Users, Film, MessageSquare, Flag, History, RefreshCw, Shield } from 'lucide-react';
import { Button, Skeleton } from '../../components/ui';
import api from '../../services/api';
import Overview from './Overview';
import Records from './Records';
import Comments from './Comments';
import Operations from './Operations';
import { Activity, Server, ListRestart, CircleAlert } from 'lucide-react';
import styles from './Admin.module.css';

const areas = [
  ['overview', 'Visão geral', LayoutDashboard],
  ['reports', 'Denúncias', Flag],
  ['comments', 'Comentários', MessageSquare],
  ['users', 'Contas', Users],
  ['movies', 'Filmes', Film],
  ['audit', 'Auditoria', History],
  ['health', 'Serviços', Activity],
  ['cache', 'Cache', Server],
  ['jobs', 'Tarefas', ListRestart],
  ['errors', 'Central de erros', CircleAlert],
];

export default function Admin() {
  const [params, setParams] = useSearchParams();
  const go = area => setParams({area});
  const compact = ![null,'overview','cache'].includes(params.get('area')) && areas.some(([id])=>id===params.get('area'));
  const overview = useQuery({
    queryKey: ['admin', 'overview', compact], refetchOnWindowFocus:false, gcTime: 0, retry: false,
    refetchInterval: [null,'overview','cache'].includes(params.get('area')) ? 60_000 : false,
    queryFn: async ({signal}) => (await api.get('/api/admin/overview', {signal, params:compact ? {compact:true} : undefined})).data,
  });
  if (!overview.data) return overview.isError ? <Button onClick={()=>overview.refetch()}>Tentar novamente</Button> : <Skeleton height="330px"/>;
  const role = overview.data.role;
  const allowed = areas.filter(([key]) => role === 'Administrator' ||
    (role === 'Moderator' && ['reports','comments'].includes(key)) || (role === 'Support' && key === 'users'));
  if (!allowed.length) return <p>Acesso restrito.</p>;
  const [section,label] = allowed.find(([key]) => key === params.get('area')) || allowed[0];
  return <div className={styles.admin}>
    <aside>
      <nav aria-label="Áreas administrativas">
        <strong className={styles.brand}><Shield size={17} aria-hidden/> Administração</strong>
        {allowed.map(([key,name,Icon]) => <button key={key} type="button" data-area={key} aria-pressed={section === key}
          onClick={() => go(key)}>
          <Icon size={18} aria-hidden/>{name}
          {key === 'reports' && overview.data?.catalog?.pending > 0 && <b>{overview.data.catalog.pending}</b>}
        </button>)}
      </nav>
    </aside>
    <section className={styles.workspace}>
      <header className={styles.heading}>
        <h1>{label}</h1>
        {section === 'overview' && <Button size="sm" disabled={overview.isFetching}
          leftIcon={<RefreshCw size={15} aria-hidden/>} onClick={() => overview.refetch()}>
          {overview.isFetching ? 'Atualizando' : 'Atualizar'}</Button>}
      </header>
      {['health','cache','jobs','errors'].includes(section) ?
        <Operations key={section} section={section} overview={overview}/> :
        section === 'comments' ? <Comments/> :
        section !== 'overview' ? <Records key={section} section={section} label={label} role={role}/> :
        overview.isPending ? <Skeleton height="330px"/> : <>
          {overview.isError && <p role="alert">Não foi possível atualizar os indicadores. Tente de novo.</p>}
          {overview.data && <Overview {...overview.data} go={go} updated={overview.dataUpdatedAt}/>}
        </>}
    </section>
  </div>;
}
