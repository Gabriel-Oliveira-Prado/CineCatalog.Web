import { useRef } from 'react';

// O toque e o trackpad usam a rolagem nativa. Para o mouse, captura o
// ponteiro só depois do deslocamento mínimo, preservando o clique no cartaz.
export function useRailDrag() {
  const start = useRef(null);
  const dragged = useRef(false);

  function finish(event) {
    if (start.current?.id !== event.pointerId) return;
    start.current = null;
    delete event.currentTarget.dataset.dragging;
  }

  return {
    onPointerDown(event) {
      dragged.current = false;
      const rail = event.currentTarget;
      if (event.pointerType !== 'mouse' || event.button !== 0 ||
          event.target.closest('dialog') || rail.scrollWidth <= rail.clientWidth) return;
      start.current = { id: event.pointerId, x: event.clientX, left: rail.scrollLeft };
    },
    onPointerMove(event) {
      const origin = start.current;
      if (!origin || origin.id !== event.pointerId) return;
      if (!(event.buttons & 1)) return finish(event);
      const delta = event.clientX - origin.x;
      const rail = event.currentTarget;
      if (!dragged.current) {
        if (Math.abs(delta) < 6) return;
        rail.setPointerCapture(event.pointerId);
        rail.dataset.dragging = 'true';
        dragged.current = true;
      }
      rail.scrollLeft = origin.left - delta;
    },
    onPointerUp: finish,
    onPointerCancel: finish,
    onLostPointerCapture: finish,
    onClickCapture(event) {
      if (dragged.current && event.detail > 0) {
        event.preventDefault();
        event.stopPropagation();
      }
      dragged.current = false;
    },
  };
}
