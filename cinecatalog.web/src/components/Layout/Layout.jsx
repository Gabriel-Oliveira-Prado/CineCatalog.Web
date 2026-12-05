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

  // Extrai o primeiro nome para exibir na nav bar
  const getFirstName = (fullName) => {
    if (!fullName) return '';
    return fullName.split(' ')[0];
  };

  return (
    <div className={styles.appContainer}>
      <header className={styles.header}>
        <div className={`container ${styles.headerContent}`}>
          <Link to="/" className={styles.logo}>
            <img src="/cine-mark.svg" width="36" height="36" alt="" />Cine<span>Catalog</span>
          </Link>

          <nav className={styles.nav}>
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

                  <span>Favoritos</span>
                </Link>
                <Link
                  to="/perfil"
                  className={`${styles.navLink} ${isActive('/perfil') ? styles.active : ''}`}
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

      {/* Elemento de Assinatura - Perfuração de Filme no topo da página principal */}
      <div className="sprocket-divider">
        <div className="sprocket-holes">
          {[...Array(12)].map((_, i) => (
            <div key={i} className="sprocket-hole"></div>
          ))}
        </div>
      </div>

      <main className={['/login','/cadastro'].includes(location.pathname) ? styles.authMain : styles.main}>
        <div className={['/', '/catalogo'].includes(location.pathname) ? styles.wide : ['/login','/cadastro'].includes(location.pathname) ? undefined : 'container'}>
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
        <div className="sprocket-divider" style={{ marginBottom: '20px' }}>
          <div className="sprocket-holes">
            {[...Array(12)].map((_, i) => (
              <div key={i} className="sprocket-hole"></div>
            ))}
          </div>
        </div>
        <div className={`container ${styles.footerContent}`}>
          <span className={styles.logo}>
            <img src="/cine-mark.svg" width="36" height="36" alt="" />Cine<span>Catalog</span>
          </span>
          <nav aria-label="Informações legais"><Link to="/termos">Termos de uso</Link> · <Link to="/privacidade">Privacidade</Link></nav>
          <p className={styles.copy}>
            &copy; {new Date().getFullYear()} CineCatalog. Todos os direitos reservados.
          </p>

        </div>
      </footer>
    </div>
  );
};

export default Layout;
