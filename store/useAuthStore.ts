import { create } from 'zustand';
import { User } from '../lib/types/api';
import Cookies from 'js-cookie';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  setUser: (user: User | null) => void;
  loginState: (user: User, accessToken: string, refreshToken: string) => void;
  logoutState: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  setUser: (user) => set({ user, isAuthenticated: !!user }),
  
  loginState: (user, accessToken, refreshToken) => {
    // 1. Sync tokens to cookies for API Interceptor to pick up
    Cookies.set('access_token', accessToken, { secure: true, sameSite: 'strict' });
    Cookies.set('refresh_token', refreshToken, { secure: true, sameSite: 'strict' });
    
    // 2. Set State
    set({ user, isAuthenticated: true });
  },

  logoutState: () => {
    Cookies.remove('access_token');
    Cookies.remove('refresh_token');
    set({ user: null, isAuthenticated: false });
  },
}));

// Listen to interceptor logout event
if (typeof window !== 'undefined') {
  window.addEventListener('auth-unauthorized', () => {
    useAuthStore.getState().logoutState();
  });
}
