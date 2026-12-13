import { fireEvent, render, screen } from '@testing-library/react';
import { it, expect } from 'vitest';
import ReviewText from './ReviewText';

it('oculta o spoiler até o leitor pedir para ver e permite escondê-lo de novo', () => {
  render(<ReviewText review={{ comment: 'Final secreto', hasSpoiler: true }}/>);
  expect(screen.queryByText('Final secreto')).not.toBeInTheDocument();
  const toggle = screen.getByRole('button', { name: /Contém spoiler/ });
  expect(toggle).toHaveAttribute('aria-expanded', 'false');
  fireEvent.click(toggle);
  expect(screen.getByText('Final secreto')).toBeVisible();
  fireEvent.click(screen.getByRole('button', { name: 'Ocultar spoiler' }));
  expect(screen.queryByText('Final secreto')).not.toBeInTheDocument();
});

it('continua exibindo avaliações anteriores sem a marcação de spoiler', () => {
  render(<ReviewText review={{ comment: 'Muito bom' }}/>);
  expect(screen.getByText('Muito bom')).toBeVisible();
  expect(screen.queryByRole('button')).toBeNull();
});
