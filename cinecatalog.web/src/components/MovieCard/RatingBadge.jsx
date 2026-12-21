import { Grade } from '../Grade/Grade';
import styles from './MovieCard.module.css';

export default function RatingBadge({value, id, personal=false}) {
  return <span className={styles.ratingBadge}>
    <Grade id={id} value={value} label={personal ? 'Nota do perfil' : 'Nota média'}/>
  </span>;
}
