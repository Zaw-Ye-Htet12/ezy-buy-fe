import { apiClient } from '../client';
import { AuthResponse, User } from '../../types/api';

export const authService = {
  login: async (credentials: any): Promise<AuthResponse> => {
    const { data } = await apiClient.post<AuthResponse>('/auth/login', credentials);
    return data;
  },

  register: async (userData: any): Promise<AuthResponse> => {
    const { data } = await apiClient.post<AuthResponse>('/auth/register', userData);
    return data;
  },

  logout: async (): Promise<{ message: string }> => {
    // Requires authorization explicitly ( handled by interceptor )
    const { data } = await apiClient.post<{ message: string }>('/auth/logout');
    return data;
  },

  getMe: async (): Promise<User> => {
    const { data } = await apiClient.get<User>('/auth/me');
    return data;
  },
};
