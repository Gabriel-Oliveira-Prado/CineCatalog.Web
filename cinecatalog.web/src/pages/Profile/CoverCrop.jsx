import { useLayoutEffect, useRef, useState } from 'react';
import styles from './SocialProfile.module.css';
import { clamp, cropBounds } from '../../utils/coverCrop';

const initial = { x: .5, y: .5, zoom: 1 };

export default function CoverCrop({ image, canvas }) {
  const [view, setView] = useState(initial);
  const drag = useRef(null);
  const { naturalWidth: width, naturalHeight: height } = image;
  const { left, top, w, h } = cropBounds(width, height, view);

  useLayoutEffect(() => {
    const ctx = canvas.current.getContext('2d', { willReadFrequently: true });
    ctx.fillStyle = '#141923';
    ctx.fillRect(0, 0, 768, 192);
    ctx.drawImage(image, left, top, w, h, 0, 0, 768, 192);
  }, [image, left, top, w, h, canvas]);

  function move(x, y) {
    setView({ zoom: view.zoom, x:(clamp(x, 0, width-w) + w/2)/width, y:(clamp(y, 0, height-h) + h/2)/height });
  }
  function onKey(e) {
    const delta = { ArrowLeft:[-1,0], ArrowRight:[1,0], ArrowUp:[0,-1], ArrowDown:[0,1] }[e.key];
    if (!delta) return;
    e.preventDefault();
    move(left + delta[0]*w/20, top + delta[1]*h/20);
  }
  return <div className={styles.crop}>
    <canvas ref={canvas} width="768" height="192" tabIndex={0} className={styles.coverPreview}
      aria-label="Recorte da capa. Arraste a imagem ou mova o recorte com as setas." onKeyDown={onKey}
      onPointerDown={e => {
        if (!e.isPrimary || e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = { left, top, x:e.clientX, y:e.clientY };
      }}
      onPointerMove={e => {
        const start = drag.current;
        if (!start || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
        move(start.left - (e.clientX-start.x)*w/e.currentTarget.clientWidth,
          start.top - (e.clientY-start.y)*h/e.currentTarget.clientHeight);
      }}
      onLostPointerCapture={() => { drag.current = null; }} />
    <p>Arraste a imagem ou use as setas para ajustar o recorte.</p>
    <label>Zoom
      <input type="range" min="1" max="4" step=".05" value={view.zoom} aria-label="Zoom da capa"
        onChange={e => setView({ ...view, zoom:Number(e.target.value) })}/>
      <output>{Math.round(view.zoom * 100)}%</output>
    </label>
    <button type="button" onClick={() => setView(initial)}>Centralizar e remover zoom</button>
  </div>;
}
