import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { expect, it, vi } from 'vitest';
import Swal from 'sweetalert2';
import SignOutButton from './SignOutButton';

const {logout} = vi.hoisted(() => ({logout:vi.fn()}));
vi.mock('../../context/AuthContext', () => ({useAuth:() => ({logout})}));
vi.mock('sweetalert2', () => ({default:{fire:vi.fn()}}));

it('só encerra a sessão e volta ao início depois de confirmar', async () => {
  Swal.fire.mockResolvedValueOnce({isConfirmed:false}).mockResolvedValueOnce({isConfirmed:true});
  render(<MemoryRouter initialEntries={['/perfil']}><Routes>
    <Route path="/perfil" element={<SignOutButton />} /><Route path="/" element={<h1>Início</h1>} />
  </Routes></MemoryRouter>);
  const button = screen.getByRole('button',{name:'Sair da conta'});
  fireEvent.click(button);
  await waitFor(() => expect(Swal.fire).toHaveBeenCalledTimes(1));
  expect(logout).not.toHaveBeenCalled();
  fireEvent.click(button);
  expect(await screen.findByRole('heading',{name:'Início'})).toBeVisible();
  expect(logout).toHaveBeenCalledTimes(1);
});
