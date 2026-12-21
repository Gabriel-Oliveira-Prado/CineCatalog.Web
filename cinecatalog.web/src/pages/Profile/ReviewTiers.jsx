import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { Grade } from '../../components/Grade/Grade';
import { Button } from '../../components/ui';
import { grades, gradeOf } from '../../utils/grades';
import { slugify } from '../../utils/slugify';
import { useRailDrag } from '../../hooks/useRailDrag';
import ReviewText from '../../components/ReviewText';
import CompactCount from '../../components/CompactCount';
import { formatCount } from '../../utils/count';
import ReviewTimestamp from '../MovieDetails/ReviewTimestamp';
import profile from './SocialProfile.module.css';
import styles from './ReviewTiers.module.css';

export function ReviewDialog({review, own, onClose}) {
  const dialog = useRef(null);
  useEffect(() => {
    dialog.current.showModal();
  }, []);
  const personal = own ? 'Sua nota' : 'Nota do perfil';
  const count = review.reviewsCount;
  return <dialog ref={dialog} className={`${profile.reviewDialog} ${styles.details}`} onClose={onClose}
    aria-label={'Avaliação de '+review.movieTitle}>
    <div className={styles.intro}>
      {review.imageUrl && <img width="66" height="99" src={review.imageUrl} alt=""/>}
      <div>
        <h2>{review.movieTitle}</h2>
        {review.activityAt && <p><ReviewTimestamp value={review.activityAt}/></p>}
      </div>
    </div>
    <dl className={styles.comparison}>
      <div><dt>{personal}</dt><dd><Grade value={review.rating} label={personal}/></dd></div>
      <div><dt>Média geral</dt><dd><Grade value={review.averageRating} label="Média geral"/>
        {count > 0 && <small><CompactCount value={count} singular="avaliação" plural="avaliações"/></small>}
      </dd></div>
    </dl>
    {review.comment && <ReviewText review={review} className={profile.comment}/>}
    <div className={profile.actions}>
      <Link to={'/filme/'+review.movieId+'/'+slugify(review.movieTitle)}>Abrir filme</Link>
      <Button autoFocus onClick={()=>dialog.current.close()}>Fechar</Button>
    </div>
  </dialog>;
}

function TierFilm({review, onOpen}) {
  const [failed, setFailed] = useState(false);
  const average = gradeOf(review.averageRating);
  return <li>
    <button type="button" className={styles.poster} aria-haspopup="dialog"
      aria-label={'Ler avaliação: '+review.movieTitle}
      aria-description={average ? 'Média geral: '+average.letter : 'Sem média geral'}
      title={review.movieTitle} onClick={()=>onOpen(review)}>
      {review.imageUrl && !failed
        ? <img alt="" src={review.imageUrl.replace('/t/p/w500/', '/t/p/w185/')} draggable={false}
            decoding="async" loading="lazy" onError={()=>setFailed(true)}/>
        : <span className={styles.missing}>{review.movieTitle}</span>}
      <span className={styles.average}>Média <Grade value={review.averageRating} label="Média geral"/></span>
    </button>
  </li>;
}

function TierRow({grade, tier, own, onOpen, onShowAll}) {
  const drag = useRailDrag();
  const total = tier?.totalCount ?? 0;
  const label = own ? 'Sua nota' : 'Nota do perfil';
  return <div className={styles.row} style={{'--tier':grade.color}}>
    <div className={styles.rank}>
      <strong>{grade.letter}</strong>
      <CompactCount value={total} singular="filme" plural="filmes"/>
    </div>
    <ul {...drag} className={styles.films} aria-label={label+' '+grade.letter}>
      {tier?.items.map(review=><TierFilm key={review.movieId} review={review} onOpen={onOpen}/>)}
      {onShowAll && total > tier?.items.length && <li>
        <button className={styles.more} type="button" onClick={()=>onShowAll(String(grade.value))}
          aria-label={'Ver todos os filmes com nota '+grade.letter}>
          <ChevronRight size={24} aria-hidden/>Ver todos ({formatCount(total).short})
        </button>
      </li>}
    </ul>
  </div>;
}

export default function ReviewTiers({tiers, own, onOpen, onShowAll}) {
  return <div className={styles.board}>
    {grades.map(grade => {
      const tier = tiers.find(t => t.rating === grade.value);
      return tier?.totalCount > 0 && <TierRow key={grade.letter} grade={grade} tier={tier}
        own={own} onOpen={onOpen} onShowAll={onShowAll}/>;
    })}
  </div>;
}
