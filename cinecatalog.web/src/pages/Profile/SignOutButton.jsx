/** Pede confirmação e conclui a saída somente depois da resposta do servidor. */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { LogOut } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/ui';

export default function SignOutButton({beforeConfirm}) {
  const {logout} = useAuth();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  async function signOut() {
    beforeConfirm?.();
    const result = await Swal.fire({
      title:'Sair da conta?', showCancelButton:true, confirmButtonText:'Sim, sair', cancelButtonText:'Cancelar',
      confirmButtonColor:'var(--primary-color)', background:'var(--surface-color)', color:'var(--text-main)',
    });
    if (!result.isConfirmed) return;
    setBusy(true);
    try { await logout(); navigate('/', {replace:true}); }
    catch { toast.error('Não foi possível confirmar a saída no servidor.'); }
    finally { setBusy(false); }
  }
  return <Button variant="danger" leftIcon={<LogOut size={17} aria-hidden="true"/>} isLoading={busy} onClick={signOut}>Sair da conta</Button>;
}
