import { createContext, useContext } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from './AuthContext';
import api from '../services/api';

// A API decide as permissões. Um link oculto pode continuar acessível pelo endereço direto.
const Directory = createContext(null);
export function ScreenDirectoryProvider({children}) {
  const {user, loading} = useAuth();
  const query = useQuery({queryKey:['screen-directory', user?.id ?? 'guest'], enabled:!loading,
    queryFn:async ({signal})=>(await api.get('/api/screens',{signal})).data, retry:1});
  const find = path => query.data?.find(screen=>screen.path===path);
  const visible = path => find(path)?.visible ?? (!user && ['/','/catalogo','/login','/termos','/privacidade','/cookies'].includes(path));
  return <Directory.Provider value={{visible,find,query}}>{children}</Directory.Provider>;
}
export const useScreenDirectory = () => useContext(Directory);
