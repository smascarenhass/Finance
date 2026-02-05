import { useState, type FormEvent } from 'react';
import { adminService } from '../../services';
import { AdminView } from './AdminView';

export function AdminController(): JSX.Element {
  const [userId, setUserId] = useState('');
  const [email, setEmail] = useState('');
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setSuccess('');
    const uid = userId.trim() ? parseInt(userId, 10) : null;
    if (userId.trim() && (Number.isNaN(uid) || uid! < 1)) {
      setError('ID do usuário deve ser um número positivo.');
      return;
    }
    if (!title.trim()) {
      setError('Informe o título.');
      return;
    }
    if (!uid && !email.trim()) {
      setError('Informe o ID do usuário ou o e-mail da conta.');
      return;
    }
    setLoading(true);
    try {
      await adminService.sendNotification({
        user_id: uid ?? undefined,
        email: email.trim() || undefined,
        title: title.trim(),
        message: message.trim() || undefined,
      });
      setSuccess('Notificação enviada.');
      setTitle('');
      setMessage('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erro ao enviar.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <AdminView
      userId={userId}
      email={email}
      title={title}
      message={message}
      loading={loading}
      error={error}
      success={success}
      onUserIdChange={setUserId}
      onEmailChange={setEmail}
      onTitleChange={setTitle}
      onMessageChange={setMessage}
      onSubmit={handleSubmit}
    />
  );
}
