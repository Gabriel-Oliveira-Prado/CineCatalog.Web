import { gradeOf, grades } from '../../utils/grades';
import styles from './Grade.module.css';

export function Grade({ value, label = 'Nota', id }) {
  const grade = gradeOf(value);
  const description = grade ? label + ': ' + grade.letter : 'Sem avaliações';
  return <span id={id} className={styles.badge} role="img" aria-label={description}
    title={description} style={{ '--grade': grade?.color }}>
    {grade?.letter ?? 'N/A'}
  </span>;
}

export function GradeOptions({placeholder = 'Todas as notas'}) {
  return <>
    <option value="">{placeholder}</option>
    {grades.map(({ value, letter }) => <option key={letter} value={value}>Nota {letter}</option>)}
  </>;
}

export function GradePicker({ value, onChange }) {
  return <div className={styles.picker} role="group" aria-label="Sua nota">
    <p>Sua nota <span>S é a maior, F é a menor</span></p>
    <div className={styles.options}>
      {grades.map(({ letter, value: score, color }) => (
        <button key={letter} type="button" aria-label={'Dar nota ' + letter}
          aria-pressed={value === score} onClick={() => onChange(score)}
          style={{ '--grade': color }}>{letter}</button>
      ))}
    </div>
  </div>;
}
