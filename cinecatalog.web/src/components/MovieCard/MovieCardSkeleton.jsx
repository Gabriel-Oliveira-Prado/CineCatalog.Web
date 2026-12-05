import { Skeleton } from '../ui';
import styles from './MovieCard.module.css';

export default function MovieCardSkeleton() {
  return <div className={styles.card} aria-hidden="true"><Skeleton variant="rect" height="100%" /></div>;
}
