import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, Search, Film, Bookmark, Heart, User, Settings, History, Home, LogIn } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import styles from './SiteNavigation.module.css';

const links = [['/', 'Início', Home], ['/catalogo','Catálogo', Film]];
const account = [['/perfil','Meu perfil',User],['/favoritos','Favoritos',Heart],['/quero-assistir','Quero assistir',Bookmark],
  ['/perfil/atividade','Minha atividade',History],['/configuracoes','Configurações da conta',Settings]];
export default function SiteNavigation() {
  const {isAuthenticated} = useAuth();
  const drawer = useRef(null);
  const [mobileSearch,setMobileSearch] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const input = useRef(null);
  const searchToggle = useRef(null);
  const currentQuery = new URLSearchParams(location.search).get('q') || '';
  const [term,setTerm] = useState(currentQuery);
  useEffect(()=>{if(drawer.current?.open) drawer.current.close();setMobileSearch(false);setTerm(currentQuery);},[location.key,currentQuery]);
  useEffect(()=>{if(mobileSearch) input.current?.focus();},[mobileSearch]);
  return <div className={styles.bar}>
    <button type="button" className={styles.icon} aria-label="Abrir menu" aria-haspopup="dialog" onClick={()=>drawer.current.showModal()}><Menu /></button>
    <Link className={styles.brand} to="/" aria-label="CineCatalog, início"><img src="/cine-initial.svg" alt="" width="52" height="52"/><span>Cine<i>Catalog</i></span></Link>
    <div className={styles.tools}>
      <form role="search" aria-label="Pesquisa de filmes" className={`${styles.search} ${mobileSearch?styles.openSearch:''}`}
        onKeyDown={e=>{if(e.key==='Escape'&&mobileSearch){setMobileSearch(false);searchToggle.current?.focus();}}}
        onSubmit={e=>{e.preventDefault();const q=term.trim();navigate('/catalogo'+(q?'?'+new URLSearchParams({q}):''));}}>
        <input ref={input} type="search" aria-label="Pesquisar filmes" placeholder="Pesquisar filmes" maxLength={200} value={term} onChange={e=>setTerm(e.target.value)}/>
        <button aria-label="Buscar filmes"><Search size={18}/></button>
      </form>
      <Link className={styles.catalog} to="/catalogo">Catálogo</Link>
      <button type="button" ref={searchToggle} className={`${styles.icon} ${styles.mobile}`} aria-expanded={mobileSearch} aria-label={mobileSearch?'Fechar pesquisa':'Abrir pesquisa'} onClick={()=>setMobileSearch(!mobileSearch)}>{mobileSearch?<X/>:<Search/>}</button>
    </div>
    <dialog ref={drawer} className={styles.drawer} aria-label="Menu principal" onClick={e=>{if(e.target===drawer.current)drawer.current.close();}}>
      <div className={styles.panel}>
        <div className={styles.drawerHead}><strong>CineCatalog</strong><button className={styles.icon} aria-label="Fechar menu" onClick={()=>drawer.current.close()}><X/></button></div>
        <nav aria-label="Navegação principal">{[...links,...(isAuthenticated?account:[['/login','Entrar',LogIn]])].map(([path,label,Icon])=>
          <NavLink key={path} end to={path} onClick={()=>drawer.current.close()}><Icon size={18} aria-hidden="true"/>{label}</NavLink>)}</nav>
      </div>
    </dialog>
  </div>;
}
