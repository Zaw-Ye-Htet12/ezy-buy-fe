'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';
import { AxiosError } from 'axios';
import type { ApiError } from '@/lib/types/api';

/**
 * Determines whether a failed query should be retried.
 * - Never retry on auth errors (401, 403) — interceptor handles token refresh
 * - Never retry on validation errors (400, 404, 409, 422) — retrying won't fix bad input
 * - Retry up to 2 times on server errors (5xx) and network failures
 */
function shouldRetryQuery(failureCount: number, error: Error): boolean {
  if (error instanceof AxiosError) {
    const status = error.response?.status;
    if (status && [400, 401, 403, 404, 409, 422].includes(status)) {
      return false;
    }
  }
  return failureCount < 2;
}

/**
 * Creates a pre-configured QueryClient with production-ready defaults.
 *
 * Design decisions:
 * - staleTime: 60s default — prevents redundant refetches on rapid navigations
 * - gcTime: 10 min — keeps unused cache longer for back-navigation performance
 * - refetchOnWindowFocus: false — avoids surprise refetches that annoy users
 * - Smart retry: only retries on transient failures, not on client/auth errors
 * - Structural sharing enabled (default) — prevents unnecessary re-renders
 */
function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60 * 1000,          // 1 minute — reasonable default
        gcTime: 10 * 60 * 1000,        // 10 minutes — cache persists for back-nav
        retry: shouldRetryQuery,
        refetchOnWindowFocus: false,
        refetchOnReconnect: 'always',   // Always refetch when network recovers
      },
      mutations: {
        retry: false,                   // Never auto-retry mutations (could cause duplicates)
      },
    },
  });
}

export default function QueryProvider({ children }: { children: React.ReactNode }) {
  // useState ensures the QueryClient is created once per component lifecycle
  // and is not shared across SSR requests (prevents cross-request data leaking)
  const [queryClient] = useState(createQueryClient);

  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
}
