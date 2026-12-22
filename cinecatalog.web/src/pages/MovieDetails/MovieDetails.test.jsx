import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { expect, it, vi } from 'vitest';
import MovieDetails from './MovieDetails';

vi.mock('../../context/AuthContext', () => ({
  useAuth: () => ({ user: null, isAuthenticated: false }),
}));

it.each([
  ['sem edição', null],
  ['editada no mesmo instante', '2026-12-06T12:00:00Z'],
  ['editada em outro dia, com horário UTC sem sufixo', '2026-12-07T15:45:00'],
])('mostra as datas de publicação e edição da avaliação %s', (_, updatedAt) => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } });
  client.setQueryData(['movie', 'filme-1'], {
    id: 'filme-1', title: 'Horizonte', averageRating: 4, reviewsCount: 1,
  });
  client.setQueryData(['film-reviews','filme-1','guest'], {
    pages: [{nextCursor:null, viewerReview:null, items:[{ id: 'avaliacao-1', userId: 'usuario-1', userName: 'Visitante', rating: 4,
      comment: "D'Artagnan <em>excelente</em>", createdAt: '2026-12-06T12:00:00Z', updatedAt }]}], pageParams:[null]
  });

  try {
    render(<MemoryRouter initialEntries={['/filme/filme-1']}>
      <QueryClientProvider client={client}>
        <Routes><Route path="/filme/:id" element={<MovieDetails />} /></Routes>
      </QueryClientProvider>
    </MemoryRouter>);

    const comment = screen.getByText("D'Artagnan <em>excelente</em>", { selector: 'p' });
    expect(comment.childElementCount).toBe(0);
    const date = screen.getByText('06/12/2026', { selector: 'time' });
    expect(date).toHaveAttribute('dateTime', '2026-12-06T12:00:00Z');
    const times = date.parentElement.querySelectorAll('time');
    expect(times).toHaveLength(updatedAt ? 2 : 1);
    if (updatedAt) {
      const iso = updatedAt.endsWith('Z') ? updatedAt : updatedAt + 'Z';
      expect(date.parentElement).toHaveTextContent('Editada em');
      expect(times[1]).toHaveAttribute('dateTime', iso);
      expect(times[1]).toHaveTextContent(new Intl.DateTimeFormat('pt-BR', {dateStyle:'short', timeStyle:'short'}).format(new Date(iso)));
    } else {
      expect(date.parentElement).not.toHaveTextContent('Editada em');
    }
    expect(screen.queryByText(/agora mesmo|há \d+/)).not.toBeInTheDocument();
  } finally {
    client.clear();
  }
});

it('usa a arte panorâmica no fundo e preserva o cartaz vertical na ficha',()=>{
  const client=new QueryClient({defaultOptions:{queries:{retry:false,staleTime:Infinity}}});
  client.setQueryData(['movie','filme-1'],{id:'filme-1',title:'Horizonte',backdropUrl:'/panorama.jpg',imageUrl:'/cartaz.jpg',reviews:[],reviewsCount:0});
  try {
    const {container}=render(<MemoryRouter initialEntries={['/filme/filme-1']}><QueryClientProvider client={client}>
      <Routes><Route path="/filme/:id" element={<MovieDetails/>}/></Routes></QueryClientProvider></MemoryRouter>);
    expect(container.querySelector('img[src="/panorama.jpg"]')).toHaveAttribute('alt','');
    expect(screen.getByRole('img',{name:'Horizonte'})).toHaveAttribute('src','/cartaz.jpg');
  } finally {client.clear();}
});
