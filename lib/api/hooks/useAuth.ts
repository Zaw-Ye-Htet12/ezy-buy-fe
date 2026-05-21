import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '../query-keys';
import { authService } from '../services/auth.service';
import { useAuthStore } from '@/store/useAuthStore';
import type { User, AuthResponse } from '../../types/api';

// ─── Queries ────────────────────────────────────────────────────────────────

/**
 * Fetches the current authenticated user.
 * - Disabled when no access token exists (prevents unnecessary 401s)
 * - Long stale time since user data rarely changes mid-session
 * - On success, syncs user to Zustand store for non-React-Query consumers
 */
export function useCurrentUser() {
  const setUser = useAuthStore((s) => s.setUser);

  return useQuery<User>({
    queryKey: queryKeys.auth.me(),
    queryFn: authService.getMe,
    staleTime: 5 * 60 * 1000, // 5 minutes — user profile rarely changes
    retry: false, // Don't retry auth failures — triggers token refresh via interceptor
    select: (data) => {
      // Side-effect: sync to Zustand store for non-query consumers (guards, navbar, etc.)
      setUser(data);
      return data;
    },
  });
}

// ─── Mutations ──────────────────────────────────────────────────────────────

interface LoginCredentials {
  email: string;
  password: string;
}

interface RegisterPayload {
  fullName: string;
  email: string;
  phone?: string;
  password: string;
}

export function useLogin() {
  const queryClient = useQueryClient();
  const loginState = useAuthStore((s) => s.loginState);

  return useMutation<AuthResponse, Error, LoginCredentials>({
    mutationFn: (credentials) => authService.login(credentials),
    onSuccess: (data) => {
      // Sync tokens + user to Zustand/cookies
      loginState(data.user, data.tokens.access_token, data.tokens.refresh_token);
      // Prime the user cache so useCurrentUser doesn't refetch
      queryClient.setQueryData(queryKeys.auth.me(), data.user);
    },
  });
}

export function useRegister() {
  const queryClient = useQueryClient();
  const loginState = useAuthStore((s) => s.loginState);

  return useMutation<AuthResponse, Error, RegisterPayload>({
    mutationFn: (userData) => authService.register(userData),
    onSuccess: (data) => {
      loginState(data.user, data.tokens.access_token, data.tokens.refresh_token);
      queryClient.setQueryData(queryKeys.auth.me(), data.user);
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  const logoutState = useAuthStore((s) => s.logoutState);

  return useMutation<{ message: string }, Error, void>({
    mutationFn: () => authService.logout(),
    onSettled: () => {
      // Always clear state, even if API call fails (e.g., expired token)
      logoutState();
      // Wipe all cached data — user is no longer authenticated
      queryClient.clear();
    },
  });
}

export function useForgotPassword() {
  return useMutation<{ message: string }, Error, string>({
    mutationFn: (email) => authService.forgotPassword(email),
  });
}

export function useResetPassword() {
  return useMutation<{ message: string }, Error, { token: string; newPassword: string; confirmPassword: string }>({
    mutationFn: ({ token, newPassword, confirmPassword }) => authService.resetPassword(token, newPassword, confirmPassword),
  });
}

export function useVerifyEmail() {
  return useMutation<{ message: string }, Error, string>({
    mutationFn: (token) => authService.verifyEmail(token),
  });
}

/** Unified auth hook for convenient access to user state and actions */
export function useAuth() {
  const { user, isAuthenticated } = useAuthStore();
  const isAdmin = user?.role === 'admin';
  const { mutateAsync: login } = useLogin();
  const { mutateAsync: logout } = useLogout();
  const { mutateAsync: register } = useRegister();

  return { 
    user, 
    isAuthenticated, 
    isAdmin, 
    login, 
    logout,
    register
  };
}
