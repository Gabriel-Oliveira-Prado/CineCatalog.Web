import { ChevronsLeft, ChevronsRight } from 'lucide-react';
import ErrorPage from '../NotFound/NotFound';
import { useScreenDirectory } from '../../context/ScreenDirectory';
/** Sincroniza os filtros e a pesquisa do catálogo com os resultados paginados. */
import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { useDebounce } from '../../hooks/useDebounce';
import { Input, Button } from '../../components/ui';
import MovieCard from '../../components/MovieCard/MovieCard';
import MovieCardSkeleton from '../../components/MovieCard/MovieCardSkeleton';
import styles from './Catalog.module.css';

function Pagination({page,total,onChange}) {
  const first=Math.max(1, Math.min(page-2,total-5));
  const pages=Array.from({length:Math.min(6,total)},(_,i)=>first+i);
  const compactFirst=Math.max(1,Math.min(total-2,page-1));
  return <nav className={styles.pagination} aria-label="Páginas do catálogo">
    <div className={styles.numbers}>
      {page>1 && <>
        <button aria-label="Primeira página" onClick={()=>onChange(1)}><ChevronsLeft size={18}/></button>
        <button aria-label="Página anterior" onClick={()=>onChange(page-1)}>Anterior</button>
      </>}
      {pages.map(number=><button key={number} aria-label={'Página '+number}
        data-compact={number>=compactFirst && number<compactFirst+3}
        aria-current={number===page?'page':undefined} onClick={()=>onChange(number)}>{number}</button>)}
      {page<total && <>
        <button aria-label="Próxima página" onClick={()=>onChange(page+1)}>Próxima</button>
        <button aria-label="Última página" onClick={()=>onChange(total)}><ChevronsRight size={18}/></button>
      </>}
    </div>
    <details className={styles.jump}>
      <summary>Página {page} de {total}</summary>
      <form onSubmit={event=>{
        event.preventDefault();
        const form=event.currentTarget, value=form.elements.destination.valueAsNumber;
        if(Number.isInteger(value) && value>=1 && value<=total){
          form.parentElement.open=false;
          onChange(value);
        }
      }}>
        <input aria-label="Número da página" name="destination" type="number" min={1} max={total} required defaultValue={page}/>
        <button>Ir</button>
      </form>
    </details>
  </nav>;
}

const Catalog = () => {
  const { user, loading } = useAuth();
  // Estados de busca e paginação
  const [params, setParams] = useSearchParams();
  const searchInput = params.get('q') || '';
  const setSearchInput = value => setParams(previous => {
    const next = new URLSearchParams(previous);
    if (value) next.set('q', value); else next.delete('q');
    return next;
  }, { replace:true });
  const [page, setPage] = useState(1);
  const [pageSize] = useState(24);
  const [showFilters, setShowFilters] = useState(false);

  // Estados de filtros
  const [genre, setGenre] = useState('');
  const [provider, setProvider] = useState('');
  const platforms = useQuery({
    queryKey: ['streaming-providers'],
    enabled: showFilters,
    staleTime: 3600000,
    queryFn: async ({ signal }) => (await api.get('/api/Movies/platforms', { signal })).data,
  });
  const [director, setDirector] = useState('');
  const [releaseYear, setReleaseYear] = useState('');
  const [minRating, setMinRating] = useState('');
  const [minDuration, setMinDuration] = useState('');
  const [sortChoice, setSortChoice] = useState('');
  const [isDescending, setIsDescending] = useState(true);

  // Debounce para o input de busca (evita requests repetitivos)
  const debouncedSearch = useDebounce(searchInput.trim(), 350);
  const sortBy = sortChoice || (debouncedSearch ? 'relevance' : 'createdat');
  const directory = useScreenDirectory();
  const remember = !!user?.id && (!directory || directory.visible('/perfil/atividade'));
  useEffect(() => {
    if (!remember || searchInput.trim().length < 2 || searchInput.length > 200) return;
    const timer = setTimeout(() => {
      api.post('/api/me/searches', { term: searchInput.trim() }).catch(() => {});
    }, 1200);
    return () => clearTimeout(timer);
  }, [searchInput, remember, user?.id]);

  // Reseta para a página 1 sempre que um filtro mudar
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, genre, provider, director, releaseYear, minRating, minDuration, sortBy, isDescending]);

  // Rola para o topo da página suavemente quando a página muda
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [page]);

  // Query para buscar a lista de Gêneros (para o filtro dropdown)
  const { data: genresData } = useQuery({
    queryKey: ['genres'],
    enabled: showFilters,
    queryFn: async () => {
      const response = await api.get('/api/Genres');
      // Suporta tanto array puro (contrato do Swagger) quanto um possível wrapper { value: [...] }
      const data = response.data;
      if (Array.isArray(data)) return data;
      if (Array.isArray(data?.value)) return data.value;
      if (Array.isArray(data?.items)) return data.items;
      return [];
    },
  });

  // Query para buscar a lista de Filmes com paginação e filtros
  const { data: moviesData, isLoading, isError, error, refetch } = useQuery({
    queryKey: [
      'movies',
      user?.id,
      debouncedSearch,
      provider,
      genre,
      director,
      releaseYear,
      minRating,
      minDuration,
      sortBy,
      isDescending,
      page,
      pageSize
    ],
    queryFn: async ({ signal }) => {
      const params = {
        PageNumber: page,
        PageSize: pageSize,
        SortBy: sortBy,
        IsDescending: isDescending,
      };

      if (debouncedSearch) params.Search = debouncedSearch;
      if (genre) params.Genre = genre;
      if (provider) params.ProviderId = Number(provider);
      if (director) params.Director = director;
      if (releaseYear) params.ReleaseYear = parseInt(releaseYear, 10);
      if (minRating) params.MinRating = parseFloat(minRating);
      if (minDuration) params.MinDuration = parseInt(minDuration, 10);

      const response = await api.get('/api/Movies', { params, signal });
      return response.data;
    },
    enabled: !loading,
    placeholderData: (previous, query) =>
      query?.queryKey[1] === user?.id && query?.queryKey[2] === debouncedSearch && query?.queryKey[3] === provider ? previous : undefined,
    staleTime: 45_000,
  });

  const clearFilters = () => {
    setSearchInput('');
    setGenre('');
    setProvider('');
    setDirector('');
    setReleaseYear('');
    setMinRating('');
    setMinDuration('');
    setSortChoice('');
    setIsDescending(true);
  };

  const hasActiveFilters = genre || provider || director || releaseYear || minRating || minDuration;

  // Cálculos de paginação
  const movies = moviesData?.items || [];
  const totalPages = moviesData?.totalPages || 1;
  const totalCount = moviesData?.totalCount || 0;

  return (
    <div className={`page-fade-in ${styles.container}`}>
      <header className={styles.headerSection}>
        <h1 className={styles.title}>Catálogo de Filmes</h1>
        <p className={styles.subtitle} role="status">
          {!searchInput.trim() ? 'Encontre produções clássicas e grandes novidades da sétima arte'
            : loading || isLoading || debouncedSearch !== searchInput.trim() ? 'Buscando filmes...'
            : isError ? 'Não foi possível concluir a busca.'
            : `${totalCount} ${totalCount === 1 ? 'resultado' : 'resultados'} para “${debouncedSearch}”`}
        </p>
      </header>

      {/* Barra de Controles (Busca + Filtro Expand) */}
      <div className={styles.controlsRow}>
        <div className={styles.searchWrapper}>
          <Input
            placeholder="Buscar por título, diretor, palavra-chave..."
            aria-label="Buscar no catálogo"
            maxLength={200}
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
        </div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`${styles.toggleFiltersBtn} ${showFilters ? styles.active : ''}`}
          aria-expanded={showFilters}
        >

          <span>Filtros {hasActiveFilters ? '(Ativos)' : ''}</span>
        </button>
      </div>

      {/* Painel de Filtros Avançado */}
      {showFilters && (
        <div className={styles.filtersPanel}>
          <div className={styles.filterGroup}>
            <label htmlFor="platform" className={styles.filterLabel}>Plataforma de streaming</label>
            <select id="platform" className={styles.selectInput} value={provider}
              disabled={platforms.isLoading} onChange={e => setProvider(e.target.value)}>
              <option value="">{platforms.isLoading ? 'Carregando…' : 'Todas as plataformas'}</option>
              {Array.isArray(platforms.data) && platforms.data.map(item =>
                <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
            {platforms.isError ? <button type="button" className={styles.toggleFiltersBtn} onClick={() => platforms.refetch()}>Recarregar plataformas</button>
              : <small className={styles.filterLabel}>Inclui aluguel e compra · JustWatch via TMDB</small>}
          </div>
          <div className={styles.filterGroup}>
            <label className={styles.filterLabel}>Gênero</label>
            <select
              value={genre}
              onChange={(e) => setGenre(e.target.value)}
              className={styles.selectInput}
            >
              <option value="">Todos</option>
              {genresData?.map((g) => (
                <option key={g.id} value={g.name}>
                  {g.name}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.filterGroup}>
            <label className={styles.filterLabel}>Diretor</label>
            <Input
              placeholder="Ex: Christopher Nolan"
              value={director}
              onChange={(e) => setDirector(e.target.value)}
              style={{ height: '48px' }}
            />
          </div>

          <div className={styles.filterGroup}>
            <label className={styles.filterLabel}>Ano</label>
            <Input
              type="number"
              placeholder="Ex: 2026"
              value={releaseYear}
              onChange={(e) => setReleaseYear(e.target.value)}
              style={{ height: '48px' }}
            />
          </div>

          <div className={styles.filterGroup}>
            <label className={styles.filterLabel}>Nota Mínima</label>
            <select
              value={minRating}
              onChange={(e) => setMinRating(e.target.value)}
              className={styles.selectInput}
            >
              <option value="">Qualquer nota</option>
              <option value="4">4.0+ Estrelas</option>
              <option value="3">3.0+ Estrelas</option>
              <option value="2">2.0+ Estrelas</option>
            </select>
          </div>

          <div className={styles.filterGroup}>
            <label className={styles.filterLabel}>Duração Mínima (min)</label>
            <Input
              type="number"
              placeholder="Ex: 90"
              value={minDuration}
              onChange={(e) => setMinDuration(e.target.value)}
              style={{ height: '48px' }}
            />
          </div>

          <div className={styles.filterGroup}>
            <label className={styles.filterLabel} htmlFor="catalog-sort">Ordenar por</label>
            <select
              id="catalog-sort"
              value={sortBy}
              onChange={(e) => setSortChoice(e.target.value === 'relevance' ? '' : e.target.value)}
              className={styles.selectInput}
            >
              {debouncedSearch && <option value="relevance">Relevância</option>}
              <option value="createdat">Adicionado recente</option>
              <option value="title">Título</option>
              <option value="releaseyear">Ano de lançamento</option>
              <option value="durationminutes">Duração</option>
              <option value="averagerating">Nota média</option>
              <option value="popularity">Popularidade</option>
            </select>
          </div>

          {sortBy !== 'relevance' && (
            <div className={styles.filterGroup}>
              <label className={styles.filterLabel} htmlFor="catalog-direction">Ordem</label>
              <select
                id="catalog-direction"
                value={isDescending ? 'true' : 'false'}
                onChange={(e) => setIsDescending(e.target.value === 'true')}
                className={styles.selectInput}
              >
                <option value="true">Decrescente</option>
                <option value="false">Crescente</option>
              </select>
            </div>
          )}

          {hasActiveFilters && (
            <div className={styles.clearFiltersRow}>
              <Button
                variant="secondary"
                onClick={clearFilters}

              >
                Limpar Filtros
              </Button>
            </div>
          )}
        </div>
      )}

      {/* Grid de Exibição ou Estados */}
      {loading || isLoading || debouncedSearch !== searchInput.trim() ? (
        <div className={styles.grid} aria-busy="true" aria-label="Buscando filmes">
          {[...Array(pageSize)].map((_, i) => (
            <MovieCardSkeleton key={i} />
          ))}
        </div>
      ) : isError ? (
        <ErrorPage status={error?.status ?? 500} retry={refetch}/>
      ) : movies.length === 0 ? (
        <div className={styles.statusContainer}>

          <h3 className={styles.statusTitle}>Nenhum filme encontrado</h3>
          <p className={styles.statusText}>
            {hasActiveFilters ? 'Experimente alterar os filtros ou buscar outro título.' : 'Experimente buscar por outra parte do título ou pelo diretor.'}
          </p>
          {hasActiveFilters && (
            <Button variant="outline" onClick={clearFilters}>Limpar Filtros</Button>
          )}
          {!hasActiveFilters && searchInput && (
            <Button variant="outline" onClick={() => setSearchInput('')}>Limpar busca</Button>
          )}
        </div>
      ) : (
        <>
          <div className={styles.grid}>
            {movies.map((movie) => debouncedSearch ? (
              <div key={movie.id} className={styles.searchResult}>
                <MovieCard movie={movie} />
                <p className={styles.resultTitle} title={movie.title}>{movie.title}</p>
                {movie.releaseYear > 0 && <p className={styles.resultYear}>{movie.releaseYear}</p>}
              </div>
            ) : <MovieCard key={movie.id} movie={movie} />)}
          </div>

          {/* Paginação */}
          {totalPages>1 && <Pagination key={page} page={page} total={totalPages} onChange={setPage}/>}
        </>
      )}
    </div>
  );
};

export default Catalog;
