'use client';

import { Check, CreditCard } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { PaymentAccount, PaymentMethod } from '@/lib/types/api';

// ─── Label mapping ──────────────────────────────────────────────────────────

const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  kbz_pay: 'KBZPay',
  wave_money: 'Wave Money',
  aya_pay: 'AYA Pay',
  cb_pay: 'CB Pay',
  bank_transfer: 'Bank Transfer',
  other: 'Other',
};

interface PaymentMethodSelectorProps {
  accounts: PaymentAccount[];
  selectedId: string | null;
  onSelect: (account: PaymentAccount) => void;
}

export function PaymentMethodSelector({
  accounts,
  selectedId,
  onSelect,
}: PaymentMethodSelectorProps) {
  return (
    <div className="space-y-3">
      {accounts.map((account) => {
        const isSelected = selectedId === account.id;
        return (
          <button
            key={account.id}
            type="button"
            onClick={() => onSelect(account)}
            className={cn(
              'w-full flex items-center gap-3 p-4 rounded-xl border transition-all duration-200 text-left',
              isSelected
                ? 'border-2 border-brand-primary bg-brand-primary/5'
                : 'border border-gray-200 dark:border-gray-800 hover:border-brand-primary hover:bg-brand-primary/5'
            )}
          >
            {/* Icon / QR Preview */}
            {account.qrCodeImageUrl ? (
              <img
                src={account.qrCodeImageUrl}
                alt={PAYMENT_LABELS[account.paymentMethod]}
                className="w-10 h-10 rounded-lg object-contain bg-white border border-gray-100"
              />
            ) : (
              <div
                className={cn(
                  'h-10 w-10 rounded-lg flex items-center justify-center shrink-0',
                  isSelected
                    ? 'bg-brand-primary text-white'
                    : 'bg-gray-100 dark:bg-muted text-gray-400'
                )}
              >
                <CreditCard className="h-5 w-5" />
              </div>
            )}

            {/* Info */}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                {PAYMENT_LABELS[account.paymentMethod]}
              </p>
              <p className="text-xs text-gray-500 truncate">
                {account.accountName} · {account.accountNumber}
              </p>
            </div>

            {/* Checkmark */}
            {isSelected && (
              <div className="h-5 w-5 rounded-full bg-brand-primary flex items-center justify-center shrink-0">
                <Check className="h-3 w-3 text-white" />
              </div>
            )}
          </button>
        );
      })}
    </div>
  );
}
