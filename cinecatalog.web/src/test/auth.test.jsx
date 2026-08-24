import React from 'react';
import { act, render, screen, waitFor } from '@testing-library/react';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { HttpResponse, http } from 'msw';
import { setupServer } from 'msw/node';
import { AuthProvider, useAuth } from '../context/AuthContext';

let sessionState = 'guest';

const handlers = [
  http.get('*/api/Auth/me', () => {
    if (sessionState === 'authenticated') {
      return HttpResponse.json({ id: '123', name: 'Gabriel Oliveira', email: 'gabriel@example.com' });
    }
    return new HttpResponse(null, { status: 401 });
  }),
  http.post('*/api/Auth/refresh', () => {
    if (sessionState === 'refreshable') {
      sessionState = 'authenticated';
      return HttpResponse.json({ accessTokenExpiresAt: '2026-08-24T02:00:00Z' });
    }
    return new HttpResponse(null, { status: 401 });
  }),
  http.post('*/api/Auth/login', () => {
    sessionState = 'authenticated';
    return HttpResponse.json({ accessTokenExpiresAt: '2026-08-24T02:00:00Z' });
  }),
  http.post('*/api/Auth/logout', () => {
    sessionState = 'guest';
    return new HttpResponse(null, { status: 204 });
  }),
];

const server = setupServer(...handlers);

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => {
  server.resetHandlers();
  sessionState = 'guest';
  localStorage.clear();
});
afterAll(() => server.close());

const TestComponent = () => {
  const { user, isAuthenticated, loading, login, logout } = useAuth();
  return (
    <div>
      <span data-testid="loading">{loading ? 'true' : 'false'}</span>
      <span data-testid="authenticated">{isAuthenticated ? 'true' : 'false'}</span>
      <span data-testid="username">{user?.name || 'no-user'}</span>
      <button data-testid="login-btn" onClick={() => login('gabriel@example.com', 'Password123!')}>Login</button>
      <button data-testid="logout-btn" onClick={logout}>Logout</button>
    </div>
  );
};

const renderAuth = () => render(<AuthProvider><TestComponent /></AuthProvider>);

describe('AuthContext session lifecycle', () => {
  it('restores an existing cookie session on mount', async () => {
    sessionState = 'authenticated';
    renderAuth();

    await waitFor(() => expect(screen.getByTestId('loading')).toHaveTextContent('false'));
    expect(screen.getByTestId('authenticated')).toHaveTextContent('true');
    expect(screen.getByTestId('username')).toHaveTextContent('Gabriel Oliveira');
  });

  it('uses the refresh cookie when the access cookie has expired', async () => {
    sessionState = 'refreshable';
    renderAuth();

    await waitFor(() => expect(screen.getByTestId('authenticated')).toHaveTextContent('true'));
    expect(sessionState).toBe('authenticated');
  });

  it('logs in and logs out without client-readable credentials', async () => {
    renderAuth();
    await waitFor(() => expect(screen.getByTestId('loading')).toHaveTextContent('false'));

    await act(async () => screen.getByTestId('login-btn').click());
    await waitFor(() => expect(screen.getByTestId('authenticated')).toHaveTextContent('true'));

    await act(async () => screen.getByTestId('logout-btn').click());
    await waitFor(() => expect(screen.getByTestId('authenticated')).toHaveTextContent('false'));
    expect(localStorage.length).toBe(0);
  });
});
