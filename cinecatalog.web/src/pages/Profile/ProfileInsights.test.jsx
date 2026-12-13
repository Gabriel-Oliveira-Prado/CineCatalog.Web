import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { expect, it } from 'vitest';
import { cropBounds } from '../../utils/coverCrop';
import { RecentComments, Stats } from './ProfileInsights';

it('mantém o recorte 4:1 dentro dos limites da foto em qualquer zoom', () => {
  for (const [width, height] of [[300, 900], [2000, 150], [768, 192]]) {
    for (const zoom of [1, 1.8, 4]) {
      const bounds = cropBounds(width, height, { x:-2, y:3, zoom });
      expect(bounds.left).toBe(0);
      expect(bounds.top + bounds.h).toBeCloseTo(height);
      expect(bounds.w).toBeCloseTo(bounds.h * 4);
      expect(bounds.w).toBeLessThanOrEqual(width);
    }
  }
});

it('explica o tempo estimado e mostra a edição do comentário com link para o filme', () => {
  render(<MemoryRouter>
    <Stats stats={{ rated:2, minutes:135, average:4.5, knownDurations:1, genres:['Drama'] }}/>
    <RecentComments comments={[{ movieId:'xyz', title:'Noite', comment:'Gostei.', rating:5, edited:true, date:'2026-05-10T12:00:00Z' }]}/>
  </MemoryRouter>);
  expect(screen.getByText('2h 15min')).toBeVisible();
  expect(screen.getByText('Drama')).toBeVisible();
  expect(screen.getByText(/Editado em/)).toBeVisible();
  expect(screen.getByRole('link', { name:'Noite' })).toHaveAttribute('href','/filme/xyz/noite');
});
