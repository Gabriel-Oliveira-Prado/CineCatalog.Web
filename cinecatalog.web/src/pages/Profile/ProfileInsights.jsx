import { Link } from 'react-router-dom';
import ReviewText from '../../components/ReviewText';
import ReviewTimestamp from '../MovieDetails/ReviewTimestamp';
import { slugify } from '../../utils/slugify';
import styles from './SocialProfile.module.css';

export function Stats({ stats }) {
  if (!stats?.rated) return null;
  const hours = Math.floor(stats.minutes / 60);
  const minutes = stats.minutes % 60;
  const time = [hours && hours + 'h', minutes && minutes + 'min'].filter(Boolean).join(' ');
  return <section className={styles.insights} aria-label="Estatísticas do perfil">
    <dl>
      <div><dt>Filmes avaliados</dt><dd>{stats.rated}</dd></div>
      <div><dt>Nota média</dt><dd>{stats.average.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} <small>/ 5</small></dd></div>
      <div><dt>Tempo assistido estimado</dt><dd>{time || 'Sem duração'}</dd></div>
      <div><dt>Gêneros favoritos</dt><dd>{stats.genres.length ? stats.genres.join(' · ') : 'Sem notas de 4 ou 5 estrelas'}</dd></div>
    </dl>
    <small>O tempo soma a duração dos filmes avaliados{stats.knownDurations < stats.rated && ' com duração conhecida'}. Os gêneros são os que mais receberam 4 ou 5 estrelas.</small>
  </section>;
}

// Só exibe avaliações com texto; o link abre a ficha do filme comentado.
export function RecentComments({ comments }) {
  if (!comments?.length) return null;
  return <section className={styles.section} aria-labelledby="recent-comments">
    <h2 id="recent-comments">Últimos comentários</h2>
    <ol className={styles.comments}>
      {comments.map(item => {
        return <li key={item.movieId}>
          {item.imageUrl && <img src={item.imageUrl} width="60" height="90" alt="" loading="lazy" />}
          <div>
            <Link to={'/filme/' + item.movieId + '/' + slugify(item.title)}>{item.title}</Link>
            <small><strong>{item.rating}/5</strong> · {item.edited && 'Editado em '}
              <ReviewTimestamp value={item.date}/>
            </small>
            <ReviewText review={item} key={item.date}>
            {item.comment.length > 230 ? <details><summary><span>{item.comment.slice(0, 225)}… Ler mais</span><span>Mostrar menos</span></summary>
              <p>{item.comment}</p></details> : <p>{item.comment}</p>}
            </ReviewText>
          </div>
        </li>;
      })}
    </ol>
  </section>;
}
