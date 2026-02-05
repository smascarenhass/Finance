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
};
