import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { expect, it, vi } from 'vitest';
import Swal from 'sweetalert2';
import api from '../../services/api';
import Lists from './Lists';

vi.mock('../../context/AuthContext', () => ({ useAuth: () => ({ user: { id:'ana' } }) }));
vi.mock('sweetalert2', () => ({ default:{ fire:vi.fn() } }));

it('exclui uma playlist apenas após confirmar no SweetAlert2, mantendo o nome como texto', async () => {
  const client = new QueryClient();
  const list = { id:'lista-1', name:'Sábado <3', movies:[] };
  const get = vi.spyOn(api, 'get').mockResolvedValue({data:[list]});
  const remove = vi.spyOn(api, 'delete').mockResolvedValue({data:null});
  Swal.fire.mockResolvedValueOnce({isConfirmed:false}).mockResolvedValueOnce({isConfirmed:true});
  try {
    render(<MemoryRouter><QueryClientProvider client={client}><Lists/></QueryClientProvider></MemoryRouter>);
    const button = await screen.findByRole('button', {name:'Excluir playlist'});
    fireEvent.click(button);
    await waitFor(() => expect(Swal.fire).toHaveBeenCalledWith(expect.objectContaining({
      text:expect.stringContaining(list.name), showCancelButton:true, focusCancel:true,
    })));
    expect(remove).not.toHaveBeenCalled();
    fireEvent.click(button);
    await waitFor(() => expect(remove).toHaveBeenCalledTimes(1));
    expect(remove.mock.calls[0][0]).toBe('/api/me/lists/lista-1');
  } finally {
    get.mockRestore();
    remove.mockRestore();
    client.clear();
  }
});
