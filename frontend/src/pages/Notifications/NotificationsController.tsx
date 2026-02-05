import { useCallback, useEffect, useState } from 'react';
import { notificationsService } from '../../services';
import type { Notification } from '../../services/types';
import { NotificationsView } from './NotificationsView';

function formatDate(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export function NotificationsController(): JSX.Element {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setError('');
    try {
      const list = await notificationsService.list(false);
      setNotifications(list);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erro ao carregar notificações.');
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handleMarkRead(id: number) {
    setError('');
    try {
      await notificationsService.markRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read: true } : n))
      );
      window.dispatchEvent(new CustomEvent('notifications-updated'));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erro ao marcar como lida.');
    }
  }

  return (
    <NotificationsView
      notifications={notifications}
      loading={loading}
      error={error}
      formatDate={formatDate}
      onMarkRead={handleMarkRead}
    />
  );
}
