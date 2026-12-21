// Os códigos antigos continuam válidos. Zero representa ausência de avaliação, nunca F.
export const grades = [
  { letter: 'S', value: 6, color: '#ff8080' },
  { letter: 'A', value: 5, color: '#ffb574' },
  { letter: 'B', value: 4, color: '#ffdc71' },
  { letter: 'C', value: 3, color: '#d9ef79' },
  { letter: 'D', value: 2, color: '#85df9c' },
  { letter: 'F', value: 1, color: '#87c5ff' },
];

export function gradeOf(value) {
  if (!Number.isFinite(value) || value < 1 || value > 6) return null;
  return grades.find(grade => grade.value === Math.round(value));
}
