import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { expect, it, vi } from 'vitest';
import SocialProfile from './SocialProfile';
import api from '../../services/api';

vi.mock('../../context/AuthContext', () => ({ useAuth: () => ({ user: { id: 'ana' } }) }));

it('abre o perfil pelo menu usando a sessão, sem redirecionar para um ID salvo na aba', async () => {
  const client = new QueryClient();
  const get = vi.spyOn(api, 'get').mockResolvedValue({
    data: { person: { id: 'ana', name: 'Ana' }, reviews: { items: [], totalCount: 0 } },
  });
  try {
    render(<MemoryRouter initialEntries={['/perfil']}>
      <QueryClientProvider client={client}>
        <Routes><Route path="/perfil" element={<SocialProfile />} /></Routes>
      </QueryClientProvider>
    </MemoryRouter>);
    await screen.findByRole('heading', { name: 'Ana' });
    expect(get).toHaveBeenCalledWith('/api/profiles/me', expect.any(Object));
  } finally {
    get.mockRestore();
    client.clear();
  }
});

it('mantém o filtro ao alternar a fileira e não mostra capa padrão no perfil', async () => {
  const client = new QueryClient();
  const get = vi.spyOn(api, 'get').mockImplementation(async (_, { params }) => {
    const items = [4, 5].filter(n => !params.grade || String(n) === params.grade)
      .map(n => ({ movieId: String(n), movieTitle: 'Filme ' + n, rating: n }));
    return { data: { person: { id: 'ana', name: 'Ana' }, reviews: { items, totalCount: items.length } } };
  });
  try {
    const { container } = render(<MemoryRouter initialEntries={['/perfil/ana']}>
      <QueryClientProvider client={client}>
        <Routes>
          <Route path="/perfil/:id" element={<SocialProfile />} />
          <Route path="/perfil" element={<SocialProfile />} />
        </Routes>
      </QueryClientProvider>
    </MemoryRouter>);
    await screen.findByRole('button', { name: 'Adicionar capa' });
    expect(get).toHaveBeenCalledWith('/api/profiles/me', expect.any(Object));
    expect(container.querySelector('img[src*="cinema-cc"]')).toBeNull();
    const toggle = screen.getByRole('button', { name: 'Ver em grade' });
    expect(toggle).toHaveAttribute('aria-pressed', 'false');
    fireEvent.change(screen.getByRole('combobox'), { target: { value: '4' } });
    await waitFor(() => expect(screen.getAllByRole('button', { name: /Informações de Filme/ })).toHaveLength(1));
    fireEvent.click(screen.getByRole('button', { name:'Informações de Filme 4' }));
    fireEvent.click(toggle);
    expect(screen.getByRole('button', { name: 'Ver em fileiras' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Ler avaliação: Filme 4' })).toBeVisible();
    fireEvent.click(toggle);
    expect(screen.getByRole('combobox')).toHaveValue('4');
  } finally {
    get.mockRestore();
    client.clear();
  }
});
