import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { expect, it, vi } from 'vitest';
import api from '../../services/api';
import Preferences from './Preferences';

const update = vi.hoisted(() => vi.fn());
vi.mock('../../context/AuthContext', () => ({
  useAuth: () => ({ user: { id: 'u', shareFavorites: false }, updateProfileState: update }),
}));
vi.mock('react-hot-toast', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

it('seleciona uma única opção e só confirma a visibilidade após salvar', async () => {
  const client = new QueryClient();
  const put = vi.spyOn(api, 'put').mockRejectedValueOnce(new Error('Falha ao salvar')).mockResolvedValueOnce({});
  try {
    render(<MemoryRouter><QueryClientProvider client={client}><Preferences /></QueryClientProvider></MemoryRouter>);
    const privateOption = screen.getByRole('radio', { name: 'Somente eu' });
    const publicOption = screen.getByRole('radio', { name: 'Todos' });
    const save = screen.getByRole('button', { name: 'Salvar preferências' });
    expect(privateOption).toBeChecked();
    fireEvent.click(publicOption);
    expect(publicOption).toBeChecked();
    expect(privateOption).not.toBeChecked();
    fireEvent.click(save);
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith('Falha ao salvar'));
    expect(update).not.toHaveBeenCalled();
    fireEvent.click(save);
    await waitFor(() => expect(toast.success).toHaveBeenCalledWith('Preferências salvas.'));
    expect(put).toHaveBeenLastCalledWith('/api/profiles/me/preferences', { shareFavorites: true });
    expect(update.mock.calls[0][0]({ id: 'u' })).toMatchObject({ shareFavorites: true });
  } finally {
    put.mockRestore();
    client.clear();
  }
});
