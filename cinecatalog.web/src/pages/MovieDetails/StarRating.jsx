/** Oferece cinco notas acionáveis por toque, teclado e leitor de tela. */
import { Star } from 'lucide-react';
import styles from './MovieDetails.module.css';

export default function StarRating({value, onChange}) {
  return <div className={styles.ratingSelector} role="group" aria-label="Sua nota">
    <span aria-hidden="true">Sua nota:</span>
    <div className={styles.starOptions}>
      {[1, 2, 3, 4, 5].map(star => (
        <button key={star} type="button" aria-label={`Dar ${star} de 5 estrelas`}
          aria-pressed={value === star} onClick={() => onChange(star)}
          className={`${styles.starBtn} ${star <= value ? styles.starBtnActive : ''}`}>
          <Star size={24} aria-hidden="true" fill={star <= value ? 'currentColor' : 'none'} />
        </button>
      ))}
    </div>
  </div>;
}
