import { useRef, useState } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown, GripVertical } from 'lucide-react';
import { Button } from '../../components/ui';
import shared from './Community.module.css';
import ui from './Lists.module.css';

export default function ListOrder({list, change, reload}) {
  const dialog = useRef(null);
  const [draft, setDraft] = useState(null);
  const [target, setTarget] = useState(null);
  const [announcement, setAnnouncement] = useState('');
  const busy = change.isPending;

  function open() {
    setDraft({movies:list.movies, version:list.orderVersion});
    setAnnouncement('');
    dialog.current.showModal();
  }

  function move(from, to) {
    if (busy || to == null || to < 0 || to >= draft.movies.length || to === from) return;
    const movies = [...draft.movies];
    const [movie] = movies.splice(from, 1);
    movies.splice(to, 0, movie);
    setDraft({...draft, movies});
    setAnnouncement(movie.title+' agora está na posição '+(to+1)+'.');
  }

  function dropAt(e) {
    const row = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-position]');
    return row && dialog.current.contains(row) ? Number(row.dataset.position) : null;
  }

  function save() {
    change.mutate({method:'put', route:'/'+list.id+'/order',
      body:{movieIds:draft.movies.map(m=>m.id), orderVersion:draft.version}, message:'Ordem salva.'},
      {onSuccess:()=>dialog.current?.close(), onError:error=>{
        if (error.status===409) { dialog.current?.close(); reload(); }
        else setAnnouncement(error.message || 'Não foi possível salvar a ordem.');
      }});
  }

  return <>
    <Button size="sm" disabled={busy} leftIcon={<ArrowUpDown size={16} aria-hidden/>} onClick={open}>
      Ordenar filmes
    </Button>
    <dialog ref={dialog} aria-label={'Ordenar '+list.name} className={shared.dialog+' '+ui.order}
      onCancel={e=>{if(busy) e.preventDefault();}} onClose={()=>{setDraft(null); setTarget(null);}}>
      <h2>Ordenar filmes</h2>
      <p>Arraste pela alça ou use as setas para mudar a posição.</p>
      <ol>
        {draft?.movies.map((movie,i)=><li key={movie.id} data-position={i} className={target===i?ui.drop:undefined}>
          <span className={ui.handle} aria-hidden="true"
            onPointerDown={e=>{if(!busy && e.isPrimary && e.button===0) e.currentTarget.setPointerCapture(e.pointerId);}}
            onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId)) setTarget(dropAt(e));}}
            onPointerUp={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId)) move(i,dropAt(e));}}
            onLostPointerCapture={()=>setTarget(null)}>
            <GripVertical size={18}/>{i+1}
          </span>
          {movie.imageUrl && <img src={movie.imageUrl} loading="lazy" width="36" height="54" alt=""/>}
          <strong>{movie.title}</strong>
          <button type="button" aria-label={'Subir '+movie.title} aria-disabled={!i || busy} onClick={()=>move(i,i-1)}>
            <ArrowUp size={18} aria-hidden/>
          </button>
          <button type="button" aria-label={'Descer '+movie.title} aria-disabled={i===draft.movies.length-1 || busy} onClick={()=>move(i,i+1)}>
            <ArrowDown size={18} aria-hidden/>
          </button>
        </li>)}
      </ol>
      <div role="status" className={ui.notice}>{announcement}</div>
      <div className={shared.line}>
        <Button disabled={busy} onClick={save}>Salvar ordem</Button>
        <Button variant="cancel" disabled={busy} onClick={()=>dialog.current.close()}>Cancelar</Button>
      </div>
    </dialog>
  </>;
}
