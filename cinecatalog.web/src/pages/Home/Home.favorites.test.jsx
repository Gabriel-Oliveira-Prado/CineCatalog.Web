import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, expect, it, vi } from 'vitest';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import Home from './Home';

vi.mock('../../context/AuthContext', () => ({useAuth: vi.fn()}));
afterEach(() => vi.restoreAllMocks());

it.each([
  ['visitante', null, [], false],
  ['conta sem favoritos', {id:'1'}, [], false],
  ['conta com favorito', {id:'2'}, [{id:'filme', title:'Horizonte'}], true],
])('condiciona a seção ao usuário e à lista: %s', async (_, user, favorites, visible) => {
  useAuth.mockReturnValue({user, isAuthenticated:!!user, loading:false});
  const get = vi.spyOn(api, 'get').mockImplementation(async path => ({
    data: path === '/api/Favorites' ? favorites : path.endsWith('/trending') ? [] : {items:[]},
  }));
  const client = new QueryClient({defaultOptions:{queries:{retry:false}}});
  render(<MemoryRouter><QueryClientProvider client={client}><Home /></QueryClientProvider></MemoryRouter>);
  await screen.findByText('Nenhum filme cadastrado ainda.');
  if (user) await waitFor(() => expect(client.getQueryData(['favorites', user.id])).toEqual(favorites));
  expect(get.mock.calls.some(([path]) => path === '/api/Favorites')).toBe(Boolean(user));
  if (visible) {
    expect(await screen.findByRole('region', {name:'Seus favoritos'})).toBeVisible();
    expect(screen.getAllByRole('heading', {level:2}).map(h => h.textContent)).toEqual(['Recém-chegados','Em alta','Seus favoritos']);
  } else expect(screen.queryByRole('region', {name:'Seus favoritos'})).toBeNull();
});
