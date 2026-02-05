import { api } from './api';
import type {
  Planning,
  PlanningCreatePayload,
  PlanningDeposit,
  PlanningDepositCreatePayload,
  PlanningUpdatePayload,
} from './types';

export const planningsService = {
  async list(): Promise<Planning[]> {
    return api.get<Planning[]>('/plannings');
  },

  async create(data: PlanningCreatePayload): Promise<Planning> {
    return api.post<Planning>('/plannings', data);
  },

  async update(id: number, data: PlanningUpdatePayload): Promise<Planning> {
    return api.patch<Planning>(`/plannings/${id}`, data);
  },

  async delete(id: number): Promise<void> {
    return api.delete(`/plannings/${id}`);
  },

  /** Verifica se há valor em conta para planejamentos com notificação ativa e cria notificações. */
  async checkReminders(): Promise<{ created: number }> {
    return api.post<{ created: number }>('/plannings/check-reminders');
  },

  async getDeposits(planningId: number): Promise<PlanningDeposit[]> {
    return api.get<PlanningDeposit[]>(`/plannings/${planningId}/deposits`);
  },

  async addDeposit(planningId: number, data: PlanningDepositCreatePayload): Promise<PlanningDeposit> {
    return api.post<PlanningDeposit>(`/plannings/${planningId}/deposits`, data);
  },

  async removeDeposit(planningId: number, depositId: number): Promise<void> {
    return api.delete(`/plannings/${planningId}/deposits/${depositId}`);
  },
};
