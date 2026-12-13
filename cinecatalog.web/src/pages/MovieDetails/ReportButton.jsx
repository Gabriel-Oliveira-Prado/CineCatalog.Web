import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Flag } from 'lucide-react';
import { Button, Modal } from '../../components/ui';
import api from '../../services/api';
import styles from './ReportButton.module.css';

export function ReportButton({ reviewId }) {
  const [open, setOpen] = useState(false);
  const report = useMutation({
    mutationFn: reason => api.post('/api/reports/' + reviewId, { reason }),
    onSuccess() { setOpen(false); toast.success('Denúncia enviada à moderação.'); },
    onError() { toast.error('Não foi possível enviar a denúncia.'); },
  });
  return <>
    <button className={styles.flag} type="button" onClick={() => setOpen(true)} disabled={report.isSuccess}>
      <Flag size={15} aria-hidden />{report.isSuccess ? 'Denunciado' : 'Denunciar'}
    </button>
    <Modal isOpen={open} onClose={() => setOpen(false)} title="Denunciar comentário" size="sm">
      <form className={styles.form} onSubmit={e => {
        e.preventDefault();
        report.mutate(new FormData(e.currentTarget).get('reason'));
      }}>
        <label>Motivo
          <select name="reason" required defaultValue="">
            <option value="" disabled>Selecione uma opção</option>
            {['Spam','Ofensa','Spoiler','Outro'].map(reason => <option key={reason}>{reason}</option>)}
          </select>
        </label>
        <div><Button variant="cancel" onClick={() => setOpen(false)}>Cancelar</Button>
          <Button type="submit" isLoading={report.isPending}>Enviar denúncia</Button></div>
      </form>
    </Modal>
  </>;
}
