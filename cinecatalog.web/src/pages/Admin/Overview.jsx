import {Flag, Film, Users, MessageSquare} from 'lucide-react';
import styles from './Admin.module.css';
import { stamp } from './timestamp';

const number = n => n.toLocaleString('pt-BR');

function Activity({week}) {
  const scale = Math.max(1,...week.flatMap(d => [d.reviews,d.accounts]));
  return <section className={styles.panel}>
    <h2>Últimos 7 dias</h2>
    <p className={styles.legend}>Avaliações <span>Cadastros</span></p>
    <div className={styles.chart}>
      {week.map(day => <div key={day.date}>
        <div className={styles.bars}>
          {[day.reviews, day.accounts].map((n,i) =>
            <div key={i} style={{height:n*100/scale+'%'}}><small>{number(n)}</small></div>)}
        </div>
        <time dateTime={day.date}>{day.date.slice(8,10)}/{day.date.slice(5,7)}</time>
      </div>)}
    </div>
    <small>Por dia, em UTC</small>
  </section>;
}

export default function Overview({catalog,requests,cache,go,updated}) {
  const cards = [
    ['reports','Denúncias pendentes',catalog.pending,Flag],
    ['users','Contas',catalog.accounts,Users],
    ['movies','Filmes',catalog.movies,Film],
    ['comments','Comentários',catalog.comments,MessageSquare],
  ];
  const reads = cache.hits + cache.misses + cache.coalesced;
  const stats = [
    ['Requisições', number(requests.total)], ['Tempo médio', number(requests.meanMs) + ' ms'],
    ['Últimos 60 segundos', number(requests.rpm ?? 0) + ' req/min'],
    ['Latência p95 / p99', (requests.p95 ?? 0) + ' / ' + (requests.p99 ?? 0) + ' ms'],
    ['Erros do servidor', number(requests.errors)], ['Recusadas por limite', number(requests.limited)],
    ['Acertos de cache', reads ? Math.round(cache.hits*100/reads)+'%' : 'Sem leituras'],
    ['Leituras agrupadas', number(cache.coalesced)],
  ];
  return <>
    <div className={styles.cards}>
      {cards.map(([area,title,count,Icon]) => <button type="button" key={area} onClick={()=>go(area)}>
        <Icon size={19} aria-hidden/><strong>{number(count)}</strong><span>{title}</span>
      </button>)}
    </div>
    <div className={styles.columns}>
      <Activity week={catalog.week}/>
      <section className={styles.panel}>
        <h2>Desempenho da API</h2>
        <small>Desde a última inicialização</small>
        <dl>{stats.map(([name,value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
      </section>
    </div>
    <div className={styles.bottom}>
      <span>Populares sincronizados: <strong>{stamp(catalog.lastRefresh)}</strong></span>
      <span>Contas suspensas: <strong>{number(catalog.suspended)}</strong></span>
      <span>Painel atualizado às {new Date(updated).toLocaleTimeString('pt-BR')}</span>
    </div>
  </>;
}
