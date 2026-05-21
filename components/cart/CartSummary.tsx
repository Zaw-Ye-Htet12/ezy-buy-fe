'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { formatMMK } from '@/lib/utils/format';
import { useCartStore } from '@/store/useCartStore';
import { cn } from '@/lib/utils';
import { ShoppingBag, ArrowRight } from 'lucide-react';
import Link from 'next/link';

interface CartSummaryProps {
  deliveryFee?: number;
  /** If true, renders a "Proceed to Checkout" button. Set false on the checkout page itself. */
  showCheckoutButton?: boolean;
}

export function CartSummary({ deliveryFee = 0, showCheckoutButton = true }: CartSummaryProps) {
  const [mounted, setMounted] = useState(false);
  const subtotal = useCartStore((s) => s.subtotal());
  const totalItems = useCartStore((s) => s.totalItems());

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="bg-white dark:bg-card rounded-2xl border border-gray-100 dark:border-gray-800 p-5 shadow-sm min-h-[200px] flex items-center justify-center">
        <div className="animate-pulse flex flex-col w-full gap-4">
          <div className="h-4 bg-gray-100 dark:bg-muted rounded w-1/3" />
          <div className="h-20 bg-gray-100 dark:bg-muted rounded" />
          <div className="h-10 bg-gray-100 dark:bg-muted rounded" />
        </div>
      </div>
    );
  }

  const total = subtotal + deliveryFee;

  return (
    <div className="bg-white dark:bg-card rounded-2xl border border-gray-100 dark:border-gray-800 p-5 shadow-sm">
      <h2 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-4 flex items-center justify-between">
        <span>Order Summary</span>
        <span className="text-[10px]">{totalItems} ITEMS</span>
      </h2>

      <div className="space-y-2.5 bg-gray-50 dark:bg-muted/30 p-4 rounded-xl mb-6">
        <div className="flex justify-between text-xs">
          <span className="text-gray-500 font-medium">Subtotal</span>
          <span className="font-bold text-gray-900 dark:text-gray-100">{formatMMK(subtotal)}</span>
        </div>
        <div className="flex justify-between text-xs">
          <span className="text-gray-500 font-medium">Delivery Fee</span>
          <span className="font-bold text-emerald-500">
            {deliveryFee === 0 ? 'FREE' : formatMMK(deliveryFee)}
          </span>
        </div>
        <Separator className="my-1.5" />
        <div className="flex justify-between items-center">
          <span className="text-sm font-bold text-gray-900 dark:text-gray-100">Total</span>
          <span className="text-lg font-bold text-brand-primary">{formatMMK(total)}</span>
        </div>
      </div>

      {showCheckoutButton && (
        <Link
          href="/checkout"
          className={cn(
            "w-full h-12 rounded-xl text-sm font-bold bg-brand-primary hover:bg-brand-dark text-white shadow-sm inline-flex items-center justify-center gap-2",
            totalItems === 0 && "pointer-events-none opacity-50"
          )}
        >
          <ShoppingBag className="h-4 w-4" />
          Proceed to Checkout
          <ArrowRight className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}
