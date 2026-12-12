/** Confere sessão e acesso à tela antes de renderizar conteúdo privado. */
import { useScreenDirectory } from '../context/ScreenDirectory';
import { Link, Navigate, useLocation } from 'react-router-dom';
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
    if (directory.query.isError) return <section><h1>Não foi possível verificar seu acesso</h1><button onClick={()=>directory.query.refetch()}>Tentar novamente</button></section>;
    if (!directory.find(location.pathname.replace(/\/$/,''))?.allowed) return <section><h1>Tela indisponível para sua conta</h1><Link to="/">Voltar ao início</Link></section>;
  }
  return children;
};

export default PrivateRoute;
