import { expect, it } from 'vitest';
import { cropPosition } from './featuredFocus';

it('posiciona o recorte a partir do espaço que sobra, não do tamanho inteiro', () => {
  expect(cropPosition({x:0,y:30,width:320,height:120},320,180)).toBe('50% 50%');
  expect(cropPosition({x:30,y:0,width:60,height:150},100,150)).toBe('75% 50%');
  expect(cropPosition({x:0,y:90,width:320,height:120},320,180)).toBe('50% 100%');
});
