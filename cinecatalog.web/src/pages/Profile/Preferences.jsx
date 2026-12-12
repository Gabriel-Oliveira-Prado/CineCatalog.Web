import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Save } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { Button } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import styles from './Profile.module.css';

export default function Preferences() {
  const { user, updateProfileState } = useAuth();
  const cache = useQueryClient();
  const [visible, setVisible] = useState(!!user.shareFavorites);
  const [busy, setBusy] = useState(false);

  async function save(event) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    try {
      await api.put('/api/profiles/me/preferences', { shareFavorites: visible });
      updateProfileState(prev => prev?.id === user.id ? { ...prev, shareFavorites: visible } : prev);
      await cache.invalidateQueries({ queryKey: ['social-profile', user.id] });
      toast.success('Preferências salvas.');
    } catch (err) {
      toast.error(err.message || 'Não foi possível salvar suas preferências.');
    } finally {
      setBusy(false);
    }
  }

  return <section className={styles.container}>
    <Link className={styles.backLink} to="/configuracoes"><ArrowLeft size={16}/>Voltar às configurações</Link>
    <h1 className={styles.title}>Preferências</h1>
    <form className={styles.formCard} onSubmit={save}>
      <fieldset className={styles.visibility} disabled={busy}>
        <legend>Quem pode ver meus favoritos no perfil?</legend>
        <label>
          <input type="radio" name="favorites" value="private" checked={!visible} onChange={() => setVisible(false)} />
          Somente eu
        </label>
        <label>
          <input type="radio" name="favorites" value="public" checked={visible} onChange={() => setVisible(true)} />
          Todos
        </label>
      </fieldset>
      <div className={styles.actions}>
        <Button type="submit" isLoading={busy} leftIcon={<Save size={18} aria-hidden="true" />}>
          Salvar preferências
        </Button>
      </div>
    </form>
  </section>;
}
