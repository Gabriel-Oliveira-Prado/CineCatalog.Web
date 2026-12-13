/** Centraliza chamadas HTTP e compartilha uma única renovação entre requisições concorrentes. */
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || '';

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

let refreshPromise = null;

const isPublicAuthRequest = (url = '') =>
  ['/api/Auth/login', '/api/Auth/register', '/api/Auth/refresh', '/api/Auth/logout']
    .some((path) => url.includes(path));

const refreshSession = () => {
  if (!refreshPromise) {
    refreshPromise = axios.post(`${API_URL}/api/Auth/refresh`, null, {
      withCredentials: true,
      headers: { Accept: 'application/json' },
    }).finally(() => {
      refreshPromise = null;
    });
  }

  return refreshPromise;
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (
      error.response?.status === 401
      && originalRequest
      && !originalRequest._retry
      && !isPublicAuthRequest(originalRequest.url)
    ) {
      originalRequest._retry = true;

      try {
        await refreshSession();
        return api(originalRequest);
      } catch (refreshError) {
        // Rede instável, limite temporário e falhas 5xx não invalidam a sessão.
        if (refreshError.response?.status === 401 && !originalRequest.suppressAuthLogoutEvent) {
          window.dispatchEvent(new Event('auth:logout'));
        }
        return Promise.reject(parseError(refreshError));
      }
    }

    return Promise.reject(parseError(error));
  }
);

function parseError(error) {
  const customError = {
    message: 'Ocorreu um erro inesperado. Tente novamente mais tarde.',
    status: error.response?.status ?? (error.request ? 0 : 500),
    errors: null,
    title: 'Erro no servidor',
  };

  if (error.response?.data) {
    const data = error.response.data;

    if (data.title || data.detail) {
      customError.title = data.title || customError.title;
      customError.message = data.detail || customError.message;
    }

    if (data.errors) {
      customError.errors = data.errors;
      const firstErrorKey = Object.keys(data.errors)[0];
      if (firstErrorKey && Array.isArray(data.errors[firstErrorKey]) && data.errors[firstErrorKey].length > 0) {
        customError.message = data.errors[firstErrorKey][0];
      }
    } else if (typeof data === 'object') {
      const keys = Object.keys(data).filter((key) =>
        !['title', 'status', 'detail', 'type', 'instance'].includes(key));
      if (keys.length > 0) {
        customError.errors = data;
        const firstKey = keys[0];
        if (Array.isArray(data[firstKey]) && data[firstKey].length > 0) {
          customError.message = data[firstKey][0];
        } else if (typeof data[firstKey] === 'string') {
          customError.message = data[firstKey];
        }
      }
    }
  } else if (error.request) {
    customError.message = 'Não foi possível se conectar ao servidor. Verifique sua conexão.';
    customError.title = 'Erro de Conexão';
  }

  return customError;
}

export default api;
