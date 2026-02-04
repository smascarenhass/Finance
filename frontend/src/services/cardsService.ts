import { api } from './api';
import type { Card, CardCreatePayload, CardUpdatePayload } from './types';

export const cardsService = {
  async getCards(): Promise<Card[]> {
    return api.get<Card[]>('/cards');
  },

  async createCard(data: CardCreatePayload): Promise<Card> {
    return api.post<Card>('/cards', data);
  },

  async updateCard(id: number, data: CardUpdatePayload): Promise<Card> {
    return api.patch<Card>(`/cards/${id}`, data);
  },

  async deleteCard(id: number): Promise<void> {
    await api.delete(`/cards/${id}`);
  },
};
