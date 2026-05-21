import { Wallet, CreditCard, Lock, Banknote } from 'lucide-react';
import { cn } from '@/lib/utils';

export type PaymentOption = 'pay_at_counter' | 'pay_now' | 'cash_on_delivery';

interface PaymentOptionSelectorProps {
  value: PaymentOption;
  onChange: (option: PaymentOption) => void;
  isAuthenticated?: boolean;
  fulfillmentType?: 'click_and_collect' | 'home_delivery';
}

const getOptions = (fulfillmentType: 'click_and_collect' | 'home_delivery') => {
  if (fulfillmentType === 'home_delivery') {
    return [
      {
        id: 'cash_on_delivery' as PaymentOption,
        icon: Banknote,
        label: 'Cash on Delivery',
        description: 'Pay when order arrives',
        requiresAuth: false,
      },
      {
        id: 'pay_now' as PaymentOption,
        icon: CreditCard,
        label: 'Pay Now',
        description: 'Mobile banking slip',
        requiresAuth: true,
      },
    ];
  }

  return [
    {
      id: 'pay_at_counter' as PaymentOption,
      icon: Wallet,
      label: 'Pay at Counter',
      description: 'Cash or QR at store',
      requiresAuth: false,
    },
    {
      id: 'pay_now' as PaymentOption,
      icon: CreditCard,
      label: 'Pay Now',
      description: 'Mobile banking slip',
      requiresAuth: true,
    },
  ];
};

export function PaymentOptionSelector({
  value,
  onChange,
  isAuthenticated = false,
  fulfillmentType = 'click_and_collect',
}: PaymentOptionSelectorProps) {
  const options = getOptions(fulfillmentType);

  return (
    <div className="grid grid-cols-2 gap-3">
      {options.map((option) => {
        const isSelected = value === option.id;
        const isLocked = option.requiresAuth && !isAuthenticated;

        return (
          <button
            key={option.id}
            type="button"
            onClick={() => {
              if (!isLocked) onChange(option.id);
            }}
            className={cn(
              'flex flex-col items-center gap-2 p-4 rounded-xl text-sm font-semibold border transition-all duration-200 relative',
              isSelected
                ? 'border-brand-primary bg-brand-primary/5 text-brand-primary'
                : 'border-gray-100 dark:border-gray-800 text-gray-400 hover:border-gray-200 dark:hover:border-gray-700',
              isLocked && 'opacity-60 cursor-not-allowed'
            )}
          >
            {isLocked && (
              <div className="absolute top-2 right-2 h-5 w-5 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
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
