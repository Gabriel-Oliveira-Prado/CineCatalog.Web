import { render, screen, fireEvent } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { expect, it, vi } from 'vitest';
import api from '../../services/api';
import ReviewActivity from './ReviewActivity';

vi.mock('../../context/AuthContext', () => ({ useAuth: () => ({user:{id:'usuario-1'}}) }));

it('abre o histórico diretamente, pagina os resultados e permite voltar ao perfil', async () => {
  const get = vi.spyOn(api, 'get').mockResolvedValueOnce({data:{nextCursor:"films.proximo", items:[
    {id:'evento-1',movieId:'filme-1', movieTitle:'Horizonte', kind:'opened', activityAt:'2026-01-02T12:00:00Z'}
  ]}}).mockResolvedValueOnce({data:{nextCursor:null, items:[]}});
  const client = new QueryClient({defaultOptions:{queries:{retry:false}}});
  try {
    render(<MemoryRouter><QueryClientProvider client={client}><ReviewActivity /></QueryClientProvider></MemoryRouter>);
    expect(screen.getByRole('heading',{level:1,name:'Minha atividade'})).toBeVisible();
    expect(screen.getByRole('link',{name:'Voltar ao perfil'})).toHaveAttribute('href','/perfil');
    expect(get).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button',{name:'Filmes abertos'}));
    expect(await screen.findByRole('link',{name:'Horizonte'})).toHaveAttribute('href','/filme/filme-1/horizonte');
    expect(get).toHaveBeenCalledWith('/api/me/activity/history', expect.objectContaining({params:{group:'films'}}));
    expect(screen.getByText(/Abriu o filme/)).toBeVisible();
    fireEvent.click(screen.getByRole('button',{name:'Próxima'}));
    expect(await screen.findByText('Não há mais atividades nesta página.')).toBeVisible();
    expect(screen.getByRole('button',{name:'Próxima'})).toBeDisabled();
    expect(get).toHaveBeenLastCalledWith('/api/me/activity/history', expect.objectContaining({
      params:{group:'films', cursor:'films.proximo'}
    }));
  } finally { get.mockRestore(); client.clear(); }
});

it('também permite reler a nota e o comentário na atividade privada', async () => {
  const get = vi.spyOn(api,'get').mockResolvedValueOnce({data:{items:[]}}).mockResolvedValueOnce({data:{items:[
    {movieId:'f',movieTitle:'Horizonte',rating:4,comment:'Boa fotografia',activityAt:'2026-01-02T12:00:00Z'}
  ]}});
  const client = new QueryClient({defaultOptions:{queries:{retry:false}}});
  try {
    render(<MemoryRouter><QueryClientProvider client={client}><ReviewActivity /></QueryClientProvider></MemoryRouter>);
    fireEvent.click(screen.getByRole('button',{name:'Filmes abertos'}));
    await screen.findByText('Nenhuma atividade registrada ainda.');
    fireEvent.click(screen.getByRole('button',{name:'Comentários e notas'}));
    expect(await screen.findByText('Boa fotografia')).toBeVisible();
    expect(get).toHaveBeenCalledWith('/api/me/activity/history',expect.objectContaining({params:{group:'comments'}}));
  } finally {get.mockRestore(); client.clear();}
});
