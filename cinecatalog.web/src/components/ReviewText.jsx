import { useState } from 'react';
import styles from './ReviewText.module.css';

// O texto marcado não entra na página nem no leitor de tela antes da confirmação.
export default function ReviewText({ review, children, className }) {
  const [revealed, setRevealed] = useState(false);
  const content = children ?? <p className={className}>{review.comment || 'Avaliação sem comentário.'}</p>;
  if (!review.hasSpoiler) return content;
  return <div className={styles.spoiler}>
    <button type="button" aria-expanded={revealed} onClick={() => setRevealed(v => !v)}>
      {revealed ? 'Ocultar spoiler' : 'Contém spoiler · Mostrar comentário'}
    </button>
    {revealed && content}
  </div>;
}
