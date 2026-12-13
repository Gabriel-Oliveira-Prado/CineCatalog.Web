/** Declara as rotas públicas e autenticadas e carrega cada página sob demanda. */
import { lazy } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ScreenDirectoryProvider } from './context/ScreenDirectory';
import ErrorPage from './pages/NotFound/NotFound';
import Layout from './components/Layout/Layout';
import PrivateRoute from './routes/PrivateRoute';
import ScrollToTop from './components/ScrollToTop/ScrollToTop';

// Lazy loading das páginas para reduzir o bundle inicial do JS
const Admin = lazy(() => import('./pages/Admin/Admin'));
const Legal = lazy(() => import('./pages/Legal'));
const Home = lazy(() => import('./pages/Home/Home'));
const Login = lazy(() => import('./pages/Login/Login'));
const Register = lazy(() => import('./pages/Register/Register'));
const Catalog = lazy(() => import('./pages/Catalog/Catalog'));
const MovieDetails = lazy(() => import('./pages/MovieDetails/MovieDetails'));
const ExternalMovie = lazy(() => import('./pages/MovieDetails/ExternalMovie'));
const Favorites = lazy(() => import('./pages/Favorites/Favorites'));
const Lists = lazy(() => import('./pages/Community/Lists'));
const Following = lazy(() => import('./pages/Community/Following'));
const Preferences=lazy(()=>import('./pages/Profile/Preferences'));
const AccountSettings = lazy(() => import('./pages/Profile/Profile'));
const SocialProfile = lazy(() => import('./pages/Profile/SocialProfile'));
const ReviewActivity = lazy(() => import('./pages/Profile/ReviewActivity'));

function App() {
  return (
    <BrowserRouter>
      <ScreenDirectoryProvider>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Layout />}>
          {/* Rotas Públicas */}
          <Route index element={<Home />} />
          <Route path="cookies" element={<Legal cookies />} />
          <Route path="termos" element={<Legal />} />
          <Route path="privacidade" element={<Legal privacy />} />
          <Route path="login" element={<Login />} />
          <Route path="cadastro" element={<Register />} />
          <Route path="catalogo" element={<Catalog />} />
          <Route path="filme/:id/:slug?" element={<MovieDetails />} />
          <Route path="filme/externo/:externalId/:slug?" element={<ExternalMovie />} />
          <Route path="perfil/:id" element={<SocialProfile />} />
          <Route path="admin" element={<PrivateRoute><Admin /></PrivateRoute>} />
          <Route path="preferencias" element={<PrivateRoute><Preferences/></PrivateRoute>}/>
          <Route path="configuracoes" element={<PrivateRoute><AccountSettings /></PrivateRoute>} />
          
          {/* Rotas Privadas (Protegidas) */}
          <Route path="perfil/atividade" element={<PrivateRoute><ReviewActivity /></PrivateRoute>} />
          <Route path="listas" element={<PrivateRoute><Lists /></PrivateRoute>} />
          <Route path="seguindo" element={<PrivateRoute><Following /></PrivateRoute>} />
          <Route path="quero-assistir" element={<PrivateRoute><Favorites watchlist /></PrivateRoute>} />
          <Route 
            path="favoritos" 
            element={
              <PrivateRoute>
                <Favorites />
              </PrivateRoute>
            } 
          />
          <Route 
            path="perfil" 
            element={
              <PrivateRoute>
                <SocialProfile />
              </PrivateRoute>
            } 
          />
          
          {/* Rota 404 */}
          <Route path="*" element={<ErrorPage />} />
        </Route>
      </Routes>
    </ScreenDirectoryProvider>
    </BrowserRouter>
  );
}

export default App;
