import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { LayoutDashboard, Users, Film, MessageSquare, Flag, History, RefreshCw, Shield } from 'lucide-react';
import { Button, Skeleton } from '../../components/ui';
import api from '../../services/api';
import Overview from './Overview';
import Records from './Records';
import styles from './Admin.module.css';

const areas = [
  ['overview', 'Visão geral', LayoutDashboard],
  ['reports', 'Denúncias', Flag],
  ['comments', 'Comentários', MessageSquare],
  ['users', 'Contas', Users],
  ['movies', 'Filmes', Film],
  ['audit', 'Auditoria', History],
];

export default function Admin() {
  const [params, setParams] = useSearchParams();
  const [section, label] = areas.find(([key]) => key === params.get('area')) || areas[0];
  const go = area => setParams({area});
  const overview = useQuery({
    queryKey: ['admin', 'overview'], gcTime: 0, retry: false, refetchInterval: 60_000,
    queryFn: async ({signal}) => (await api.get('/api/admin/overview', {signal})).data,
  });
  return <div className={styles.admin}>
    <aside>
      <strong className={styles.brand}><Shield size={17} aria-hidden/> Administração</strong>
      <nav aria-label="Áreas administrativas">
        {areas.map(([key,name,Icon]) => <button key={key} type="button" aria-pressed={section === key}
          onClick={() => go(key)}>
          <Icon size={18} aria-hidden/>{name}
          {key === 'reports' && overview.data?.catalog.pending > 0 && <b>{overview.data.catalog.pending}</b>}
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
      {section !== 'overview' ? <Records key={section} section={section} label={label}/> :
        overview.isPending ? <Skeleton height="330px"/> : <>
          {overview.isError && <p role="alert">Não foi possível atualizar os indicadores. Tente de novo.</p>}
          {overview.data && <Overview {...overview.data} go={go} updated={overview.dataUpdatedAt}/>}
        </>}
    </section>
  </div>;
}
