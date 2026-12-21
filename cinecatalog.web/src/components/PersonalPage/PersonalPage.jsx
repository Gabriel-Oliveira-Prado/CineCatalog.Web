import { Link, NavLink } from 'react-router-dom';
import { ArrowLeft, Heart, Bookmark, ListVideo } from 'lucide-react';
import { useScreenDirectory } from '../../context/ScreenDirectory';
import styles from './PersonalPage.module.css';

const sections = [
  ['/favoritos', 'Favoritos', Heart],
  ['/quero-assistir', 'Quero assistir', Bookmark],
  ['/listas', 'Listas personalizadas', ListVideo],
];

// Apenas a página ativa consulta os dados; a navegação respeita a permissão da conta.
export default function PersonalPage({ title, summary, tools, collection = false, children }) {
  const screens = useScreenDirectory();
  const visible = path => !screens || screens.visible(path);
  return <div className={styles.page}>
    <header>
      {visible('/perfil') && <Link to="/perfil" className={styles.back}>
        <ArrowLeft size={17} aria-hidden/>Voltar ao meu perfil
      </Link>}
      <div className={styles.heading}>
        <h1>{title}</h1>
        {summary && <span>{summary}</span>}
      </div>
      {collection && <div className={styles.bar}>
        <nav aria-label="Coleções de filmes">
          {sections.filter(([path])=>visible(path)).map(([path,name,Icon])=>
            <NavLink key={path} to={path} aria-label={name}>
              <Icon size={19} aria-hidden/>{path==='/listas' ? <span>Listas<span className={styles.long}> personalizadas</span></span> : name}
            </NavLink>)}
        </nav>
        {tools}
      </div>}
    </header>
    {children}
  </div>;
}
