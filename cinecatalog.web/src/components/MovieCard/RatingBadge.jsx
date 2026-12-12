import styles from './MovieCard.module.css';

const format = new Intl.NumberFormat('pt-BR',{minimumFractionDigits:1,maximumFractionDigits:1});

// O catálogo exibe a média; nos filmes avaliados, o mesmo selo identifica a nota pessoal.
export default function RatingBadge({value, id, personal=false}) {
  const rated = Number.isFinite(value) && value>0;
  const rating = rated ? format.format(value) : 'N/A';
  const label = rated ? (personal?'Nota do perfil: ':'Nota média: ')+rating+' de 5' : 'Sem avaliações';
  return <span id={id} className={styles.ratingBadge} role="img" aria-label={label} title={label}>
    <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" fill={rated?'currentColor':'none'} stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
      <path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.9-6.2-3.3-6.2 3.3 1.2-6.9-5-4.9 6.9-1z"/>
    </svg>{rating}
  </span>;
}
