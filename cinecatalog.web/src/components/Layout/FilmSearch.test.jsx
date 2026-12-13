import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { afterEach, expect, it, vi } from 'vitest';
import FilmSearch from './FilmSearch';
import api from '../../services/api';

afterEach(() => vi.restoreAllMocks());

function Location() {
  const {pathname, search} = useLocation();
  return <output>{pathname + search}</output>;
}

it('permite escolher pelo teclado ou pesquisar o texto sem abrir o primeiro filme', async () => {
  const get = vi.spyOn(api, 'get').mockResolvedValue({
    data: [{id:'external-2', title:'Filme 2', releaseYear:2001, imageUrl:'/poster.jpg'}],
  });
  render(<MemoryRouter><FilmSearch initial=""/><Location/></MemoryRouter>);
  const input = screen.getByRole('combobox', {name:'Pesquisar filmes'});
  fireEvent.change(input, {target:{value:'filme'}});
  const option = await screen.findByRole('option');
  expect(option).toHaveTextContent('Filme 2');
  expect(option).toHaveTextContent('2001');
  expect(get).toHaveBeenCalledWith('/api/Movies/suggestions',expect.objectContaining({ params:{q:'filme'} }));
  fireEvent.keyDown(input,{key:'ArrowDown'});
  expect(option).toHaveAttribute('aria-selected','true');
  fireEvent.submit(screen.getByRole('search'));
  expect(screen.getByText('/filme/externo/2/filme-2')).toBeVisible();
  fireEvent.change(input,{target:{value:'outra busca'}});
  fireEvent.submit(screen.getByRole('search'));
  expect(screen.getByText('/catalogo?q=outra+busca')).toBeVisible();
});
