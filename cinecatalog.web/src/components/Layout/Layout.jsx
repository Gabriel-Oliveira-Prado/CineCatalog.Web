import { Suspense } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import SiteNavigation from './SiteNavigation';
import { Spinner } from '../ui';
import styles from './Layout.module.css';

const Layout = () => {
  const location = useLocation();

  const isActive = (path) => location.pathname === path;
  const home = isActive('/');
  const authPage = ['/login', '/cadastro'].includes(location.pathname);


  return (
    <>
    <div className={styles.appContainer}>
      <header className={`${styles.header} ${home ? styles.homeHeader : ''}`}>
        <SiteNavigation />
      </header>

      {!home && <div className="sprocket-divider" aria-hidden="true">
        <div className="sprocket-holes">
          {[...Array(12)].map((_, i) => (
            <div key={i} className="sprocket-hole"></div>
          ))}
        </div>
      </div>}

      <main className={home ? styles.homeMain : authPage ? styles.authMain : styles.main}>
        <div className={isActive('/catalogo') ? styles.wide : home || authPage ? undefined : 'container'}>
          <Suspense fallback={
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
              <Spinner size="lg" color="primary" />
            </div>
          }>
            <Outlet />
          </Suspense>
        </div>
      </main>
    </div>

      <footer className={styles.footer}>
        <div className={`container ${styles.footerContent}`}>
          <div>
            <Link to="/" className={styles.logo}>Cine<span>Catalog</span></Link>
            <p className={styles.copy}>Seu catálogo de filmes, favoritos e avaliações.</p>
            <small className={styles.copyright}>© {new Date().getFullYear()} CineCatalog</small>
          </div>
          <nav aria-label="Explorar CineCatalog"><h2>Explorar</h2>
            <Link to="/">Início</Link><Link to="/catalogo">Catálogo de filmes</Link>
          </nav>
          <nav aria-label="Informações legais"><h2>Informações</h2>
            <Link to="/termos">Termos de uso</Link><Link to="/privacidade">Privacidade</Link>
          </nav>
        </div>
      </footer>
    </>
  );
};

export default Layout;
