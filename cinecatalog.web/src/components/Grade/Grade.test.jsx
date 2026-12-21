import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { gradeOf } from '../../utils/grades';
import { GradePicker } from './Grade';

it('nomeia as seis opções e destaca somente a nota selecionada', () => {
  const change = vi.fn();
  const { rerender } = render(<GradePicker value={0} onChange={change} />);
  expect(screen.queryByRole('button', { pressed:true })).toBeNull();
  ['S','A','B','C','D','F'].forEach((letter,index)=>{
    const name = 'Dar nota ' + letter;
    fireEvent.click(screen.getByRole('button', { name }));
    expect(change).toHaveBeenLastCalledWith(6-index);
    rerender(<GradePicker value={6-index} onChange={change} />);
    expect(screen.getByRole('button', { pressed:true })).toHaveAccessibleName(name);
  });
});

it('não confunde ausência de nota com F e arredonda a média para a letra mais próxima', () => {
  for (const value of [null,undefined,0,NaN,7]) expect(gradeOf(value)).toBeNull();
  expect(gradeOf(1).letter).toBe('F');
  expect(gradeOf(5.49).letter).toBe('A');
  expect(gradeOf(5.5).letter).toBe('S');
});
