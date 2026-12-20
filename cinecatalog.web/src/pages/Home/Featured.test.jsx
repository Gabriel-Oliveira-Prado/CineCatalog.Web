import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import Featured from './Featured';

const films = [{id: 'a', title: 'Horizonte', backdropUrl: '/a.jpg'}, {id: 'b', title: 'Noite', imageUrl: '/b.jpg'}];
function renderFeatured() {
  return render(<MemoryRouter><Featured movies={films} /></MemoryRouter>);
}
describe('Destaque', () => {
  it('não prende a ficha aberta quando a seta mantém o foco no desktop', () => {
    vi.stubGlobal('matchMedia', () => ({matches:true, addEventListener() {}, removeEventListener() {}}));
    try {
      renderFeatured();
      fireEvent.focus(screen.getByRole('link', {name:'Ver Horizonte'}));
      expect(screen.getByRole('heading', {name:'Horizonte'})).toBeVisible();
      const next = screen.getByRole('button', {name:'Próximo filme'});
      fireEvent.focus(next);
      fireEvent.click(next);
      expect(screen.queryByRole('heading', {name:'Noite'})).toBeNull();
      fireEvent.focus(screen.getByRole('link', {name:'Ver Noite'}));
      expect(screen.getByRole('heading', {name:'Noite'})).toBeVisible();
    } finally { vi.unstubAllGlobals(); }
  });
  it('abre por ativação, oferece um link e fecha com Escape sem mudar a rota', () => {
    renderFeatured();
    const toggle = screen.getByRole('button', {name: 'Mostrar informações de Horizonte'});
    expect(screen.queryByRole('link')).toBeNull();
    fireEvent.click(toggle);
    const link = screen.getByRole('link', {name: 'Assistir filme'});
    expect(screen.getByRole('link', {name:'Adicionar à lista'})).toHaveAttribute('href','/login');
    expect(link).toHaveAttribute('href', '/filme/a/horizonte');
    fireEvent.keyDown(link, {key:'Escape'});
    expect(toggle).toHaveFocus();
    expect(toggle).toHaveAttribute('aria-expanded','false');
  });
  it('muda de imagem e permite pausar o avanço automático', () => {
    renderFeatured();
    fireEvent.click(screen.getByRole('button', {name:'Pausar carrossel'}));
    fireEvent.click(screen.getByRole('button', {name:'Próximo filme'}));
    expect(screen.getByRole('button', {name:'Mostrar informações de Noite'})).toBeInTheDocument();
    expect(screen.getByRole('button', {name:'Retomar carrossel'})).toBeInTheDocument();
  });
});
