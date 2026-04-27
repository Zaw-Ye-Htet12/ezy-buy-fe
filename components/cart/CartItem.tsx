'use client';

import Image from 'next/image';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatMMK } from '@/lib/utils/format';
import { useCartStore } from '@/store/useCartStore';
import type { CartItem as CartItemType } from '@/lib/types/api';

interface CartItemProps {
  item: CartItemType;
}

export function CartItem({ item }: CartItemProps) {
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeItem = useCartStore((s) => s.removeItem);

  const lineTotal = item.unitPrice * item.quantity;

  return (
    <div className="flex gap-4 py-4 border-b border-gray-100 dark:border-gray-800 last:border-b-0">
      {/* Product Image */}
      <div className="relative h-20 w-20 rounded-xl bg-gray-50 dark:bg-muted overflow-hidden shrink-0 border border-gray-100 dark:border-gray-800">
        <Image
          src={item.productImage}
          alt={item.productName}
          fill
          className="object-cover"
          sizes="80px"
        />
      </div>

      {/* Details */}
      <div className="flex-1 min-w-0">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 line-clamp-2 mb-0.5">
          {item.productName}
        </h3>

        {/* Selected Options */}
        {item.selectedOptions.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-2">
            {item.selectedOptions.map((opt) => (
              <span
                key={opt.optionId}
                className="text-[10px] font-medium text-gray-500 bg-gray-100 dark:bg-muted dark:text-gray-400 px-1.5 py-0.5 rounded-md"
              >
                {opt.optionName}: {opt.valueLabel}
                {opt.priceDelta > 0 && ` (+${formatMMK(opt.priceDelta)})`}
              </span>
            ))}
          </div>
        )}

        {/* Price + Quantity Row */}
        <div className="flex items-center justify-between mt-2">
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              className="h-7 w-7 rounded-lg border-gray-200 dark:border-gray-700 hover:border-brand-primary hover:text-brand-primary"
              onClick={() =>
                updateQuantity(item.productId, item.selectedOptions, item.quantity - 1)
              }
              aria-label="Decrease quantity"
            >
              <Minus className="h-3 w-3" />
            </Button>
            <span className="text-sm font-bold text-gray-800 dark:text-gray-200 w-6 text-center tabular-nums">
              {item.quantity}
            </span>
            <Button
              variant="outline"
              size="icon"
              className="h-7 w-7 rounded-lg border-gray-200 dark:border-gray-700 hover:border-brand-primary hover:text-brand-primary"
              onClick={() =>
                updateQuantity(item.productId, item.selectedOptions, item.quantity + 1)
              }
              aria-label="Increase quantity"
            >
              <Plus className="h-3 w-3" />
            </Button>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-sm font-bold text-brand-primary">{formatMMK(lineTotal)}</span>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30"
              onClick={() => removeItem(item.productId, item.selectedOptions)}
              aria-label="Remove item"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
