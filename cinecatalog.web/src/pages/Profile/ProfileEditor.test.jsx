import {render,screen,fireEvent,waitFor} from '@testing-library/react';
import {QueryClient,QueryClientProvider} from '@tanstack/react-query';
import {expect,it,vi} from 'vitest';
import api from '../../services/api';
import ProfileEditor from './ProfileEditor';

vi.mock('../../context/AuthContext',()=>({useAuth:()=>({updateProfileState:vi.fn()})}));

it('edita a bio no lugar, sem alterar a foto, e não grava ao cancelar',async()=>{
  const person={id:'perfil',name:'Ana',bio:'Antes'};
  const put=vi.spyOn(api,'put').mockResolvedValue({data:{...person,bio:'Depois'}});
  const cache=new QueryClient();
  try {
    render(<QueryClientProvider client={cache}><ProfileEditor person={person}/></QueryClientProvider>);
    const open=()=>fireEvent.click(screen.getByRole('button',{name:'Editar bio'}));
    open();
    const field=screen.getByRole('textbox',{name:'Bio pública'});
    expect(field).toHaveFocus();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    fireEvent.change(field,{target:{value:'Descartar'}});
    fireEvent.click(screen.getByRole('button',{name:'Cancelar'}));
    expect(put).not.toHaveBeenCalled();
    open();
    expect(screen.getByLabelText('Bio pública')).toHaveValue('Antes');
    fireEvent.change(screen.getByLabelText('Bio pública'),{target:{value:'Depois'}});
    fireEvent.click(screen.getByRole('button',{name:'Salvar bio'}));
    await waitFor(()=>expect(screen.queryByLabelText('Bio pública')).not.toBeInTheDocument());
    expect(put).toHaveBeenCalledWith('/api/profiles/me/appearance',{bio:'Depois',photoRgb:null,removePhoto:false});
  } finally {put.mockRestore();cache.clear();}
});
