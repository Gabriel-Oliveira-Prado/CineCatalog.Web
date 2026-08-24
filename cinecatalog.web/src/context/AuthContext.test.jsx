import React from 'react';
import { act, render, screen, waitFor } from '@testing-library/react';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { HttpResponse, http } from 'msw';
import { setupServer } from 'msw/node';
import { AuthProvider, useAuth } from './AuthContext';

let sessionActive = false;

const user = {
  id: 'user-id',
  name: 'Gabriel Prado',
  email: 'gabriel@test.com',
  avatarUrl: '',
};

const handlers = [
  http.post('*/api/Auth/login', async ({ request }) => {
    const { email } = await request.json();
    if (email === 'fail@test.com') {
      return HttpResponse.json({ title: 'Unauthorized' }, { status: 401 });
    }
    sessionActive = true;
    return HttpResponse.json({ accessTokenExpiresAt: '2026-08-24T02:00:00Z' });
  }),
  http.get('*/api/Auth/me', () =>
    sessionActive ? HttpResponse.json(user) : new HttpResponse(null, { status: 401 })),
  http.post('*/api/Auth/refresh', () => new HttpResponse(null, { status: 401 })),
  http.post('*/api/Auth/logout', () => {
    sessionActive = false;
    return new HttpResponse(null, { status: 204 });
  }),
  http.post('*/api/Auth/register', () => HttpResponse.json({ success: true })),
];

const server = setupServer(...handlers);

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => {
  server.resetHandlers();
  sessionActive = false;
  localStorage.clear();
});
afterAll(() => server.close());

const TestComponent = () => {
  const { user: currentUser, isAuthenticated, login, logout, loading } = useAuth();
  return (
    <div>
      <div data-testid="auth-status">{isAuthenticated ? 'Authenticated' : 'Guest'}</div>
      <div data-testid="user-name">{currentUser?.name || 'No User'}</div>
      <div data-testid="loading-status">{loading ? 'Loading' : 'Idle'}</div>
      <button onClick={() => login('gabriel@test.com', 'password')} data-testid="login-btn">Login</button>
      <button onClick={logout} data-testid="logout-btn">Logout</button>
    </div>
  );
};

const renderProvider = () => render(
  <AuthProvider>
    <TestComponent />
  </AuthProvider>
);

describe('AuthContext cookie session', () => {
  it('starts as guest when no server session exists', async () => {
    renderProvider();
    await waitFor(() => expect(screen.getByTestId('loading-status')).toHaveTextContent('Idle'));
    expect(screen.getByTestId('auth-status')).toHaveTextContent('Guest');
  });

  it('authenticates without persisting either token in Web Storage', async () => {
    renderProvider();
    await waitFor(() => expect(screen.getByTestId('loading-status')).toHaveTextContent('Idle'));

    await act(async () => screen.getByTestId('login-btn').click());
    await waitFor(() => expect(screen.getByTestId('auth-status')).toHaveTextContent('Authenticated'));

    expect(screen.getByTestId('user-name')).toHaveTextContent('Gabriel Prado');
    expect(localStorage.getItem('@CineCatalog:accessToken')).toBeNull();
    expect(localStorage.getItem('@CineCatalog:refreshToken')).toBeNull();
  });

  it('revokes the server session on logout and clears user state', async () => {
    sessionActive = true;
    renderProvider();
    await waitFor(() => expect(screen.getByTestId('auth-status')).toHaveTextContent('Authenticated'));

    await act(async () => screen.getByTestId('logout-btn').click());
    await waitFor(() => expect(screen.getByTestId('auth-status')).toHaveTextContent('Guest'));
    expect(sessionActive).toBe(false);
  });

  it('purges tokens left by the previous localStorage implementation', async () => {
    localStorage.setItem('@CineCatalog:accessToken', 'legacy-access');
    localStorage.setItem('@CineCatalog:refreshToken', 'legacy-refresh');
    renderProvider();

    await waitFor(() => expect(screen.getByTestId('loading-status')).toHaveTextContent('Idle'));
    expect(localStorage.getItem('@CineCatalog:accessToken')).toBeNull();
    expect(localStorage.getItem('@CineCatalog:refreshToken')).toBeNull();
  });
});
