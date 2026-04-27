'use client';

import { useCartStore } from '@/store/useCartStore';
import { CartItem } from '@/components/cart/CartItem';
import { CartSummary } from '@/components/cart/CartSummary';
import { EmptyState } from '@/components/shared/EmptyState';
import { BackButton } from '@/components/shared/back-button';
import { Button } from '@/components/ui/button';
import { Trash2, ShoppingCart } from 'lucide-react';

export default function CartPage() {
  const items = useCartStore((s) => s.items);
  const clearCart = useCartStore((s) => s.clearCart);

  const isEmpty = items.length === 0;

  return (
    <div className="min-h-screen bg-white dark:bg-background">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <BackButton />

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 mt-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-gray-100">
              Shopping Cart
            </h1>
            <p className="text-sm text-gray-500 font-medium mt-1">
              {isEmpty
                ? 'Your cart is empty.'
                : `You have ${items.length} item${items.length > 1 ? 's' : ''} in your cart.`}
            </p>
          </div>
          {!isEmpty && (
            <Button
              variant="ghost"
              size="sm"
              className="text-xs text-gray-400 hover:text-red-500 self-start md:self-auto"
              onClick={clearCart}
            >
              <Trash2 className="h-3.5 w-3.5 mr-1.5" />
              Clear Cart
            </Button>
          )}
        </div>

        {isEmpty ? (
          <EmptyState
            icon={ShoppingCart}
            title="Your cart is empty"
            description="Looks like you haven't added any items yet. Browse our products and find something you love."
            actionLabel="Browse Products"
            actionHref="/products"
          />
        ) : (
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Cart Items */}
            <div className="lg:col-span-2">
              <div className="bg-white dark:bg-card rounded-2xl border border-gray-100 dark:border-gray-800 p-5 shadow-sm">
                {items.map((item) => (
                  <CartItem
                    key={`${item.productId}-${item.selectedOptions.map((o) => o.valueId).join('-')}`}
                    item={item}
                  />
                ))}
              </div>
            </div>

            {/* Summary Sidebar */}
            <div className="lg:sticky lg:top-20 self-start">
              <CartSummary />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
