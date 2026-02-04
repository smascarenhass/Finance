import { api, clearToken, getToken, setToken } from './api';
import type { TokenResponse, User } from './types';

export const authService = {
  async login(email: string, password: string): Promise<TokenResponse> {
    const data = await api.post<TokenResponse>('/auth/login', { email, password });
    const token = data?.access_token;
    if (typeof token !== 'string' || !token.trim()) {
      throw new Error('Resposta de login inválida. Tente novamente.');
    }
    return { ...data, access_token: token };
  },

  async register(name: string, email: string, password: string): Promise<User> {
    const user = await api.post<User>('/auth/register', { name, email, password });
    return user;
  },

  async getMe(): Promise<User | null> {
    if (!getToken()) return null;
    try {
      const user = await api.get<User>('/auth/me');
      return user;
    } catch {
      clearToken(); // token inválido ou expirado
      return null;
    }
  },

  async updateProfile(data: {
    name?: string;
    email?: string;
    salary_amount?: number | null;
    salary_day?: number | null;
  }): Promise<User> {
    const user = await api.patch<User>('/auth/me', data);
    return user;
  },

  setToken,
  clearToken,
};
