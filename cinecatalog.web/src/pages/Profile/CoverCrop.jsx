import { useId, useLayoutEffect, useRef, useState } from 'react';
import { Button } from '../../components/ui';
import styles from './SocialProfile.module.css';
import { clamp, cropBounds } from '../../utils/coverCrop';

const initial = { x: .5, y: .5, zoom: 1 };

export default function CoverCrop({ image, canvas, coverRef }) {
  const [view, setView] = useState(initial);
  const drag = useRef(null);
  const source = useRef(null);
  const previewRef = useRef(null);
  const help = useId();
  const { naturalWidth: width, naturalHeight: height } = image;
  const { left, top, w, h } = cropBounds(width, height, view);

  // A referência mostra a foto inteira. O recorte salvo usa o original em resolução plena.
  useLayoutEffect(() => {
    const node = source.current;
    const scale = Math.min(1, 1600 / width, 1200 / height);
    node.width = Math.max(1, Math.round(width * scale));
    node.height = Math.max(1, Math.round(height * scale));
    node.getContext('2d').drawImage(image, 0, 0, node.width, node.height);
  }, [image, width, height]);

  // A prévia usa a proporção visível do banner nesta tela, inclusive ao girar o celular.
  useLayoutEffect(() => {
    const banner = coverRef.current;
    const preview = previewRef.current;
    const resize = () => {
      if (banner.clientHeight) preview.style.aspectRatio = banner.clientWidth / banner.clientHeight;
    };
    resize();
    if (!window.ResizeObserver) return;
    const observer = new ResizeObserver(resize);
    observer.observe(banner);
    return () => observer.disconnect();
  }, [coverRef]);

  useLayoutEffect(() => {
    const ctx = canvas.current.getContext('2d', { willReadFrequently: true });
    ctx.fillStyle = '#141923';
    ctx.fillRect(0, 0, 768, 192);
    ctx.drawImage(image, left, top, w, h, 0, 0, 768, 192);
  }, [image, left, top, w, h, canvas]);

  function move(x, y) {
    setView({ zoom: view.zoom, x:(clamp(x, 0, width-w) + w/2)/width, y:(clamp(y, 0, height-h) + h/2)/height });
  }
  function point(e) {
    const rect = e.currentTarget.getBoundingClientRect();
    return [(e.clientX - rect.left) * width / rect.width, (e.clientY - rect.top) * height / rect.height];
  }
  function start(e) {
    if (!e.isPrimary || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const [x,y] = point(e);
    const inside = x >= left && x <= left+w && y >= top && y <= top+h;
    drag.current = inside ? [x-left, y-top] : [w/2, h/2];
    if (!inside) move(x-w/2, y-h/2);
  }
  function slide(e) {
    if (!drag.current || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const [x,y] = point(e);
    move(x-drag.current[0], y-drag.current[1]);
  }
  function onKey(e) {
    const delta = { ArrowLeft:[-1,0], ArrowRight:[1,0], ArrowUp:[0,-1], ArrowDown:[0,1] }[e.key];
    if (!delta) return;
    e.preventDefault();
    move(left + delta[0]*w/20, top + delta[1]*h/20);
  }
  return <div className={styles.crop}>
    <div className={styles.workspace}>
      <div className={styles.source} style={{aspectRatio:width / height, width:'min(100%, ' + (40 * width / height) + 'dvh)'}}
        tabIndex={0} role="group" aria-label="Área de recorte da capa" aria-describedby={help}
        onKeyDown={onKey} onPointerDown={start} onPointerMove={slide}
        onLostPointerCapture={() => { drag.current = null; }}>
        <canvas ref={source} aria-label="Imagem completa"/>
        <div className={styles.frame} aria-hidden="true" style={{
          left:left/width*100+'%', top:top/height*100+'%', width:w/width*100+'%', height:h/height*100+'%'
        }}/>
      </div>
    </div>
    <div className={styles.adjust}>
      <p id={help}>Arraste a moldura, toque na foto ou use as setas para escolher o recorte.</p>
      <label>Zoom
        <input type="range" min="1" max="4" step=".05" value={view.zoom} aria-label="Zoom da capa"
          onChange={e => setView({ x:(left+w/2)/width, y:(top+h/2)/height, zoom:Number(e.target.value) })}/>
        <output>{Math.round(view.zoom * 100)}%</output>
      </label>
      <Button size="sm" onClick={() => setView(initial)}>Centralizar e remover zoom</Button>
      <h3>Prévia no perfil</h3>
      <div ref={previewRef} className={styles.previewWindow}>
        <canvas ref={canvas} width="768" height="192" aria-label="Prévia da capa no perfil"/>
      </div>
    </div>
  </div>;
}
