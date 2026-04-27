'use client';

import { Check, Package, Truck, Clock, Store } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { OrderStatus, FulfillmentType } from '@/lib/types/api';

const ORDER_FLOW = ['pending', 'pending_payment_verification', 'confirmed', 'preparing', 'transit', 'delivered'] as const;

interface OrderStatusTrackerProps {
  status: OrderStatus;
  fulfillmentType: FulfillmentType;
}

export function OrderStatusTracker({ status, fulfillmentType }: OrderStatusTrackerProps) {
  // If cancelled, show a simplified tracking UI
  if (status === 'cancelled') {
    return (
      <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 font-medium text-sm">
        This order has been cancelled.
      </div>
    );
  }

  const steps = [
    { key: 'placed', label: 'Order Placed', icon: Check },
    { key: 'verifying', label: 'Verifying', icon: Clock },
    { key: 'preparing', label: 'Preparing', icon: Package },
    {
      key: 'transit',
      label: fulfillmentType === 'home_delivery' ? 'Out for Delivery' : 'Ready for Pickup',
      icon: fulfillmentType === 'home_delivery' ? Truck : Store,
    },
    { key: 'delivered', label: 'Completed', icon: Check },
  ];

  // Logic to determine which steps are active based on the order status
  const currentStepIndex = (() => {
    switch (status) {
      case 'pending': return 0;
      case 'pending_payment_verification': return 1;
      case 'confirmed': return 1; // Confirmed can also map to verifying/confirmed stage before preparing
      case 'preparing': return 2;
      case 'ready': 
      case 'out_for_delivery': return 3;
      case 'delivered': return 4;
      default: return 0;
    }
  })();

  return (
    <div className="space-y-0 relative">
      {steps.map((step, i) => {
        const isDone = i <= currentStepIndex;
        const isCurrent = i === currentStepIndex;

        return (
          <div key={step.key} className="flex gap-4">
            <div className="flex flex-col items-center">
              <div
                className={cn(
                  'h-9 w-9 rounded-full flex items-center justify-center shrink-0 border-4 border-white dark:border-background transition-all duration-300 relative z-10',
                  isDone
                    ? 'bg-brand-primary text-white shadow-md shadow-brand-primary/20'
                    : 'bg-gray-100 dark:bg-muted text-gray-400'
                )}
              >
                {isDone ? <Check className="h-4 w-4" /> : <step.icon className="h-4 w-4" />}
              </div>
              {i < steps.length - 1 && (
                <div
                  className={cn(
                    'w-0.5 h-10 -my-1 relative z-0',
                    isDone && i < currentStepIndex
                      ? 'bg-brand-primary/30'
                      : 'bg-gray-100 dark:bg-gray-800'
                  )}
                />
              )}
            </div>
            <div className="pt-1.5 pb-6">
              <p
                className={cn(
                  'text-sm font-bold',
                  isDone ? 'text-gray-900 dark:text-gray-100' : 'text-gray-400'
                )}
              >
                {step.label}
              </p>
              {isCurrent && (
                <p className="text-[11px] font-bold text-brand-primary mt-0.5">
                  Currently in progress
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
