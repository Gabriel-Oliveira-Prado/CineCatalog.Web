import { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { expect, it } from 'vitest';
import MovieShelf from './MovieShelf';

it('alterna entre fileira e grade sem perder os filmes', () => {
  const movies = [{id:'1', title:'Primeiro'}, {id:'2', title:'Segundo'}];
  function Shelf() {
    const [grid, setGrid] = useState(false);
    return <MovieShelf title="Em alta" movies={movies} grid={grid} toggleGrid={() => setGrid(!grid)} />;
  }
  render(<MemoryRouter><Shelf /></MemoryRouter>);
  fireEvent.click(screen.getByRole('button', {name:'Ver em grade'}));
  expect(screen.queryByRole('button', {name:/Próximos cartazes/})).toBeNull();
  expect(screen.getAllByRole('article')).toHaveLength(2);
  fireEvent.click(screen.getByRole('button', {name:'Ver em fileiras'}));
  expect(screen.getByRole('button', {name:/Próximos cartazes/})).toBeVisible();
});
