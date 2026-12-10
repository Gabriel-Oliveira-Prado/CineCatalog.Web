import { Suspense } from 'react';
import { Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
import Swal from 'sweetalert2';
import { useAuth } from '../../context/AuthContext';
import { Spinner } from '../ui';
import styles from './Layout.module.css';

const Layout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated, logout } = useAuth();

  const handleLogout = () => {
    Swal.fire({
      title: 'Deseja realmente sair?',
      text: 'Você precisará fazer login novamente para acessar seus favoritos e avaliações.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: 'var(--primary-color)',
      cancelButtonColor: 'var(--color-error)',
      confirmButtonText: 'Sim, sair!',
      cancelButtonText: 'Cancelar',
      background: 'var(--surface-color)',
      color: 'var(--text-main)',
    }).then((result) => {
      if (result.isConfirmed) {
        logout();
        navigate('/');
      }
    });
  };

  const isActive = (path) => location.pathname === path;
  const home = isActive('/');
  const authPage = ['/login', '/cadastro'].includes(location.pathname);

  // Extrai o primeiro nome para exibir na nav bar
  const getFirstName = (fullName) => {
    if (!fullName) return '';
    return fullName.split(' ')[0];
  };

  return (
    <div className={styles.appContainer}>
      <header className={`${styles.header} ${home ? styles.homeHeader : ''}`}>
        <div className={`container ${styles.headerContent}`}>
          <Link to="/" className={styles.logo}>
            Cine<span>Catalog</span>
          </Link>

          <nav className={styles.nav} aria-label="Navegação principal">
            <Link
              to="/catalogo"
              className={`${styles.navLink} ${isActive('/catalogo') ? styles.active : ''}`}
            >

              <span>Catálogo</span>
            </Link>

            {isAuthenticated ? (
              <>
                <Link
                  to="/favoritos"
                  className={`${styles.navLink} ${isActive('/favoritos') ? styles.active : ''}`}
                >
                  Favoritos
                </Link>
                <Link to="/quero-assistir" className={`${styles.navLink} ${isActive('/quero-assistir') ? styles.active : ''}`}>
                  Quero assistir
                </Link>
                <Link
                  to="/perfil"
                  className={`${styles.navLink} ${location.pathname.startsWith('/perfil') ? styles.active : ''}`}
                >

                  <span>{getFirstName(user?.name) || 'Perfil'}</span>
                </Link>
                <button onClick={handleLogout} className={styles.logoutBtn} aria-label="Sair da conta">

                  <span>Sair</span>
                </button>
              </>
            ) : (
              <Link
                to="/login"
                className={`${styles.loginBtn} ${isActive('/login') ? styles.active : ''}`}
              >

                <span>Entrar</span>
              </Link>
            )}
          </nav>
        </div>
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

      <footer className={styles.footer}>
        <div className={`container ${styles.footerContent}`}>
          <div>
            <Link to="/" className={styles.logo}>Cine<span>Catalog</span></Link>
            <p className={styles.copy}>Seu catálogo de filmes, favoritos e avaliações.</p>
          </div>
          <nav aria-label="Explorar CineCatalog"><h2>Explorar</h2>
            <Link to="/">Início</Link><Link to="/catalogo">Catálogo de filmes</Link>
          </nav>
          <nav aria-label="Informações legais"><h2>Informações</h2>
            <Link to="/termos">Termos de uso</Link><Link to="/privacidade">Privacidade</Link>
          </nav>
        </div>
        <div className={`container ${styles.footerBase}`}><small>© {new Date().getFullYear()} CineCatalog</small><small>Dados de filmes: TMDb</small></div>
      </footer>
    </div>
  );
};

export default Layout;
