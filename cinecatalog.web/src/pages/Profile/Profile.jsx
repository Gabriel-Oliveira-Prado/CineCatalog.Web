/** Reúne as configurações pessoais, de segurança e de privacidade da conta. */
import { useScreenDirectory } from '../../context/ScreenDirectory';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { History, User, Mail, Calendar, Save, KeyRound, Trash2, SlidersHorizontal, ShieldCheck } from 'lucide-react';
import Swal from 'sweetalert2';
import { confirmAction } from '../../utils/confirmAction';
import { toast } from 'react-hot-toast';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Button, Input, Skeleton } from '../../components/ui';
import {avatarSource} from '../../utils/avatarSource';
import styles from './AccountSettings.module.css';
import PasswordInput from '../../components/ui/Input/PasswordInput';
import PersonalPage from '../../components/PersonalPage/PersonalPage';

// Schema de validação Zod para atualização cadastral
export const profileSchema = z.object({

  name: z
    .string()
    .min(1, 'O nome de usuário é obrigatório.')
    .min(3, 'O nome de usuário deve ter pelo menos 3 caracteres.')
    .max(60, 'O nome de usuário não pode exceder 60 caracteres.'),
  email: z
    .string()
    .min(1, 'O e-mail é obrigatório.')
    .email('Formato de e-mail inválido.'),
  avatarUrl: z
    .string()
    .trim()
    .optional()
    .or(z.literal('')),
});

// Schema de validação Zod para alteração de senha (espelhando as regras de validação estritas da API)
export const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Informe sua senha atual.'),
    newPassword: z
      .string()
      .min(1, 'A nova senha é obrigatória.')
      .min(8, 'A nova senha deve conter no mínimo 8 caracteres.')
      .regex(/[A-Z]/, 'A senha deve conter pelo menos uma letra maiúscula.')
      .regex(/[a-z]/, 'A senha deve conter pelo menos uma letra minúscula.')
      .regex(/[0-9]/, 'A senha deve conter pelo menos um número.')
      .regex(/[^a-zA-Z0-9]/, 'A senha deve conter pelo menos um caractere especial.'),
    confirmPassword: z.string().min(1, 'Confirme a nova senha.'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'As senhas não coincidem.',
    path: ['confirmPassword'],
  });

const Profile = () => {
  const directory=useScreenDirectory();
  const { user, loading, updateProfileState, logout } = useAuth();
  const navigate = useNavigate();
  const client = useQueryClient();
  const [apiError, setApiError] = useState('');
  const [failedPhoto, setFailedPhoto] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || '',
      email: user?.email || '',

    },
  });

  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    reset: resetPasswordForm,
    formState: { errors: passwordErrors },
  } = useForm({ resolver: zodResolver(passwordSchema) });


  // Mantém o formulário sincronizado se o usuário carregar de forma assíncrona
  useEffect(() => {
    if (user) {
      reset({
        name: user.name,
        email: user.email,

      });
    }
  }, [user, reset]);

  // Mutation para atualizar o perfil do usuário
  const updateProfileMutation = useMutation({
    mutationFn: async (updatedData) => {
      const response = await api.put('/api/Auth/me', updatedData);
      return response.data;
    },
    onSuccess: (data) => {
      updateProfileState(data); // Atualiza dados no AuthContext
      client.removeQueries({queryKey:['social-profile', user.id]});
      toast.success('Perfil atualizado com sucesso!');
      setApiError('');
    },
    onError: (err) => {
      setApiError(err.message || 'Erro ao salvar alterações no perfil.');
    },
  });

  // Mutation para alterar a senha
  const changePasswordMutation = useMutation({
    mutationFn: async (data) => {
      const response = await api.put('/api/Auth/change-password', {
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      });
      return response.data;
    },
    onSuccess: async () => {
      await Swal.fire({
        title: 'Senha alterada!',
        text: 'Sua senha foi alterada. Entre novamente para continuar.',
        icon: 'success',
        confirmButtonColor: 'var(--primary-color)',
        background: 'var(--surface-color)',
        color: 'var(--text-main)',
      });
      resetPasswordForm();
      await logout();
      navigate('/login');
    },
    onError: (err) => {
      toast.error(err.message || 'Erro ao alterar a senha.');
    },
  });

  // Mutation para excluir a conta
  const deleteAccountMutation = useMutation({
    mutationFn: async () => {
      const response = await api.delete('/api/Auth/me');
      return response.data;
    },
    onSuccess: () => {
      logout();
      navigate('/');
      toast.success('Sua conta foi excluída permanentemente.');
    },
    onError: (err) => {
      toast.error(err.message || 'Erro ao excluir a conta.');
    },
  });

  const handleDeleteAccount = async () => {
    if (!await confirmAction({
      title: 'Deseja excluir sua conta?', text: 'Esta ação é definitiva e não poderá ser desfeita.', confirm: 'Sim, excluir',
    })) return;
    if (await confirmAction({
      title: 'Tem certeza absoluta?',
      text: 'Todos os seus comentários, favoritos e playlists serão apagados para sempre.',
      confirm: 'Excluir conta permanentemente',
    })) deleteAccountMutation.mutate();
  };

  const onSubmit = (data) => {
    updateProfileMutation.mutate({name:data.name,email:data.email});
  };

  const onPasswordSubmit = async (data) => {
    if (await confirmAction({
      title: 'Confirmar alteração de senha?', text: 'Após a alteração você precisará entrar novamente.',
      confirm: 'Alterar senha', destructive: false,
    })) changePasswordMutation.mutate(data);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Desconhecida';
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
  };

  const title = 'Configurações da conta';
  if (loading || !user) return <PersonalPage title={title}>
    <div className={styles.layout} role="status" aria-label="Carregando configurações">
      <Skeleton variant="rect" height="220px"/>
      <Skeleton variant="rect" height="280px"/>
    </div>
  </PersonalPage>;

  const photo = avatarSource(user.avatarUrl);
  const visible = path => !directory || directory.visible(path);
  return <PersonalPage title={title}>
    <div className={styles.layout}>
      <aside className={styles.sidebar} aria-label="Resumo da conta">
        <div className={styles.identity}>
          <img src={failedPhoto===photo ? avatarSource(null) : photo} onError={()=>setFailedPhoto(photo)}
            width="78" height="78" alt="Foto de perfil"/>
          <div>
            <h2>{user.name}</h2>
            <p>{user.email}</p>
          </div>
          <p className={styles.member}><Calendar size={17} aria-hidden/> Membro desde {formatDate(user.createdAt)}</p>
        </div>
        {visible('/preferencias') && <section className={styles.shortcut}>
          <h2><SlidersHorizontal size={20} aria-hidden/>Preferências</h2>
          <p>Escolha quem pode ver seus favoritos.</p>
          <Link to="/preferencias">Abrir preferências</Link>
        </section>}
        {visible('/perfil/atividade') && <section className={styles.shortcut}>
          <h2><History size={20} aria-hidden/>Minha atividade</h2>
          <p>Consulte suas pesquisas, filmes e avaliações.</p>
          <Link to="/perfil/atividade">Ver atividade</Link>
        </section>}
      </aside>
      <div className={styles.details}>
        <section className={styles.panel} aria-labelledby="personal-data">
          <h2 id="personal-data"><User size={22} aria-hidden/>Informações de cadastro</h2>
          <p>O nome aparece no seu perfil público. O e-mail é privado.</p>
          {apiError && <div className={styles.error} role="alert">{apiError}</div>}
          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <div className={styles.fields}>
              <Input label="Nome de usuário" placeholder="Digite seu nome de usuário" autoComplete="username"
                leftIcon={<User size={18} aria-hidden/>} error={errors.name?.message}
                maxLength={60} {...register('name')}/>
              <Input label="E-mail" type="email" placeholder="Digite seu e-mail" autoComplete="email"
                leftIcon={<Mail size={18} aria-hidden/>} error={errors.email?.message} {...register('email')}/>
            </div>
            <div className={styles.actions}>
              <Button type="submit" leftIcon={<Save size={17} aria-hidden/>}
                isLoading={updateProfileMutation.isPending}>Salvar alterações</Button>
            </div>
          </form>
        </section>
        <section className={styles.panel} aria-labelledby="security-title">
          <h2 id="security-title"><ShieldCheck size={22} aria-hidden/>Segurança</h2>
          <p>Use pelo menos 8 caracteres, com maiúscula, minúscula, número e símbolo.</p>
          <form onSubmit={handlePasswordSubmit(onPasswordSubmit)} noValidate>
            <div className={styles.passwords}>
              <PasswordInput label="Senha atual" visibilityLabel="senha atual" autoComplete="current-password"
                placeholder="Digite a senha atual" error={passwordErrors.currentPassword?.message}
                {...registerPassword('currentPassword')}/>
              <PasswordInput label="Nova senha" visibilityLabel="nova senha" autoComplete="new-password"
                placeholder="Crie uma nova senha" error={passwordErrors.newPassword?.message}
                {...registerPassword('newPassword')}/>
              <PasswordInput label="Confirmar nova senha" visibilityLabel="confirmação da senha" autoComplete="new-password"
                placeholder="Repita a nova senha" error={passwordErrors.confirmPassword?.message}
                {...registerPassword('confirmPassword')}/>
            </div>
            <div className={styles.actions}>
              <Button type="submit" leftIcon={<KeyRound size={17} aria-hidden/>}
                isLoading={changePasswordMutation.isPending}>Alterar senha</Button>
            </div>
          </form>
        </section>
        <section className={styles.danger} aria-labelledby="delete-account">
          <div><h2 id="delete-account">Zona de perigo</h2>
            <p>Excluir a conta apaga permanentemente suas avaliações, playlists e favoritos.</p>
          </div>
          <Button variant="danger" onClick={handleDeleteAccount}
            isLoading={deleteAccountMutation.isPending} leftIcon={<Trash2 size={17} aria-hidden/>}>
            Excluir minha conta
          </Button>
        </section>
      </div>
    </div>
  </PersonalPage>;
};

export default Profile;
