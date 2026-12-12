import {useEffect,useId,useRef,useState} from 'react';
import {Pencil} from 'lucide-react';
import {useQueryClient} from '@tanstack/react-query';
import {toast} from 'react-hot-toast';
import {useAuth} from '../../context/AuthContext';
import api from '../../services/api';
import {prepareAvatar} from '../../utils/prepareAvatar';
import {avatarSource} from '../../utils/avatarSource';
import styles from './SocialProfile.module.css';

export default function ProfileEditor({person}) {
  const dialog=useRef(null);
  const bioId=useId(),fileId=useId();
  const attempt=useRef(0);
  const [bio,setBio]=useState('');
  const [photo,setPhoto]=useState(null);
  const [remove,setRemove]=useState(false);
  const [error,setError]=useState('');
  const [busy,setBusy]=useState(false);
  const [reading,setReading]=useState(false);
  const {updateProfileState}=useAuth();
  const cache=useQueryClient();
  useEffect(()=>()=>{attempt.current++;},[]);
  function open() {
    setBio(person.bio??'');setPhoto(null);setRemove(false);setError('');setReading(false);
    dialog.current.showModal();
  }
  async function select(e){
    const file=e.target.files?.[0]; e.target.value='';
    if(!file)return;
    const ticket=++attempt.current;
    setError('');setReading(true);
    try {const next=await prepareAvatar(file);if(ticket===attempt.current){setPhoto(next);setRemove(false);}}
    catch(err){if(ticket===attempt.current)setError(err.message);}
    finally{if(ticket===attempt.current)setReading(false);}
  }
  async function save(e){
    e.preventDefault();
    if(busy || reading)return;
    setBusy(true);setError('');
    try {
      const {data}=await api.put('/api/profiles/me/appearance',{bio:bio.trim(),photoRgb:photo?.rgb??null,removePhoto:remove});
      updateProfileState(prev=>prev?.id===person.id?{...prev,avatarUrl:data.avatarUrl}:prev);
      cache.setQueriesData({queryKey:['social-profile',person.id]},old=>old?{...old,person:data}:old);
      cache.invalidateQueries({queryKey:['movie']});
      dialog.current?.close();toast.success('Perfil atualizado.');
    } catch(err){setError(err.message||'Não foi possível salvar o perfil.');}
    finally{setBusy(false);}
  }
  return <>
    <button type="button" className={styles.edit} onClick={open} aria-label="Editar perfil" title="Editar perfil"><Pencil size={18} aria-hidden="true"/></button>
    <dialog ref={dialog} aria-label="Editar perfil" className={styles.reviewDialog} onClose={()=>{attempt.current++;}} onCancel={e=>{if(busy)e.preventDefault();}}>
      <form onSubmit={save} className={styles.editor}>
        <h2>Editar perfil</h2><p>A foto e a bio aparecem no seu perfil público.</p>
        <img src={photo?.preview||avatarSource(remove?null:person.avatarUrl)} width="80" height="80" alt="Prévia da foto de perfil"/>
        <label htmlFor={fileId}>Trocar foto</label><input id={fileId} type="file" accept="image/jpeg,image/png,image/webp" onChange={select} disabled={busy}/>
        <small>JPG, PNG ou WebP, até 5 MB. O recorte é quadrado e centralizado.</small>
        {(!remove && (photo || person.avatarUrl)) && <button type="button" disabled={busy||reading} onClick={()=>{setPhoto(null);setRemove(true);}}>Remover foto</button>}
        <label htmlFor={bioId}>Bio</label><textarea id={bioId} value={bio} maxLength={160} rows="3" onChange={e=>setBio(e.target.value)} disabled={busy}/>
        <small>{bio.length}/160 caracteres</small>
        {error && <p role="alert">{error}</p>}
        <div className={styles.actions}><button type="button" disabled={busy} onClick={()=>dialog.current.close()}>Cancelar</button>
          <button disabled={busy||reading} type="submit">{busy?'Salvando…':reading?'Preparando foto…':'Salvar alterações'}</button></div>
      </form>
    </dialog>
  </>;
}
