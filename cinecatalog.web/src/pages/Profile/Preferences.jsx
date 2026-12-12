import {useState} from 'react';
import {Link} from 'react-router-dom';
import {useQueryClient} from '@tanstack/react-query';
import {ArrowLeft} from 'lucide-react';
import {useAuth} from '../../context/AuthContext';
import api from '../../services/api';
import styles from './Profile.module.css';
export default function Preferences(){
  const {user,updateProfileState}=useAuth(),cache=useQueryClient();
  const [visible,setVisible]=useState(!!user.shareFavorites),[busy,setBusy]=useState(false),[notice,setNotice]=useState('');
  async function save(e){
    e.preventDefault();setBusy(true);setNotice('');
    try {await api.put('/api/profiles/me/preferences',{shareFavorites:visible});
      updateProfileState(prev=>prev?.id===user.id?{...prev,shareFavorites:visible}:prev);
      await cache.invalidateQueries({queryKey:['social-profile',user.id]});
      setNotice('Preferências salvas.');
    }catch(err){setNotice(err.message||'Não foi possível salvar.');}finally{setBusy(false);}
  }
  return <section className={styles.container}><Link className={styles.backLink} to="/configuracoes"><ArrowLeft size={16}/>Voltar às configurações</Link>
    <h1 className={styles.title}>Preferências</h1><form className={styles.formCard} onSubmit={save}>
    <fieldset className={styles.visibility}><legend>Quem pode ver meus favoritos no perfil?</legend>
    {[[false,'Somente eu'],[true,'Todos']].map(([v,label])=><label key={label}><input type="radio" name="favorites" checked={visible===v} disabled={busy} onChange={()=>{setVisible(v);setNotice('');}}/> {label}</label>)}</fieldset>
    <button className={styles.activityLink} disabled={busy}>Salvar preferências</button><p role="status">{notice}</p></form></section>;
}
