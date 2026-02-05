import { api } from './api';
import type { Notification } from './types';

export const notificationsService = {
  async list(unreadOnly = false): Promise<Notification[]> {
    return api.get<Notification[]>('/notifications', {
      params: unreadOnly ? { unread_only: 'true' } : undefined,
    });
  },

  async markRead(id: number): Promise<Notification> {
    return api.patch<Notification>(`/notifications/${id}/read`, { read: true });
  },

  /** Aplica os depósitos sugeridos ao planejamento (lembrete) e marca como lida. */
  async applyPlanning(notificationId: number): Promise<Notification> {
    return api.post<Notification>(`/notifications/${notificationId}/apply-planning`);
  },

  async delete(id: number): Promise<void> {
    return api.delete(`/notifications/${id}`);
  },
};
