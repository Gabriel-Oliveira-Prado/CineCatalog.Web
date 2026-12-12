/** Distingue a data de publicação da última edição de uma avaliação. */
const dateFormat = new Intl.DateTimeFormat('pt-BR');
const dateTimeFormat = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' });

export default function ReviewTimestamp({ value, withTime = false }) {
  // SQL Server pode devolver os instantes UTC da API sem o sufixo de fuso.
  const iso = /(?:Z|[+-]\d\d:\d\d)$/i.test(value) ? value : `${value}Z`;
  const instant = new Date(iso);
  return <time dateTime={iso}>{(withTime ? dateTimeFormat : dateFormat).format(instant)}</time>;
}
