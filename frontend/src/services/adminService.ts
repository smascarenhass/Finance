import { api } from './api';
import type { Notification, NotificationSendPayload } from './types';

/** Envia notificação para um usuário por id ou email (conta). Requer usuário admin. */
export const adminService = {
  async sendNotification(data: NotificationSendPayload): Promise<Notification> {
    const body: Record<string, unknown> = {
      title: data.title,
    };
    if (data.user_id != null) body.user_id = data.user_id;
    if (data.email != null && data.email.trim()) body.email = data.email.trim();
    if (data.message != null && data.message.trim()) body.message = data.message.trim();
    return api.post<Notification>('/admin/notifications', body);
  },
};
