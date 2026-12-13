import { fireEvent, render, screen } from '@testing-library/react';
import { it, expect, vi } from 'vitest';
import { useRailDrag } from './useRailDrag';

function Rail({ open }) {
  const drag = useRailDrag();
  return <ul {...drag}><li><button onClick={open}>Filme</button></li></ul>;
}

it('move a fileira com a roda, libera a página nos limites e distingue arraste de clique', () => {
  const open = vi.fn();
  render(<Rail open={open}/>);
  const rail = screen.getByRole('list');
  const card = screen.getByRole('button');
  Object.defineProperties(rail, { scrollWidth:{value:800}, clientWidth:{value:400} });
  rail.setPointerCapture = vi.fn();
  expect(fireEvent.wheel(card, {deltaY:-20})).toBe(true);
  expect(fireEvent.wheel(card, {deltaY:80})).toBe(false);
  expect(rail.scrollLeft).toBe(80);
  const pointer = { pointerType:'mouse', pointerId:1, button:0, buttons:1 };
  fireEvent.pointerDown(card, {...pointer, clientX:250});
  fireEvent.pointerMove(card, {...pointer, clientX:150});
  fireEvent.pointerUp(card, {...pointer, buttons:0});
  expect(rail.scrollLeft).toBe(180);
  fireEvent.click(card, {detail:1});
  expect(open).not.toHaveBeenCalled();
  fireEvent.click(card, {detail:1});
  expect(open).toHaveBeenCalledOnce();
  rail.scrollLeft = 400;
  expect(fireEvent.wheel(card, {deltaY:20})).toBe(true);
});
