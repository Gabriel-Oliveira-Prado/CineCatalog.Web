/** Exibe os cartazes da coleção escolhida e trata carregamento, falha e lista vazia. */
import { useMemo, useState } from 'react';
import PersonalPage from '../../components/PersonalPage/PersonalPage';
import { Link } from 'react-router-dom';
import { GradeOptions } from '../../components/Grade/Grade';
import { gradeOf } from '../../utils/grades';
import { Search, ArrowUpDown, Compass, SlidersHorizontal } from 'lucide-react';
import { useWatchlist } from '../../hooks/useWatchlist';
import { useFavorites } from '../../hooks/useFavorites';
import { Button } from '../../components/ui';
import MovieCard from '../../components/MovieCard/MovieCard';
import MovieCardSkeleton from '../../components/MovieCard/MovieCardSkeleton';
import styles from './Favorites.module.css';

function Watchlist() {
  const query = useWatchlist();
  return <Collection query={query} watchlist />;
}

function FavoriteMovies() {
  const query = useFavorites();
  return <Collection query={query} />;
}

const normalize = text => text.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const byName = new Intl.Collator('pt-BR',{sensitivity:'base',numeric:true});
const sorters = {
  title:(a,b)=>byName.compare(a.title,b.title),
  year:(a,b)=>b.releaseYear-a.releaseYear,
  rating:(a,b)=>b.averageRating-a.averageRating,
};

function Collection({query, watchlist}) {
  const {data:movies=[],isLoading,isError,refetch} = query;
  const [search,setSearch] = useState('');
  const [grade,setGrade] = useState('');
  const [order,setOrder] = useState('');
  const shown = useMemo(()=>{
    const term=normalize(search);
    const filtered=movies.filter(movie=>
      (!term || normalize(movie.title).includes(term)) &&
      (!grade || gradeOf(movie.averageRating)?.value===Number(grade)));
    return order ? [...filtered].sort(sorters[order]) : filtered;
  },[movies,search,order,grade]);
  const count = movies.length;
  const total = count+' '+(count===1?'filme':'filmes');
  const summary = shown.length===count ? total : shown.length+' de '+total;

  return <PersonalPage collection title={watchlist?'Quero assistir':'Favoritos'}
    summary={query.isSuccess && summary}
    tools={count>0 && <div className={styles.controls}>
      <label><Search size={17} aria-hidden/>
        <input type="search" aria-label="Filtrar por título" placeholder="Filtrar por título" value={search}
          onChange={e=>setSearch(e.target.value)}/>
      </label>
      <label><SlidersHorizontal size={17} aria-hidden/>
        <select aria-label="Filtrar por nota média" value={grade} onChange={e=>setGrade(e.target.value)}>
          <GradeOptions placeholder="Nota média"/>
        </select>
      </label>
      <label><ArrowUpDown size={17} aria-hidden/>
        <select aria-label="Ordenar filmes" value={order} onChange={e=>setOrder(e.target.value)}>
          <option value="">Ordem original</option>
          <option value="title">Título (A a Z)</option>
          <option value="year">Lançamento</option>
          <option value="rating">Maior nota</option>
        </select>
      </label>
    </div>}>
    {isLoading ? <div className={styles.grid} role="status" aria-label="Carregando filmes">
      {Array.from({length:8},(_,i)=><MovieCardSkeleton key={i}/>)}
    </div> : isError ? <section role="alert" className={styles.notice}>
      <h2>Não foi possível carregar os filmes.</h2>
      <Button onClick={()=>refetch()}>Tentar novamente</Button>
    </section> : !count ?
      <section className={styles.empty}>
        <div>
          <h2>{watchlist?'O que você quer assistir?':'Quais são seus filmes favoritos?'}</h2>
          <p>{watchlist?'Use o marcador na ficha de um filme para guardar aqui o que você quer ver depois.':'Na ficha de um filme, toque no coração para guardar seus favoritos aqui.'}</p>
          <Link className={styles.explore} to="/catalogo"><Compass size={18} aria-hidden/>Explorar catálogo</Link>
        </div>
          <img className={styles.ticket} src="/brand/apoio/ingresso.svg" alt="" width="340" height="200"/>
      </section> : !shown.length ? <section role="status" className={styles.notice}>
        <h2>Nenhum filme corresponde à busca.</h2>
        <Button onClick={()=>{setSearch(''); setGrade('');}}>Limpar busca</Button>
      </section> :
      <div className={styles.grid}>{shown.map(movie=><MovieCard key={movie.id} movie={movie}/>)}</div>}
  </PersonalPage>;
}

export default function Favorites({watchlist = false}) {
  return watchlist ? <Watchlist /> : <FavoriteMovies />;
}
