import { useEffect, useRef, useState } from 'react';
import { formatCount } from '../utils/count';
import styles from './CompactCount.module.css';

// Um contador curto não precisa criar um ponto de tabulação.
export default function CompactCount({ value = 0, singular, plural }) {
  const { exact, short } = formatCount(value);
  const [open, setOpen] = useState(false);
  const root = useRef(null);
  useEffect(() => {
    if (!open) return;
    const dismiss = e => {
      if (e.key === 'Escape' || (e.type === 'pointerdown' && !root.current?.contains(e.target))) setOpen(false);
    };
    document.addEventListener('keydown', dismiss);
    document.addEventListener('pointerdown', dismiss);
    return () => {
      document.removeEventListener('keydown', dismiss);
      document.removeEventListener('pointerdown', dismiss);
    };
  }, [open]);
  const noun = value === 1 ? singular : plural;
  const suffix = noun ? ' ' + noun : '';
  if (short === exact) return <span>{exact}{suffix}</span>;

  return <span ref={root} className={styles.count}
    onPointerEnter={e => { if (e.pointerType === 'mouse') setOpen(true); }}
    onPointerLeave={e => { if (e.pointerType === 'mouse') setOpen(false); }}>
    <button type="button" className={styles.trigger} aria-label={exact + suffix}
      onFocus={e => { if (e.target.matches(':focus-visible')) setOpen(true); }}
      onBlur={() => setOpen(false)}
      onKeyDown={e => { if (e.key === 'Escape' && open) { e.stopPropagation(); setOpen(false); } }}
      onClick={() => setOpen(!open)}>
      {short}{suffix}
    </button>
    {open && <span role="tooltip" className={styles.tip}>{exact}</span>}
  </span>;
}
