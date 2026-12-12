import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, expect, it, vi } from 'vitest';
import api from '../../services/api';
import Catalog from './Catalog';

vi.mock('../../context/AuthContext', () => ({ useAuth: () => ({ user: null, loading: false }) }));
afterEach(() => vi.restoreAllMocks());

it('usa relevância na busca, permite ordenar por ano e restaura o catálogo ao limpar', async () => {
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
  const get = vi.spyOn(api, 'get').mockImplementation(async path => ({
    data: path === '/api/Genres' ? [] : {
      items: [{ id: 'filme', title: 'Homem-Aranha 3', releaseYear: 2007, imageUrl: '/poster.jpg' }],
      totalCount: 1,
    },
  }));
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(<MemoryRouter initialEntries={['/catalogo?q=homem+aranha']}>
    <QueryClientProvider client={client}><Catalog /></QueryClientProvider>
  </MemoryRouter>);
  const lastSearch = () => get.mock.calls.filter(([url]) => url === '/api/Movies').at(-1)[1].params;
  expect(await screen.findByText('1 resultado para “homem aranha”')).toBeVisible();
  expect(lastSearch()).toMatchObject({ Search: 'homem aranha', SortBy: 'relevance' });
  expect(screen.getAllByText('2007').some(node => !node.closest('[hidden]'))).toBe(true);
  fireEvent.click(screen.getByRole('button', { name: 'Filtros' }));
  const sort = screen.getByLabelText('Ordenar por');
  expect(sort).toHaveValue('relevance');
  expect(screen.queryByLabelText('Ordem')).toBeNull();
  fireEvent.change(sort, { target: { value: 'releaseyear' } });
  await waitFor(() => expect(lastSearch().SortBy).toBe('releaseyear'));
  expect(screen.getByLabelText('Ordem')).toBeVisible();
  fireEvent.change(sort, { target: { value: 'relevance' } });
  fireEvent.change(screen.getByLabelText('Buscar no catálogo'), { target: { value: '' } });
  await waitFor(() => expect(lastSearch().SortBy).toBe('createdat'));
  expect(lastSearch().Search).toBeUndefined();
});
