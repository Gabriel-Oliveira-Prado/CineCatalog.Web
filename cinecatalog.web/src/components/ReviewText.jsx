import { useId, useLayoutEffect, useRef, useState } from 'react';
import { Button } from './ui';
import styles from './ReviewText.module.css';

// Mede as linhas renderizadas: a mesma frase pode caber no computador e quebrar no celular.
function Comment({ text, className }) {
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

  return <>
    <p ref={paragraph} id={id} className={[styles.text, className, !expanded && styles.preview].filter(Boolean).join(' ')}>
      {(expanded ? body : body.replace(/\n\n/g, '\n')) || 'Avaliação sem comentário.'}
    </p>
    {(expanded || overflow) && <Button size="sm" className={styles.more} aria-expanded={expanded}
      aria-controls={id} onClick={() => setExpanded(!expanded)}>{expanded ? 'Mostrar menos' : 'Ler mais'}</Button>}
  </>;
}

// O texto marcado não entra na página nem no leitor de tela antes da confirmação.
export default function ReviewText({ review, className }) {
  const [revealed, setRevealed] = useState(false);
  const content = <Comment text={review.comment ?? ''} className={className}/>;
  if (!review.hasSpoiler) return content;
  return <div className={styles.spoiler}>
    <Button size="sm" aria-expanded={revealed} onClick={() => setRevealed(v => !v)}>
      {revealed ? 'Ocultar spoiler' : 'Contém spoiler · Mostrar comentário'}
    </Button>
    {revealed && content}
  </div>;
}
