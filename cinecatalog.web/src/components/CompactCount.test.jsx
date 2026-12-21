import { describe, expect, it } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import CompactCount from './CompactCount';
import { formatCount } from '../utils/count';

describe('contagem de avaliações', () => {
  it.each([[0,'0'],[999,'999'],[1000,'1 mil'],[100000,'100 mil'],[999999,'999,9 mil'],
    [1000000,'1M'],[1250456,'1,2M'],[2000000000,'2 bi']])('resume %i sem antecipar marcos', (value, short) => {
    expect(formatCount(value).short).toBe(short);
  });

  it('só cria um controle se houver informação a revelar', () => {
    render(<CompactCount value={1} singular="avaliação" plural="avaliações"/>);
    expect(screen.getByText('1 avaliação')).toBeVisible();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('preserva a contagem exata no teclado e dispensa a dica com Escape', () => {
    render(<CompactCount value={1250456} singular="avaliação" plural="avaliações"/>);
    const trigger = screen.getByRole('button',{ name:'1.250.456 avaliações' });
    expect(trigger).toHaveTextContent('1,2M avaliações');
    fireEvent.click(trigger);
    expect(screen.getByRole('tooltip')).toHaveTextContent('1.250.456');
    fireEvent.keyDown(trigger,{key:'Escape'});
    expect(screen.queryByRole('tooltip')).toBeNull();
  });
});
