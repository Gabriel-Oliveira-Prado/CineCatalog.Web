import styles from './Home.module.css';

// Compartilha o tamanho real do destaque enquanto os dados e depois a imagem chegam.
export function ArtPlaceholder() {
  return <div className={styles.artPlaceholder} aria-hidden="true">
    <div className={styles.ghostCopy}>
      <span/><span/><span/><span/><span/>
    </div>
  </div>;
}

export default function FeaturedSkeleton() {
  return <section className={styles.featured} aria-label="Carregando destaques" aria-busy="true">
    <div className={styles.featuredCard}>
      <ArtPlaceholder/>
      <div className={styles.controls} aria-hidden="true">
        <span className={styles.ghostControls}/>
      </div>
    </div>
  </section>;
}
