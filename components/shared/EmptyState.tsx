'use client';

import { type LucideIcon, ShoppingBag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  onAction?: () => void;
}

/**
 * Reusable empty state component for any list/grid that returns zero results.
 * Per the Design System, every list needs an empty state with a CTA.
 */
export function EmptyState({
  icon: Icon = ShoppingBag,
  title,
  description,
  actionLabel,
  actionHref,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-16 h-16 bg-brand-primary/10 rounded-full flex items-center justify-center mb-4">
        <Icon className="h-8 w-8 text-brand-primary" />
      </div>
      <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">{title}</h3>
      <p className="text-gray-500 text-sm mb-6 max-w-xs">{description}</p>

      {actionLabel && actionHref && (
        <Link
          href={actionHref}
          className="inline-flex items-center justify-center h-10 px-6 rounded-lg text-sm font-semibold bg-brand-primary hover:bg-brand-dark text-white transition-colors"
        >
          {actionLabel}
        </Link>
      )}

      {actionLabel && onAction && !actionHref && (
        <Button onClick={onAction} className="bg-brand-primary hover:bg-brand-dark text-white">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
