import {useRef,useState} from 'react';
import {Camera} from 'lucide-react';
import {Button} from '../../components/ui';
import {toast} from 'react-hot-toast';
import {useQueryClient} from '@tanstack/react-query';
import {prepareAvatar} from '../../utils/prepareAvatar';
import {avatarSource} from '../../utils/avatarSource';
import api from '../../services/api';
import styles from './SocialProfile.module.css';

// Nenhum arquivo original é enviado: só o recorte horizontal escolhido e confirmado.
export default function ProfileCover({person,editable}) {
  const dialog=useRef(null), seq=useRef(0);
  const [draft,setDraft]=useState(null),[error,setError]=useState(''),[busy,setBusy]=useState(false),[reading,setReading]=useState(false);
  const client=useQueryClient();
  const src=person.coverVersion && avatarSource('/api/profiles/'+person.id+'/cover/'+person.coverVersion);
  async function choose(e){
    const file=e.target.files?.[0];e.target.value='';if(!file)return;
    const id=++seq.current;setReading(true);setError('');setDraft(null);
    try {const next=await prepareAvatar(file,{width:768,height:192});if(seq.current===id)setDraft(next);}
    catch(err){if(seq.current===id)setError(err.message);}
    finally{if(seq.current===id)setReading(false);}
  }
  async function save(pixels){
    setBusy(true);setError('');
    try {const {data}=await api.put('/api/profiles/me/cover',{pixels});
      client.setQueriesData({queryKey:['social-profile',person.id]},old=>old?{...old,person:{...old.person,...data}}:old);
      dialog.current.close();
      toast.success(pixels ? 'Capa atualizada.' : 'Capa removida.');
    } catch(err){setError(err.message||'Não foi possível salvar a capa.');}finally{setBusy(false);}
  }
  return <div className={src ? styles.cover : styles.cover + ' ' + styles.cinema}>
    <img src={src || '/images/auth/cinema-cc.webp'} alt={src ? 'Capa do perfil' : ''}/>
    {editable && <><button aria-label={src?'Alterar capa':'Adicionar capa'} onClick={()=>{setDraft(null);setError('');setReading(false);dialog.current.showModal();}}>
      <Camera size={17} aria-hidden="true"/> <span>{src?'Alterar capa':'Adicionar capa'}</span>
    </button>
    <dialog ref={dialog} className={styles.reviewDialog} aria-label="Editar capa" onClose={()=>{seq.current++;}} onCancel={e=>{if(busy)e.preventDefault();}}>
      <h2>Editar capa</h2><p>Imagem pública em formato 4:1. JPG, PNG ou WebP, até 5 MB.</p>
      {(draft||src) && <img className={styles.coverPreview} src={draft?.preview||src} alt="Prévia da capa"/>}
      <label className={styles.fileLabel}>Selecionar imagem<input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={choose}/></label>
      {error && <p role="alert">{error}</p>}
      {src && <Button size="sm" variant="secondary" disabled={busy||reading} onClick={()=>save(null)}>Remover capa</Button>}
      <div className={styles.dialogActions}>
        <Button disabled={!draft||busy||reading} onClick={()=>save(draft.rgb)}>Salvar capa</Button>
        <Button variant="danger" disabled={busy} onClick={()=>dialog.current.close()}>Cancelar</Button>
      </div>
    </dialog></>}</div>;
}
