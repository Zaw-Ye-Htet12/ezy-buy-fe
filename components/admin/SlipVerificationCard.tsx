'use client';

import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { formatMMK } from '@/lib/utils/format';
import { CheckCircle, XCircle, Clock, ZoomIn, Loader2 } from 'lucide-react';
import type { AdminOrderDetail } from '@/lib/types/api';
import { useApprovePayment, useRejectPayment } from '@/lib/api/hooks';

interface SlipVerificationCardProps {
  order: AdminOrderDetail;
}

export function SlipVerificationCard({ order }: SlipVerificationCardProps) {
  const approvePayment = useApprovePayment();
  const rejectPayment = useRejectPayment();

  const handleAction = async (action: 'approve' | 'reject') => {
    try {
      if (action === 'approve') {
        await approvePayment.mutateAsync(order.id);
      } else {
        await rejectPayment.mutateAsync({ id: order.id, reason: 'Payment rejected by admin' });
      }
    } catch {
      // Errors handled globally
    }
  };

  const isPending = approvePayment.isPending || rejectPayment.isPending;

  return (
    <Card className="p-5 shadow-sm border-gray-100 dark:border-gray-800 rounded-2xl">
      <div className="flex flex-col md:flex-row gap-6">
        
        {/* Left: Image preview */}
        <div className="relative group shrink-0 w-full md:w-48 h-64 bg-gray-50 dark:bg-muted border border-gray-100 dark:border-gray-800 rounded-xl overflow-hidden cursor-pointer" onClick={() => window.open(order.paymentSlipUrl, '_blank')}>
           {order.paymentSlipUrl ? (
             <>
               <img src={order.paymentSlipUrl} alt="Payment Slip" className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
               <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white">
                 <ZoomIn className="h-6 w-6 mb-2" />
                 <span className="text-xs font-bold uppercase tracking-widest">Click to Enlarge</span>
               </div>
             </>
           ) : (
             <div className="flex items-center justify-center h-full text-xs text-gray-400 font-medium">No Slip Uploaded</div>
           )}
        </div>

        {/* Right: Info and Actions */}
        <div className="flex-1 flex flex-col min-w-0">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-1">Order Ref</p>
              <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">{order.orderNumber}</h3>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-1">Total Amount</p>
              <p className="text-lg font-bold text-brand-primary">{formatMMK(order.totalAmount)}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-6 bg-gray-50 dark:bg-muted/30 p-4 rounded-xl">
             <div>
                <p className="text-xs text-gray-500 font-medium mb-1">Customer</p>
                <p className="text-sm font-semibold">{order.customer?.fullName || order.customer?.id}</p>
             </div>
             <div>
                <p className="text-xs text-gray-500 font-medium mb-1">Method</p>
                <p className="text-sm font-semibold capitalize">{order.paymentMethod?.replace(/_/g, ' ') || 'Unknown'}</p>
             </div>
             <div>
                <p className="text-xs text-gray-500 font-medium mb-1">Uploaded On</p>
                <p className="text-sm font-semibold text-gray-600 dark:text-gray-300">
                  {new Date(order.createdAt).toLocaleDateString('en-US', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                </p>
             </div>
             {order.transactionRef && (
                 <div>
                    <p className="text-xs text-gray-500 font-medium mb-1">Txn Ref</p>
                    <p className="text-sm font-bold font-mono">{order.transactionRef}</p>
                 </div>
             )}
          </div>

          {/* Actions */}
          {order.status === 'pending_payment_verification' ? (
             <div className="mt-auto flex gap-3">
               <Button 
                variant="outline" 
                className="flex-1 border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700 dark:border-red-900/50 dark:hover:bg-red-950/40 font-bold"
                onClick={() => handleAction('reject')}
                disabled={isPending}
               >
                 {isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <XCircle className="h-4 w-4 mr-2" />}
                 Reject
               </Button>
               <Button 
                 className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white font-bold"
                 onClick={() => handleAction('approve')}
                 disabled={isPending}
               >
                 {isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <CheckCircle className="h-4 w-4 mr-2" />}
                 Approve
               </Button>
             </div>
          ) : (
            <div className="mt-auto">
               <Badge className={
                 order.status === 'cancelled' || order.status === 'pending'
                   ? 'bg-red-100 text-red-700 pointer-events-none'
                   : 'bg-emerald-100 text-emerald-700 pointer-events-none'
               }>
                 Status: {order.status.replace(/_/g, ' ').toUpperCase()}
               </Badge>
            </div>
          )}

        </div>
      </div>
    </Card>
  );
}
