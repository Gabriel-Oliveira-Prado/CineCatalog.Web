/** Mantém navegação e rodapé entre as páginas enquanto a rota interna muda. */
import { Suspense } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { useHeaderScroll } from '../../hooks/useHeaderScroll';
import { useScreenDirectory } from '../../context/ScreenDirectory';
import {useBehavior} from '../../hooks/useBehavior';
import {useAuth} from '../../context/AuthContext';
import SiteNavigation from './SiteNavigation';
import PageBoundary from './PageBoundary';
import { Spinner } from '../ui';
import styles from './Layout.module.css';
import footer from './Footer.module.css';

const Layout = () => {
  const location = useLocation();

  const {loading,user,isAuthenticated}=useAuth();
  useBehavior(location.pathname+location.search,!loading && !user && !isAuthenticated);
  const {hidden,scrolled}=useHeaderScroll(location.key);
  const directory=useScreenDirectory();
  const footerLink=(to,label)=>(!directory || directory.visible(to)) && <Link to={to}>{label}</Link>;
  const isActive = (path) => location.pathname === path;
  const home = isActive('/');
  const fullProfile=/^\/perfil(?:\/[^/]+)?\/?$/.test(location.pathname) && !/^\/perfil\/atividade\/?$/.test(location.pathname);
  const authPage = ['/login', '/cadastro'].includes(location.pathname);
  const fullWidth = home || fullProfile || isActive('/admin') || location.pathname.startsWith('/filme/');


  return (
    <>
    <header className={`${styles.header} ${home && !scrolled ? styles.homeHeader : ''} ${hidden ? styles.hiddenHeader : ''}`}>
        <SiteNavigation />
      </header>
    <div className={`${styles.appContainer} ${home ? styles.edge : ''}`}>

      {!fullWidth && !authPage && <div className="sprocket-divider" aria-hidden="true">
        <div className="sprocket-holes">
          {[...Array(12)].map((_, i) => (
            <div key={i} className="sprocket-hole"></div>
          ))}
        </div>
      </div>}

      <main className={fullWidth ? styles.homeMain : authPage ? styles.authMain : styles.main}>
        <div className={(isActive('/catalogo') || ['/termos','/privacidade','/cookies'].includes(location.pathname)) ? styles.wide : fullWidth || authPage ? undefined : 'container'}>
          <Suspense fallback={
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
              <Spinner size="lg" color="primary" />
            </div>
          }>
            <PageBoundary key={location.pathname}><Outlet /></PageBoundary>
          </Suspense>
        </div>
      </main>
    </div>

      <footer className={`${styles.footer} ${footer.shell}`}>
        <div className={footer.divider} aria-hidden="true">
          <img alt="" src="/brand/cine-initial.svg" width="64" height="64" />
        </div>
        <div className={`container ${styles.footerContent}`}>
          <div>
            <Link to="/" className={styles.logo}><img src="/brand/cinecatalog.svg" alt="CineCatalog" width="168" height="38"/></Link>
            <p className={styles.copy}>Seu catálogo de filmes, favoritos e avaliações.</p>

            <small className={styles.copyright}>© {new Date().getFullYear()} CineCatalog</small>
            <small className={styles.copyright}>Este produto usa a API do TMDB, mas não é endossado nem certificado pelo TMDB.</small>
          </div>
          <nav aria-label="Explorar CineCatalog"><h2>Explorar</h2>
            {footerLink('/','Início')}{footerLink('/catalogo','Catálogo de filmes')}
            <a href="https://www.themoviedb.org/">Catálogo e imagens: TMDB</a>
          </nav>
          <nav aria-label="Informações legais"><h2>Informações</h2>
            {footerLink('/termos','Termos de uso')}{footerLink('/privacidade','Privacidade')}{footerLink('/cookies','Preferências de cookies')}
          </nav>
        </div>
      </footer>
    </>
  );
};

export default Layout;
