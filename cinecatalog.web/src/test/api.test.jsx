import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { HttpResponse, http } from 'msw';
import { setupServer } from 'msw/node';
import api from '../services/api';

let refreshCalled = 0;
let sessionRefreshed = false;

const handlers = [
  http.get('*/api/concurrent-protected', () => {
    if (!sessionRefreshed) {
      return new HttpResponse(null, { status: 401 });
    }
    return HttpResponse.json({ success: true });
  }),
  http.post('*/api/Auth/refresh', async () => {
    refreshCalled += 1;
    await new Promise((resolve) => setTimeout(resolve, 20));
    sessionRefreshed = true;
    return HttpResponse.json({ accessTokenExpiresAt: '2026-08-24T02:00:00Z' });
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

describe('Axios cookie session refresh', () => {
  it('coalesces concurrent 401 responses into one refresh request', async () => {
    const responses = await Promise.all([
      api.get('/api/concurrent-protected'),
      api.get('/api/concurrent-protected'),
      api.get('/api/concurrent-protected'),
    ]);

    expect(refreshCalled).toBe(1);
    expect(responses.every((response) => response.data.success)).toBe(true);
  });

  it('dispatches auth:logout when refresh fails', async () => {
    server.use(
      http.post('*/api/Auth/refresh', () =>
        HttpResponse.json({ title: 'Unauthorized' }, { status: 401 }))
    );
    const logoutListener = vi.fn();
    window.addEventListener('auth:logout', logoutListener);

    await expect(api.get('/api/concurrent-protected')).rejects.toMatchObject({ status: 401 });
    expect(logoutListener).toHaveBeenCalledOnce();

    window.removeEventListener('auth:logout', logoutListener);
  });
});
