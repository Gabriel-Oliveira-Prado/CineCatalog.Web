import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { it, expect, vi } from 'vitest';
import ErrorPage from './NotFound';
import PageBoundary from '../../components/Layout/PageBoundary';

it.each([0, 429, 500, 502, 503, 504])('permite repetir a consulta em uma falha %s', status => {
  const retry = vi.fn();
  render(<MemoryRouter><ErrorPage status={status} retry={retry}/></MemoryRouter>);
  fireEvent.click(screen.getByRole('button',{ name:'Tentar novamente' }));
  expect(retry).toHaveBeenCalledOnce();
});

it.each([[403,'Acesso restrito'], [404,'Cena não encontrada'], [401,'Sua sessão terminou']])(
  'mostra uma saída para o erro %s', (status, heading) => {
    render(<MemoryRouter><ErrorPage status={status}/></MemoryRouter>);
    expect(screen.getByRole('heading',{name:heading})).toBeVisible();
    expect(screen.getByText('Voltar ao início')).toHaveAttribute('href','/');
  });

it('isola falhas de renderização sem exibir a mensagem interna', () => {
  const spy = vi.spyOn(console, 'error').mockImplementation(()=>{});
  function Crash(){ throw new Error('mensagem interna'); }
  try {
    render(<MemoryRouter><PageBoundary><Crash/></PageBoundary></MemoryRouter>);
    expect(screen.getByRole('heading',{name:'A projeção parou'})).toBeVisible();
    expect(screen.queryByText('mensagem interna')).toBeNull();
  } finally { spy.mockRestore(); }
});
