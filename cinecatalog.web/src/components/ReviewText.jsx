import { useId, useLayoutEffect, useRef, useState } from 'react';
import styles from './ReviewText.module.css';

// Mede as linhas renderizadas: a mesma frase pode caber no computador e quebrar no celular.
function Comment({ text, className, hasSpoiler, onHide, actions }) {
  const paragraph = useRef(null);
  const id = useId();
  const [expanded, setExpanded] = useState(false);
  const [overflow, setOverflow] = useState(false);
  const body = text.trim().replace(/\r\n?/g, '\n').replace(/\n(?:[ \t]*\n){2,}/g, '\n\n');
  useLayoutEffect(() => {
    if (expanded) return;
    const node = paragraph.current;
    const measure = () => setOverflow(node.scrollHeight > node.clientHeight + 1);
    measure();
    if (!window.ResizeObserver) return;
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [expanded, body]);

  return <div className={styles.block}>
    <p ref={paragraph} id={id} className={[styles.text, className, !expanded && styles.preview].filter(Boolean).join(' ')}>
      {(expanded ? body : body.replace(/\n\n/g, '\n')) || 'Avaliação sem comentário.'}
    </p>
    <div className={styles.tools}>
      {(expanded || overflow) && <button type="button" className={styles.more} aria-expanded={expanded}
        aria-controls={id} onClick={() => setExpanded(!expanded)}>{expanded ? 'Mostrar menos' : 'Ler mais'}</button>}
      {hasSpoiler && <button type="button" className={styles.more} onClick={onHide}>Ocultar spoiler</button>}
      {actions}
    </div>
  </div>;
}

// O texto marcado não entra na página nem no leitor de tela antes da confirmação.
export default function ReviewText({ review, className, actions }) {
  const [revealed, setRevealed] = useState(false);
  if (review.hasSpoiler && !revealed) return <div className={styles.block}>
    <div className={styles.hidden}>
      <button type="button" className={styles.more} aria-expanded="false" onClick={() => setRevealed(true)}>
        Contém spoiler · Mostrar comentário
      </button>
    </div>
    <div className={styles.tools}>{actions}</div>
  </div>;
  return <Comment text={review.comment ?? ''} className={className} actions={actions}
    hasSpoiler={review.hasSpoiler} onHide={() => setRevealed(false)} />;
}
