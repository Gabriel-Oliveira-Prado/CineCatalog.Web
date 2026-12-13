import { useCallback, useRef } from 'react';

// Não intercepta zoom, rolagem horizontal do trackpad ou a página nos limites da fileira.
function scrollHorizontally(event) {
  if (!event.cancelable || event.ctrlKey || event.shiftKey || event.deltaX || !event.deltaY ||
      event.target.closest('dialog')) return;
  const rail = event.currentTarget;
  const end = rail.scrollWidth - rail.clientWidth;
  if (end <= 0 || (event.deltaY > 0 ? rail.scrollLeft >= end - 1 : rail.scrollLeft <= 0)) return;
  const unit = event.deltaMode === 1 ? 20 : event.deltaMode === 2 ? rail.clientWidth : 1;
  event.preventDefault();
  rail.scrollLeft += event.deltaY * unit;
}

// O toque e o trackpad usam a rolagem nativa. Para o mouse, captura o
// ponteiro só depois do deslocamento mínimo, preservando o clique no cartaz.
export function useRailDrag(railRef) {
  const start = useRef(null);
  const dragged = useRef(false);
  const ref = useCallback(rail => {
    if (!rail) return;
    if (railRef) railRef.current = rail;
    rail.addEventListener('wheel', scrollHorizontally, { passive:false });
    return () => {
      rail.removeEventListener('wheel', scrollHorizontally);
      if (railRef) railRef.current = null;
    };
  }, [railRef]);

  function finish(event) {
    if (start.current?.id !== event.pointerId) return;
    start.current = null;
    delete event.currentTarget.dataset.dragging;
  }

  return {
    ref,
    'data-rail': true,
    onDragStart(event) {
      if (!event.target.closest('dialog')) event.preventDefault();
    },
    onPointerDown(event) {
      dragged.current = false;
      const rail = event.currentTarget;
      if (event.pointerType !== 'mouse' || event.button !== 0 ||
          event.target.closest('dialog') || rail.scrollWidth <= rail.clientWidth) return;
      event.preventDefault();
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
