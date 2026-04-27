'use client';

import { MapPin, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Address } from '@/lib/types/api';

interface AddressCardProps {
  address: Address;
  isSelected: boolean;
  onSelect: (id: string) => void;
}

export function AddressCard({ address, isSelected, onSelect }: AddressCardProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect(address.id)}
      className={cn(
        'w-full flex items-start gap-3 p-4 rounded-xl border transition-all duration-200 text-left',
        isSelected
          ? 'border-2 border-brand-primary bg-brand-primary/5'
          : 'border border-gray-200 dark:border-gray-800 hover:border-brand-primary hover:bg-brand-primary/5'
      )}
    >
      <div
        className={cn(
          'h-9 w-9 rounded-lg flex items-center justify-center shrink-0 transition-colors',
          isSelected
            ? 'bg-brand-primary text-white'
            : 'bg-gray-100 dark:bg-muted text-gray-400'
        )}
      >
        <MapPin className="h-4 w-4" />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">{address.label}</p>
          {address.isDefault && (
            <span className="text-[10px] font-bold text-brand-primary bg-brand-primary/10 px-1.5 py-0.5 rounded-md">
              Default
            </span>
          )}
        </div>
        <p className="text-xs text-gray-500 leading-relaxed">
          {address.fullAddress}, {address.township}, {address.city}
        </p>
        <p className="text-xs text-gray-400 mt-1">{address.phone}</p>
      </div>

      {isSelected && (
        <div className="h-5 w-5 rounded-full bg-brand-primary flex items-center justify-center shrink-0 mt-1">
          <Check className="h-3 w-3 text-white" />
        </div>
      )}
    </button>
  );
}
