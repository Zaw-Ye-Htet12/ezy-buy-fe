import { Truck, Store, Lock } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { FulfillmentType } from '@/lib/types/api';

interface FulfillmentSelectorProps {
  value: FulfillmentType;
  onChange: (type: FulfillmentType) => void;
  isAuthenticated?: boolean;
}

const OPTIONS = [
  {
    type: 'home_delivery' as FulfillmentType,
    icon: Truck,
    label: 'Home Delivery',
    description: 'Nearby areas · fee applies',
    requiresAuth: true,
  },
  {
    type: 'click_and_collect' as FulfillmentType,
    icon: Store,
    label: 'Click & Collect',
    description: 'Free · Pick up at store',
    requiresAuth: false,
  },
];

/**
 * Two large tappable cards for selecting fulfillment type.
 * Per the Design System, we NEVER use radio buttons for this — card buttons only.
 */
export function FulfillmentSelector({
  value,
  onChange,
  isAuthenticated = false,
}: FulfillmentSelectorProps) {
  return (
    <div className="grid grid-cols-2 gap-3">
      {OPTIONS.map((option) => {
        const isSelected = value === option.type;
        const isLocked = option.requiresAuth && !isAuthenticated;

        return (
          <button
            key={option.type}
            type="button"
            onClick={() => {
              // Note: BRD says tapping locked card shows inline prompt,
              // but we still let them "select" it so the prompt shows up in the parent.
              onChange(option.type);
            }}
            className={cn(
              'flex flex-col items-center gap-2 p-4 rounded-xl text-sm font-semibold border transition-all duration-200 relative',
              isSelected
                ? 'border-brand-primary bg-brand-primary/5 text-brand-primary'
                : 'border-gray-100 dark:border-gray-800 text-gray-400 hover:border-gray-200 dark:hover:border-gray-700'
            )}
          >
            {isLocked && (
              <div className="absolute top-2 right-2 h-5 w-5 rounded-full bg-gray-100 flex items-center justify-center">
                <Lock className="h-3 w-3 text-gray-400" />
              </div>
            )}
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
