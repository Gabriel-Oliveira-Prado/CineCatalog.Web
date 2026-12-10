import { render, screen, fireEvent } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { expect, it, vi } from 'vitest';
import api from '../../services/api';
import ReviewActivity from './ReviewActivity';

vi.mock('../../context/AuthContext', () => ({ useAuth: () => ({user:{id:'usuario-1'}}) }));

it('abre o histórico diretamente, pagina os resultados e permite voltar ao perfil', async () => {
  const get = vi.spyOn(api, 'get').mockResolvedValueOnce({data:{hasNextPage:true, items:[
    {movieId:'filme-1', movieTitle:'Horizonte', rating:4, comment:'Gostei', activityAt:'2026-01-02T12:00:00Z'}
  ]}}).mockResolvedValueOnce({data:{hasNextPage:false, items:[]}});
  const client = new QueryClient({defaultOptions:{queries:{retry:false}}});
  try {
    render(<MemoryRouter><QueryClientProvider client={client}><ReviewActivity /></QueryClientProvider></MemoryRouter>);
    expect(screen.getByRole('heading',{level:1,name:'Minha atividade'})).toBeVisible();
    expect(screen.getByRole('link',{name:'Voltar ao perfil'})).toHaveAttribute('href','/perfil');
    expect(await screen.findByRole('link',{name:'Horizonte'})).toHaveAttribute('href','/filme/filme-1/horizonte');
    expect(get).toHaveBeenCalledWith('/api/Movies/me/reviews', expect.objectContaining({params:{page:1}}));
    expect(screen.getByText('Gostei')).toBeVisible();
    fireEvent.click(screen.getByRole('button',{name:'Próxima'}));
    expect(await screen.findByText('Não há mais avaliações nesta página.')).toBeVisible();
    expect(screen.getByRole('button',{name:'Próxima'})).toBeDisabled();
  } finally { get.mockRestore(); client.clear(); }
});
