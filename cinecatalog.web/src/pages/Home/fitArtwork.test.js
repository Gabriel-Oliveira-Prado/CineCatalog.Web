import { expect, it } from 'vitest';
import { fitArtwork } from './featuredFocus';

it.each([[3440,1051,1280,720],[1440,657,1920,1080],[390,591,1920,1080],[390,591,500,750],[900,400,500,750]])(
  'preserva pelo menos 88%% da imagem em %ix%i com arte %ix%i', (w,h,iw,ih)=>{
    const fit = fitArtwork(w,h,iw,ih);
    const ratio = (w*fit.width / (h*fit.height)) / (iw/ih);
    expect(Math.min(ratio,1/ratio)).toBeGreaterThanOrEqual(.88-1e-8);
    expect(Math.max(fit.width,fit.height)).toBe(1);
  }
);
