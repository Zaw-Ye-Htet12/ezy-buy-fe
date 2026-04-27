'use client';

import { Truck, Store } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { FulfillmentType } from '@/lib/types/api';

interface FulfillmentSelectorProps {
  value: FulfillmentType;
  onChange: (type: FulfillmentType) => void;
}

const OPTIONS = [
  {
    type: 'home_delivery' as FulfillmentType,
    icon: Truck,
    label: 'Home Delivery',
    description: 'Nearby areas · fee applies',
  },
  {
    type: 'click_and_collect' as FulfillmentType,
    icon: Store,
    label: 'Click & Collect',
    description: 'Free · Pick up at store',
  },
];

/**
 * Two large tappable cards for selecting fulfillment type.
 * Per the Design System, we NEVER use radio buttons for this — card buttons only.
 */
export function FulfillmentSelector({ value, onChange }: FulfillmentSelectorProps) {
  return (
    <div className="grid grid-cols-2 gap-3">
      {OPTIONS.map((option) => {
        const isSelected = value === option.type;
        return (
          <button
            key={option.type}
            type="button"
            onClick={() => onChange(option.type)}
            className={cn(
              'flex flex-col items-center gap-2 p-4 rounded-xl text-sm font-semibold border transition-all duration-200',
              isSelected
                ? 'border-brand-primary bg-brand-primary/5 text-brand-primary'
                : 'border-gray-100 dark:border-gray-800 text-gray-400 hover:border-gray-200 dark:hover:border-gray-700'
            )}
          >
            <div
              className={cn(
                'h-10 w-10 rounded-full flex items-center justify-center transition-colors',
                isSelected
                  ? 'bg-brand-primary text-white'
                  : 'bg-gray-100 dark:bg-muted text-gray-400'
              )}
            >
              <option.icon className="h-5 w-5" />
            </div>
            <span>{option.label}</span>
            <span
              className={cn(
                'text-xs font-medium',
                isSelected ? 'text-brand-primary/70' : 'text-gray-400'
              )}
            >
              {option.description}
            </span>
          </button>
        );
      })}
    </div>
  );
}
