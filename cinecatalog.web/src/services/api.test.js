import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { HttpResponse, http } from 'msw';
import { setupServer } from 'msw/node';
import api from './api';

let refreshCalled = 0;
let sessionRefreshed = false;

const handlers = [
  http.post('*/api/Auth/refresh', () => {
    refreshCalled += 1;
    sessionRefreshed = true;
    return HttpResponse.json({ accessTokenExpiresAt: '2026-08-24T02:00:00Z' });
  }),
  http.get('*/api/test-protected', ({ request }) => {
    if (!sessionRefreshed) {
      return new HttpResponse(null, { status: 401 });
    }

    return HttpResponse.json({
      success: true,
      credentials: request.credentials,
      authorization: request.headers.get('Authorization'),
    });
  }),
];

const server = setupServer(...handlers);

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => {
  server.resetHandlers();
  localStorage.clear();
  refreshCalled = 0;
  sessionRefreshed = false;
  vi.restoreAllMocks();
});
afterAll(() => server.close());

describe('api cookie session interceptors', () => {
  it.each([429, 503, 401])('só encerra a sessão se a renovação for recusada (HTTP %i)', async status => {
    server.use(http.post('*/api/Auth/refresh', () => new HttpResponse(null, { status })));
    const logout = vi.fn();
    window.addEventListener('auth:logout', logout);
    try {
      await expect(api.get('/api/test-protected')).rejects.toMatchObject({status});
      expect(logout).toHaveBeenCalledTimes(status === 401 ? 1 : 0);
    } finally {
      window.removeEventListener('auth:logout', logout);
    }
  });

  it('sends credentials and never injects legacy localStorage tokens', async () => {
    localStorage.setItem('@CineCatalog:accessToken', 'xss-readable-token');
    sessionRefreshed = true;

    const response = await api.get('/api/test-protected');

    expect(response.data.credentials).toBe('include');
    expect(response.data.authorization).toBeNull();
  });

  it('refreshes a cookie session after 401 and retries the original request', async () => {
    const response = await api.get('/api/test-protected');

    expect(refreshCalled).toBe(1);
    expect(response.data.success).toBe(true);
    expect(localStorage.getItem('@CineCatalog:accessToken')).toBeNull();
    expect(localStorage.getItem('@CineCatalog:refreshToken')).toBeNull();
  });
});
