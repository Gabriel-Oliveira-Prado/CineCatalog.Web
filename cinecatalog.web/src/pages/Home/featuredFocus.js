import smartcrop from 'smartcrop';

const cache = new Map();

// Limita a perda de imagem a 12% em um eixo; o ambiente preenche as sobras.
export function fitArtwork(frameWidth, frameHeight, width, height) {
  const ratio = (width / height) / (frameWidth / frameHeight);
  return { width: Math.min(1, ratio / .88), height: Math.min(1, 1 / (ratio * .88)) };
}

// O recorte só escolhe a posição do object-fit:cover, nunca aplica zoom extra.
export function cropPosition(crop, width, height) {
  const percent = (offset, free) => free > 1
    ? Math.round(100 * Math.min(1, Math.max(0, offset / free))) : 50;
  return percent(crop.x, width - crop.width) + '% ' + percent(crop.y, height - crop.height) + '%';
}

export async function featuredFocus(image) {
  const { clientWidth: width, clientHeight: height, naturalWidth, naturalHeight, currentSrc } = image;
  if (!width || !height || !naturalWidth || !naturalHeight || !currentSrc) return '';
  const ratio = width / height;
  if (Math.abs(ratio * naturalHeight / naturalWidth - 1) < .04) return '';
  const key = currentSrc + '|' + ratio.toFixed(2);
  if (cache.has(key)) return cache.get(key);

  // Analisa uma miniatura local. Não baixa a imagem novamente nem armazena seus pixels.
  const scale = Math.min(1, 360 / Math.max(naturalWidth, naturalHeight));
  const preview = document.createElement('canvas');
  preview.width = Math.round(naturalWidth * scale);
  preview.height = Math.round(naturalHeight * scale);
  preview.getContext('2d').drawImage(image, 0, 0, preview.width, preview.height);
  const { topCrop } = await smartcrop.crop(preview, {
    width, height, minScale: 1, prescale: false, step: 4,
  });
  const position = cropPosition(topCrop, preview.width, preview.height);
  if (cache.size >= 36) cache.delete(cache.keys().next().value);
  cache.set(key, position);
  return position;
}
