const integer = new Intl.NumberFormat('pt-BR');
const decimal = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 });
const units = [[1e12, ' tri'], [1e9, ' bi'], [1e6, 'M'], [1e3, ' mil']];

// Trunca para não anunciar um milhão antes da milionésima avaliação.
export function formatCount(value) {
  const exact = integer.format(value);
  const unit = units.find(([size]) => value >= size);
  if (!unit) return { exact, short: exact };
  const [size, suffix] = unit;
  const short = decimal.format(Math.floor(value / (size / 10)) / 10) + suffix;
  return { exact, short };
}
