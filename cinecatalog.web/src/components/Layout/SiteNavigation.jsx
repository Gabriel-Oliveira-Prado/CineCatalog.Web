import { useEffect, useRef } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X, Film, Bookmark, Heart, User, Settings, Home, LogIn, Shield, ListVideo } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import FilmSearch from './FilmSearch';
import styles from './SiteNavigation.module.css';

import {avatarSource} from '../../utils/avatarSource';
import SignOutButton from '../../pages/Profile/SignOutButton';
import { useScreenDirectory } from '../../context/ScreenDirectory';

// Navegação comum às telas: pesquisa, atalhos autorizados e gaveta lateral.
const links = [['/', 'Início', Home], ['/catalogo','Catálogo', Film]];
const account = [['/perfil','Meu perfil',User],['/favoritos','Favoritos',Heart],['/quero-assistir','Quero assistir',Bookmark],
  ['/listas','Listas personalizadas',ListVideo],['/configuracoes','Configurações',Settings],['/admin','Administração',Shield]];
export default function SiteNavigation() {
  const {isAuthenticated,user} = useAuth();
  const directory=useScreenDirectory();
  const visible=path=>directory ? directory.visible(path) : path!=='/admin';
  const drawer = useRef(null);
  const location = useLocation();
  const currentQuery = new URLSearchParams(location.search).get('q') || '';
  useEffect(()=>{if(drawer.current?.open) drawer.current.close();},[location.key]);
  useEffect(()=>{
    let start;
    function begin(e) {
      const t=e.touches[0];
      start=e.touches.length===1 && t.clientX<=32 && !drawer.current?.open &&
        window.matchMedia('(max-width:700px)').matches && !e.target.closest?.('input,textarea,dialog,button') ? [t.clientX,t.clientY] : null;
    }
    function end(e) {
      if(start && e.changedTouches.length===1){
        const t=e.changedTouches[0], dx=t.clientX-start[0], dy=Math.abs(t.clientY-start[1]);
        if(dx>=60 && dx>dy*2 && !drawer.current?.open) drawer.current?.showModal();
      }
      start=null;
    }
    function cancel(){start=null;}
    document.addEventListener('touchstart',begin,{passive:true});
    document.addEventListener('touchend',end,{passive:true});
    document.addEventListener('touchcancel',cancel);
    return ()=>{document.removeEventListener('touchstart',begin);document.removeEventListener('touchend',end);document.removeEventListener('touchcancel',cancel);};
  },[]);
  return <div className={styles.bar}>
    <button type="button" className={styles.icon} aria-label="Abrir menu" aria-haspopup="dialog" onClick={()=>drawer.current.showModal()}><Menu /></button>
    <Link className={styles.brand} to="/" aria-label="CineCatalog, início"><img src="/brand/cinecatalog.svg" alt="CineCatalog" width="148" height="34"/></Link>
    <div className={styles.tools}>
      {visible("/catalogo") && <Link className={styles.catalog} to="/catalogo">Catálogo</Link>}
      <FilmSearch key={location.key} initial={currentQuery} remember={!!user && visible('/perfil/atividade')} />
      {!isAuthenticated && location.pathname !== '/cadastro' && visible('/cadastro') &&
        <Link className={styles.join} to="/cadastro"><span>Criar conta</span></Link>}
    </div>
    <dialog ref={drawer} className={styles.drawer} aria-label="Menu principal" onClick={e=>{if(e.target===drawer.current)drawer.current.close();}}>
      <div className={styles.panel}>
        <div className={styles.drawerHead}><img src="/brand/cinecatalog.svg" alt="CineCatalog" width="145" height="33"/><button className={styles.icon} aria-label="Fechar menu" onClick={()=>drawer.current.close()}><X/></button></div>
        <nav aria-label="Navegação principal">{[...links,...(isAuthenticated?account:[['/login','Entrar',LogIn],['/cadastro','Criar conta',User]])].filter(([path])=>visible(path)).map(([path,label,Icon])=>
          <NavLink key={path} end to={path} onClick={()=>drawer.current.close()}><Icon size={18} aria-hidden="true"/>{label}</NavLink>)}</nav>
        {isAuthenticated && <div className={styles.bottom}>
          <div className={styles.accountId}>
            <img src={avatarSource(user?.avatarUrl)} alt="" width="44" height="44" />
            <div>
              <strong>{user?.name}</strong>
              {visible('/perfil') &&
                <NavLink to="/perfil" onClick={() => drawer.current.close()}>
                  Ver meu perfil <User size={19} aria-hidden="true" />
                </NavLink>}
            </div>
          </div>
          <SignOutButton beforeConfirm={() => drawer.current.close()} />
        </div>}
      </div>
    </dialog>
  </div>;
}
