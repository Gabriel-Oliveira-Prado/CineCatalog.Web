import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import MovieCard from './MovieCard';
import { MemoryRouter } from 'react-router-dom';

const mockMovie = {
  id: 'movie-1',
  title: 'Inception',
  imageUrl: 'https://example.com/inception.jpg',
  averageRating: 4.8,
  releaseYear: 2010,
  durationMinutes: 148,
  director: 'Christopher Nolan',
  genres: [{ id: 1, name: 'Sci-Fi' }]
};

describe('MovieCard Component', () => {
  it.each([[4.8, 'Nota média: 4,8 de 5', '4,8'], [0, 'Sem avaliações', 'N/A']])(
    'shows the rating badge without opening the poster (%s)', (averageRating, label, text) => {
      render(<MemoryRouter><MovieCard movie={{...mockMovie, averageRating}} /></MemoryRouter>);
      const badge = screen.getByRole('img', {name: label});
      expect(badge).toBeVisible();
      expect(badge).toHaveTextContent(text);
      expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'false');
    }
  );
  it('makes the desktop poster a direct link to the film', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener() {}, removeEventListener() {} }));
    try {
      render(<MemoryRouter><MovieCard movie={mockMovie} /></MemoryRouter>);
      const link = screen.getByRole('link', {name: 'Ver Inception'});
      expect(link).toHaveAttribute('href', '/filme/movie-1/inception');
      expect(link).toContainElement(screen.getByAltText('Pôster do filme Inception'));
    } finally {
      vi.unstubAllGlobals();
    }
  });
  it('reveals the title, year and film link, then closes with Escape', () => {
    render(
      <MemoryRouter>
        <MovieCard movie={mockMovie} />
      </MemoryRouter>
    );

    const toggle = screen.getByRole('button', { name: 'Informações de Inception' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(toggle);
    expect(screen.getByRole('link', {name:'Ver filme'})).toHaveAttribute('href', '/filme/movie-1/inception');
    expect(screen.getByText('Inception')).toBeInTheDocument();
    expect(screen.getByText('2010')).toBeInTheDocument();
    expect(screen.getByText('Sci-Fi')).toBeVisible();
    fireEvent.keyDown(toggle, {key: 'Escape'});
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('should render poster image when imageUrl is present and loads successfully', () => {
    render(
      <MemoryRouter>
        <MovieCard movie={mockMovie} />
      </MemoryRouter>
    );

    const img = screen.getByAltText('Pôster do filme Inception');
    expect(img).toBeInTheDocument();
    expect(img).toHaveAttribute('src', mockMovie.imageUrl);
  });

  it('should fallback to placeholder on image loading error', () => {
    render(
      <MemoryRouter>
        <MovieCard movie={mockMovie} />
      </MemoryRouter>
    );

    const img = screen.getByAltText('Pôster do filme Inception');
    expect(img).toBeInTheDocument();

    // Simulate image error
    fireEvent.error(img);

    // Image should be gone and placeholder text/icon should be displayed
    expect(screen.queryByAltText('Pôster do filme Inception')).toBeNull();
    
    // The placeholder shows the title as text
    const placeholders = screen.getAllByText('Inception');
    expect(placeholders.length).toBeGreaterThanOrEqual(1);
  });
});
