import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import StarRating from './StarRating';

it('nomeia as cinco opções e indica apenas a nota selecionada', () => {
  const change = vi.fn();
  const {rerender} = render(<StarRating value={2} onChange={change} />);
  for (const n of [1,2,3,4,5]) {
    expect(screen.getByRole('button', {name:`Dar ${n} de 5 estrelas`}))
      .toHaveAttribute('aria-pressed', String(n === 2));
  }
  fireEvent.click(screen.getByRole('button', {name:'Dar 4 de 5 estrelas'}));
  expect(change).toHaveBeenCalledWith(4);
  rerender(<StarRating value={4} onChange={change} />);
  expect(screen.getByRole('button', {pressed:true})).toHaveAccessibleName('Dar 4 de 5 estrelas');
});
