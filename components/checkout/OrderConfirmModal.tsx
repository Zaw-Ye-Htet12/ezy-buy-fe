'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { CheckCircle2, QrCode, ArrowRight, ShoppingBag } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { formatMMK, getOrderStatusConfig } from '@/lib/utils/format';
import { cn } from '@/lib/utils';
import type { Order } from '@/lib/types/api';
import Link from 'next/link';
import { useOrderQrCode } from '@/lib/api/hooks/useOrders';
import { Loader2 } from 'lucide-react';

interface OrderConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: Order | null;
}

export function OrderConfirmModal({ isOpen, onClose, order }: OrderConfirmModalProps) {
  const router = useRouter();
  const { data: qrData, isLoading: isLoadingQr } = useOrderQrCode(order?.id, isOpen && order?.fulfillmentType === 'click_and_collect');

  if (!order) return null;

  const statusConfig = getOrderStatusConfig(order.status);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md rounded-2xl">
        <div className="flex flex-col items-center text-center py-4">
          <div className="h-16 w-16 rounded-full bg-green-50 flex items-center justify-center mb-4">
            <CheckCircle2 className="h-10 w-10 text-green-500" />
          </div>
          
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-gray-900">
              Order Received!
            </DialogTitle>
          </DialogHeader>
          
          <p className="text-sm text-gray-500 mt-2">
            Your order has been successfully placed and is pending payment verification.
          </p>

          <div className="mt-6 w-full space-y-4">
            <div className="bg-gray-50 rounded-2xl p-6 border border-gray-100">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                Order Number
              </p>
              <p className="text-3xl font-black text-brand-primary tracking-tight">
                #{order.orderNumber}
              </p>
              
              <div className="mt-4 flex items-center justify-center gap-2">
                <div className={cn("px-3 py-1 rounded-full text-xs font-bold", statusConfig.bgColor, statusConfig.color)}>
                  {statusConfig.label}
                </div>
              </div>
            </div>

            {order.fulfillmentType === 'click_and_collect' && (
              <div className="bg-brand-primary/5 rounded-2xl p-6 border border-brand-primary/10 flex flex-col items-center">
                <QrCode className="h-12 w-12 text-brand-primary mb-3" />
                <p className="text-xs font-bold text-brand-primary uppercase">Pickup QR Code</p>
                <p className="text-[11px] text-brand-primary/70 mt-1 text-center">
                  Show this at the counter when your order is ready.
                </p>
                <div className="mt-4 h-32 w-32 bg-white rounded-xl border border-brand-primary/20 flex items-center justify-center overflow-hidden">
                  {isLoadingQr ? (
                    <Loader2 className="h-6 w-6 animate-spin text-brand-primary" />
                  ) : qrData?.qrCodeUrl ? (
                    <img
                      src={qrData.qrCodeUrl}
                      alt="Order QR Code"
                      className="h-full w-full object-contain p-2"
                    />
                  ) : (
                    <p className="text-[10px] text-gray-400">QR Code not available</p>
                  )}
                </div>
              </div>
            )}

            <div className="space-y-3 pt-4">
              <Link href={`/orders/track/${order.orderNumber}`} className="block">
                <Button className="w-full h-12 bg-brand-primary hover:bg-brand-dark text-white rounded-xl font-bold">
                  Track Order Status <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </Link>
              
              <Button 
                variant="outline" 
                className="w-full h-12 rounded-xl font-bold text-gray-600"
                onClick={() => {
                  onClose();
                  router.push('/');
                }}
              >
                Order More Items <ShoppingBag className="h-4 w-4 ml-2" />
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
