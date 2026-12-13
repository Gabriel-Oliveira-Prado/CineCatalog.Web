import Swal from 'sweetalert2';

// Usa texto puro para nomes fornecidos pelo usuário. Em um <dialog> nativo,
// o alerta também precisa ficar na camada superior para receber foco e cliques.
export async function confirmAction({ title, text, confirm, destructive = true, target }) {
  const result = await Swal.fire({
    titleText: title,
    text,
    icon: destructive ? 'warning' : 'question',
    showCancelButton: true,
    focusCancel: destructive,
    confirmButtonText: confirm,
    cancelButtonText: 'Cancelar',
    confirmButtonColor: destructive ? 'var(--color-error)' : 'var(--primary-color)',
    cancelButtonColor: 'var(--color-cancel)',
    background: 'var(--surface-color)',
    color: 'var(--text-main)',
    ...(target && { target }),
  });
  return result.isConfirmed;
}
