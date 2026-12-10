import { render, screen, fireEvent } from '@testing-library/react';
import { expect, it } from 'vitest';
import PasswordInput from './PasswordInput';

it('revela apenas o campo escolhido, preserva seu valor e permite ocultá-lo', () => {
  render(<><PasswordInput label="Senha" /><PasswordInput label="Confirmar senha" visibilityLabel="confirmação de senha" /></>);
  const field = screen.getByLabelText('Confirmar senha');
  fireEvent.change(field, {target:{value:'exemplo'}});
  const toggle = screen.getByRole('button',{name:'Exibir confirmação de senha'});
  expect(toggle).toHaveAttribute('aria-controls',field.id);
  fireEvent.click(toggle);
  expect(field).toHaveAttribute('type','text');
  expect(field).toHaveValue('exemplo');
  expect(screen.getByLabelText('Senha')).toHaveAttribute('type','password');
  fireEvent.click(screen.getByRole('button',{name:'Ocultar confirmação de senha'}));
  expect(field).toHaveAttribute('type','password');
});
