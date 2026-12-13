import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Flag } from 'lucide-react';
import { Button, Modal } from '../../components/ui';
import api from '../../services/api';
import styles from './Discussion.module.css';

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

// A discussão é independente da avaliação. Não enviamos identidade ou credenciais do CineCatalog.
const host = import.meta.env.VITE_COMENTARIO_URL?.replace(/\/$/, '');
let scriptReady;
function loadComments() {
  if (customElements.get('comentario-comments')) return Promise.resolve();
  if (!scriptReady) scriptReady = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = host + '/comentario.js';
    script.referrerPolicy = 'no-referrer';
    script.onload = () => resolve();
    script.onerror = () => { script.remove(); scriptReady = null; reject(new Error()); };
    document.head.append(script);
  });
  return scriptReady;
}

export default function Discussion({ filmId }) {
  const [status, setStatus] = useState('idle');
  if (!host) return null;
  return <section className={styles.discussion} aria-label="Discussão do filme">
    <h3>Discussão do filme</h3>
    <p>Responda a outros cinéfilos no Comentario. Essa conversa é separada das notas e pode conter spoilers.</p>
    {status === 'ready' ? <comentario-comments page-id={'/filme/' + filmId} theme="dark" />
      : <Button isLoading={status === 'loading'} onClick={async () => {
        setStatus('loading');
        try { await loadComments(); setStatus('ready'); } catch { setStatus('failed'); }
      }}>{status === 'failed' ? 'Tentar abrir novamente' : 'Abrir discussão'}</Button>}
  </section>;
}
