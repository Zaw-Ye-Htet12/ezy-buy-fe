'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, Loader2 } from 'lucide-react';
import { useAdminOrders } from '@/lib/api/hooks';
import { SlipVerificationCard } from '@/components/admin/SlipVerificationCard';

export default function AdminPaymentsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  
  // We want to fetch orders that are specifically in the payment_verifying status
  // since this is a queue. We'll pass the status parameter to the hook.
  const { data, isLoading, isError } = useAdminOrders({ 
    page: 1, 
    limit: 50, 
    status: 'payment_verifying' 
  });

  const ordersToVerify = data?.data || [];

  // Simple client-side search filter
  const filteredOrders = ordersToVerify.filter(
    (order) => order.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) || 
               order.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-gray-100">Slip Verification Queue</h1>
          <p className="text-sm text-gray-500 mt-0.5">Review and approve customer bank transfers securely.</p>
        </div>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
        <Input 
          placeholder="Search by order ID…" 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-9 h-11 rounded-xl bg-white dark:bg-card border-gray-200 dark:border-gray-800 text-sm font-medium focus-visible:ring-brand-primary focus-visible:border-brand-primary" 
        />
      </div>

      {isLoading ? (
        <div className="flex justify-center p-12">
          <Loader2 className="h-8 w-8 animate-spin text-brand-primary" />
        </div>
      ) : isError ? (
        <Card className="p-8 text-center text-red-500 font-medium">
          Failed to load the verification queue.
        </Card>
      ) : filteredOrders.length === 0 ? (
        <Card className="p-16 text-center border-dashed bg-gray-50 dark:bg-muted/30 flex flex-col items-center justify-center">
          <div className="h-16 w-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-4">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">You're all caught up!</h3>
          <p className="text-sm text-gray-500">There are no pending payment verification tasks.</p>
        </Card>
      ) : (
        <div className="grid gap-6">
          <div className="text-sm font-bold text-gray-500 uppercase tracking-widest pl-1">
            {filteredOrders.length} Pending Tasks
          </div>
          {filteredOrders.map(order => (
             <SlipVerificationCard key={order.id} order={order} />
          ))}
        </div>
      )}
    </div>
  );
}

// Temporary internal component until I add it to lucide imports above if it's missing
import { CheckCircle2 } from 'lucide-react';
