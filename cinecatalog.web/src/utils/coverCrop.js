export const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

// O ponto central é uma fração da foto original. O recorte nunca expõe bordas vazias.
export function cropBounds(width, height, view) {
  const w = Math.min(width, height * 4) / view.zoom;
  const h = w / 4;
  return { w, h, left: clamp(view.x * width - w/2, 0, width - w),
    top: clamp(view.y * height - h/2, 0, height - h) };
}
