'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, Package } from 'lucide-react';
import { BackButton } from '@/components/shared/back-button';

export default function TrackOrderPage() {
  const [orderNumber, setOrderNumber] = useState('');
  const router = useRouter();

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    if (orderNumber.trim()) {
      router.push(`/orders/track/${orderNumber.trim()}`);
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-background">
      <div className="max-w-xl mx-auto px-4 py-12">
        <BackButton />

        <div className="mt-8 text-center mb-8">
          <div className="mx-auto h-16 w-16 bg-brand-primary/10 rounded-full flex items-center justify-center mb-4">
            <Package className="h-8 w-8 text-brand-primary" />
          </div>
          <h1 className="text-2xl font-black tracking-tight text-gray-900 dark:text-gray-100">
            Track Your Order
          </h1>
          <p className="text-sm text-gray-500 mt-2">
            Enter your order number to check its current status.
          </p>
        </div>

        <Card className="p-8 rounded-2xl border-gray-100 dark:border-gray-800 shadow-sm animate-in fade-in zoom-in-95">
          <form onSubmit={handleTrack} className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="orderNumber" className="text-xs font-bold text-gray-500 uppercase tracking-widest">
                Order Number
              </label>
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <Input
                  id="orderNumber"
                  type="text"
                  placeholder="e.g. ORD-123456"
                  value={orderNumber}
                  onChange={(e) => setOrderNumber(e.target.value)}
                  className="h-14 pl-12 rounded-xl text-lg bg-gray-50 dark:bg-muted/30 border-transparent focus:border-brand-primary focus:bg-white dark:focus:bg-background transition-all"
                />
              </div>
            </div>
            
            <Button
              type="submit"
              disabled={!orderNumber.trim()}
              className="w-full h-14 rounded-xl text-base font-bold bg-brand-primary hover:bg-brand-dark text-white shadow-lg shadow-brand-primary/20 transition-all active:scale-95 disabled:opacity-50 mt-4"
            >
              Track Order
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
