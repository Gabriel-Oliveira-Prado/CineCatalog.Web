/** Distingue telas com ponteiro preciso de telas de toque sem depender só da largura. */
import { useSyncExternalStore } from 'react';

const query = '(min-width: 701px) and (hover: hover) and (pointer: fine)';
function subscribe(update) {
  const media = window.matchMedia?.(query);
  media?.addEventListener('change', update);
  return () => media?.removeEventListener('change', update);
}

export function useDesktopPointer() {
  return useSyncExternalStore(subscribe, () => Boolean(window.matchMedia?.(query).matches), () => false);
}
