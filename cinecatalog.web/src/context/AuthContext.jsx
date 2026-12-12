/** Compartilha a sessão atual; tokens ficam em cookies e não no armazenamento do navegador. */
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import api from '../services/api';

const AuthContext = createContext(null);

const clearLegacyTokenStorage = () => {
  localStorage.removeItem('@CineCatalog:accessToken');
  localStorage.removeItem('@CineCatalog:refreshToken');
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const handleLogoutLocal = useCallback(() => {
    clearLegacyTokenStorage();
    setUser(null);
  }, []);

  const loadUser = useCallback(async () => {
    try {
      const response = await api.get('/api/Auth/me', {
        // Initial anonymous visits must not display an erroneous "session expired" toast.
        suppressAuthLogoutEvent: true,
      });
      setUser(response.data);
    } catch (error) {
      if (error.status === 401 || error.status === 403) {
        handleLogoutLocal();
      } else {
        console.error('Erro ao carregar perfil do usuário:', error);
      }
    } finally {
      setLoading(false);
    }
  }, [handleLogoutLocal]);

  useEffect(() => {
    clearLegacyTokenStorage();
    loadUser();

    const handleForceLogout = () => {
      handleLogoutLocal();
      toast.error('Sua sessão expirou. Faça login novamente.');
    };

    window.addEventListener('auth:logout', handleForceLogout);
    return () => window.removeEventListener('auth:logout', handleForceLogout);
  }, [handleLogoutLocal, loadUser]);

  const login = async (email, password) => {
    await api.post('/api/Auth/login', { email, password });
    const userResponse = await api.get('/api/Auth/me');
    setUser(userResponse.data);
    toast.success(`Bem-vindo de volta, ${userResponse.data.name}!`);
    return userResponse.data;
  };

  const register = async (name, email, password) => {
    const response = await api.post('/api/Auth/register', { name, email, password });
    toast.success('Cadastro realizado com sucesso! Faça seu login.');
    return response.data;
  };

  const logout = async () => {
    try {
      await api.post('/api/Auth/logout');
    } finally {
      handleLogoutLocal();
    }
    toast.success('Sessão encerrada com sucesso.');
  };

  const updateProfileState = (updatedUser) => {
    setUser(updatedUser);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        loading,
        login,
        register,
        logout,
        updateProfileState,
        refreshProfile: loadUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser utilizado dentro de um AuthProvider');
  }
  return context;
};
