import { memo, useLayoutEffect, useRef, useState } from 'react';
import styles from './SocialProfile.module.css';
import ui from './Curation.module.css';

const day = 86400000;
const formatter = new Intl.DateTimeFormat('pt-BR',{timeZone:'UTC',dateStyle:'long'});
const month = new Intl.DateTimeFormat('pt-BR',{timeZone:'UTC',month:'short'});
const key = date => date.toISOString().slice(0,10);

// O servidor agrupa em horário de Brasília; a data não muda no navegador de um visitante.
function ActivityCalendar({days,own}) {
  const scroll = useRef(null);
  const counts = new Map(days.map(d=>[d.date.slice(0,10),d.count]));
  const [selected,setSelected]=useState(null);
  const [today] = useState(()=>Date.parse(key(new Date(Date.now()-3*3600000))));
  const dates = Array.from({length:365},(_,i)=>new Date(today-(364-i)*day));
  const offset = dates[0].getUTCDay();
  const total = days.reduce((sum,item)=>sum+item.count,0);
  useLayoutEffect(()=>{
    scroll.current.scrollLeft=scroll.current.scrollWidth;
  },[]);
  function describe(date) {
    const n=counts.get(key(date)) ?? 0;
    return formatter.format(date)+': '+n+(n===1?' registro':' registros');
  }
  return <section className={styles.section} aria-labelledby="calendar-title">
    <div className={styles.sectionHead}>
      <h2 id="calendar-title">Calendário de atividade</h2>
      <p>{total} {own ? 'ações na sua conta' : 'avaliações públicas'} nos últimos 365 dias</p>
    </div>
    <div ref={scroll} className={ui.scroll} tabIndex={0} role="group" aria-label="Calendário dos últimos 365 dias">
      <div className={ui.calendar}>
        {['Seg','Qua','Sex'].map((name,i)=><small key={name} style={{gridColumn:1,gridRow:3+i*2}}>{name}</small>)}
        {dates.map((date,i)=>{
          const count = counts.get(key(date)) || 0;
          const column = Math.floor((offset+i)/7)+2;
          const position = {gridRow:date.getUTCDay()+2,gridColumn:column};
          return <div key={key(date)} className={ui.cell}>
            {date.getUTCDate()===1 && column<=52 && <small style={{gridColumn:column, gridRow:1}}>{month.format(date).replace('.','')}</small>}
            <button type="button" aria-label={describe(date)} style={position}
              data-level={count===0?0:count<3?1:count<6?2:count<10?3:4}
              tabIndex={(selected ?? 364)===i ? 0 : -1}
              onPointerEnter={e=>{if(e.pointerType==='mouse')setSelected(i);}}
              onFocus={()=>setSelected(i)} onClick={()=>setSelected(i)}
              onKeyDown={e=>{
                const delta={ArrowLeft:-7,ArrowRight:7,ArrowUp:-1,ArrowDown:1}[e.key];
                if (!delta) return;
                e.preventDefault();
                scroll.current.querySelectorAll('button')[i+delta]?.focus();
              }}/>
          </div>;
        })}
      </div>
    </div>
    <div className={ui.legend}>
      <span aria-live="polite">{selected===null ? (own?'Sua atividade é privada.':'Somente avaliações.') : describe(dates[selected])}</span>
      <span>Menos {[0,1,2,3,4].map(n=><i key={n} data-level={n}/>)} Mais</span>
    </div>
  </section>;
}

export default memo(ActivityCalendar);
