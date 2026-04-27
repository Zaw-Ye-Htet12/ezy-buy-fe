'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuthStore } from '@/store/useAuthStore';
import { Loader2 } from 'lucide-react';

interface RequireAuthProps {
  children: React.ReactNode;
}

/**
 * Client-side auth guard component.
 * Wraps protected pages — redirects to /auth/login if the user is not authenticated.
 * PRD §7.1: "Protected routes redirect to /login if not authenticated"
 *
 * Usage:
 *   <RequireAuth>{children}</RequireAuth>
 *
 * The component checks the Zustand auth store (which is hydrated from cookies/localStorage).
 * It shows a brief loading spinner while the store is hydrating on first mount.
 */
export function RequireAuth({ children }: RequireAuthProps) {
  const router = useRouter();
  const pathname = usePathname();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);

  useEffect(() => {
    // Give the store a tick to hydrate from cookies
    const timeout = setTimeout(() => {
      if (!useAuthStore.getState().isAuthenticated) {
        router.replace(`/auth/login?redirect=${encodeURIComponent(pathname)}`);
      }
    }, 100);

    return () => clearTimeout(timeout);
  }, [isAuthenticated, router, pathname]);

  // Show a loading spinner while we verify auth state
  if (!isAuthenticated || !user) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-brand-primary" />
      </div>
    );
  }

  return <>{children}</>;
}
