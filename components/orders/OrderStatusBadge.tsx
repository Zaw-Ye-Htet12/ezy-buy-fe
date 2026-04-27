'use client';

import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { OrderStatus } from '@/lib/types/api';
import { CheckCircle2, Clock, Package, Truck, XCircle } from 'lucide-react';

const STATUS_CONFIG: Record<
  OrderStatus,
  { label: string; className: string; icon: React.ElementType }
> = {
  pending: {
    label: 'Pending Payment',
    className: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400',
    icon: Clock,
  },
  pending_payment_verification: {
    label: 'Verifying Payment',
    className: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400',
    icon: Clock,
  },
  confirmed: {
    label: 'Confirmed',
    className: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-400',
    icon: CheckCircle2,
  },
  preparing: {
    label: 'Preparing',
    className: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-400',
    icon: Package,
  },
  ready: {
    label: 'Ready for Pickup',
    className: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400',
    icon: CheckCircle2,
  },
  out_for_delivery: {
    label: 'Out for Delivery',
    className: 'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-400',
    icon: Truck,
  },
  delivered: {
    label: 'Delivered',
    className: 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400',
    icon: CheckCircle2,
  },
  cancelled: {
    label: 'Cancelled',
    className: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400',
    icon: XCircle,
  },
};

interface OrderStatusBadgeProps {
  status: OrderStatus;
  showIcon?: boolean;
  className?: string;
}

export function OrderStatusBadge({
  status,
  showIcon = false,
  className,
}: OrderStatusBadgeProps) {
  const config = STATUS_CONFIG[status];
  const Icon = config.icon;

  return (
    <Badge
      variant="outline"
      className={cn(
        'font-bold uppercase tracking-widest border-none rounded-full whitespace-nowrap',
        config.className,
        className
      )}
    >
      {showIcon && <Icon className="h-3.5 w-3.5 mr-1.5" />}
      {config.label}
    </Badge>
  );
}
