/** Confere sessão e acesso à tela antes de renderizar conteúdo privado. */
import { useScreenDirectory } from '../context/ScreenDirectory';
import { Navigate, useLocation } from 'react-router-dom';
import ErrorPage from '../pages/NotFound/NotFound';
import { useAuth } from '../context/AuthContext';
import { Spinner } from '../components/ui';

const PrivateRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  const directory = useScreenDirectory();
  const location = useLocation();

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <Spinner size="lg" color="primary" />
      </div>
    );
  }

  if (!isAuthenticated) {
    // Redireciona para o login salvando a rota atual que tentou acessar
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (directory) {
    if (directory.query.isPending) return <p role="status">Consultando acesso…</p>;
    if (directory.query.isError) return <ErrorPage status={directory.query.error?.status ?? 503} retry={directory.query.refetch}/>;
    if (!directory.find(location.pathname.replace(/\/$/,''))?.allowed) return <ErrorPage status={403}/>;
  }
  return children;
};

export default PrivateRoute;
