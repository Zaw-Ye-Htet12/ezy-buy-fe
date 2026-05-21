'use client';

import { useTrackOrder } from '@/lib/api/hooks';
import { useParams, useRouter } from 'next/navigation';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { OrderStatusTracker } from '@/components/orders/OrderStatusTracker';
import { OrderStatusBadge } from '@/components/orders/OrderStatusBadge';
import { formatMMK, formatDate } from '@/lib/utils/format';
import { cn } from '@/lib/utils';
import {
  Package,
  ChevronLeft,
  RefreshCcw,
  MapPin,
  Clock,
  Phone,
  Info,
  QrCode,
  Store
} from 'lucide-react';
import Image from 'next/image';
import { EmptyState } from '@/components/shared/EmptyState';
import { Skeleton } from '@/components/ui/skeleton';


export default function OrderTrackingPage() {
  const params = useParams();
  const router = useRouter();
  const orderNumber = params?.orderNumber as string | undefined;

  const { data: order, isLoading, error, refetch, isRefetching } = useTrackOrder(orderNumber);

  if (isLoading) {
    return <OrderTrackingSkeleton />;
  }

  if (error || !order) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <EmptyState
          icon={Package}
          title="Order Not Found"
          description={`We couldn't find any order with number #${orderNumber}. Please check the number and try again.`}
          actionLabel="Go to Products"
          actionHref="/"
        />
        <div className="mt-8 flex justify-center">
          <Button variant="ghost" onClick={() => router.back()} className="text-gray-500">
            <ChevronLeft className="h-4 w-4 mr-2" /> Back
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-background pb-20">
      <div className="max-w-3xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <Button variant="ghost" onClick={() => router.back()} className="p-0 hover:bg-transparent">
            <ChevronLeft className="h-5 w-5 mr-1" />
            <span className="font-semibold">Tracking</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isRefetching}
            className="rounded-full h-9 border-gray-100"
          >
            <RefreshCcw className={cn("h-4 w-4 mr-2", isRefetching && "animate-spin")} />
            Refresh
          </Button>
        </div>

        {/* Order Title & Summary */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-2xl font-black tracking-tight text-gray-900">
              #{order.orderNumber}
            </h1>
            <OrderStatusBadge status={order.status} />
          </div>
          <p className="text-sm text-gray-500 font-medium">
            Placed on {formatDate(order.createdAt)}
          </p>
        </div>

        <div className="grid gap-6">
          {/* Status Tracker */}
          <Card className="p-6 rounded-2xl shadow-sm border-gray-100 overflow-hidden relative">
            <div className="absolute top-0 right-0 p-4">
              <Info className="h-4 w-4 text-gray-300" />
            </div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-6">
              Delivery Progress
            </h3>
            <OrderStatusTracker status={order.status} fulfillmentType={order.fulfillmentType} />
          </Card>

          {/* Fulfillment Details */}
          <Card className="p-6 rounded-2xl shadow-sm border-gray-100">
            <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-4">
              Fulfillment Info
            </h3>
            <div className="space-y-4">
              <div className="flex items-start gap-4">
                <div className="h-10 w-10 rounded-xl bg-brand-primary/5 flex items-center justify-center shrink-0">
                  {order.fulfillmentType === 'home_delivery' ? (
                    <MapPin className="h-5 w-5 text-brand-primary" />
                  ) : (
                    <Store className="h-5 w-5 text-brand-primary" />
                  )}
                </div>
                <div>
                  <p className="text-sm font-bold text-gray-900">
                    {order.fulfillmentType === 'home_delivery' ? 'Delivery Address' : 'Pickup Location'}
                  </p>
                  <p className="text-sm text-gray-500 leading-relaxed mt-0.5">
                    {order.fulfillmentType === 'home_delivery'
                      ? order.address?.fullAddress || 'N/A'
                      : 'EzyBuy Main Branch · Downtown Yangon'}
                  </p>
                </div>
              </div>

              {order.fulfillmentType === 'click_and_collect' && order.status === 'ready' && (
                <div className="mt-4 p-4 bg-brand-primary/5 rounded-xl border border-brand-primary/10 flex flex-col items-center animate-in fade-in zoom-in-95">
                  <QrCode className="h-12 w-12 text-brand-primary mb-2" />
                  <p className="text-xs font-bold text-brand-primary uppercase">Ready for Pickup</p>
                  <p className="text-[11px] text-brand-primary/70 mt-1 text-center">
                    Show this screen to our staff at the collection counter.
                  </p>
                </div>
              )}
            </div>
          </Card>

          {/* Order Items */}
          <Card className="p-6 rounded-2xl shadow-sm border-gray-100">
            <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-4">
              Order Summary
            </h3>
            <div className="space-y-4">
              {order.items.map((item) => (
                <div key={item.id} className="flex gap-4">
                  <div className="h-12 w-12 rounded-lg bg-gray-50 flex items-center justify-center shrink-0 border border-gray-100">
                    <Package className="h-6 w-6 text-gray-300" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-gray-900 truncate">{item.productName}</p>
                    <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                  </div>
                  <p className="text-sm font-bold text-gray-900">{formatMMK(item.totalPrice)}</p>
                </div>
              ))}

              <div className="pt-4 border-t border-dashed border-gray-100 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Subtotal</span>
                  <span className="font-medium">{formatMMK(order.subtotal)}</span>
                </div>
                {order.deliveryFee > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Delivery Fee</span>
                    <span className="font-medium">{formatMMK(order.deliveryFee)}</span>
                  </div>
                )}
                <div className="flex justify-between text-lg font-black pt-2 text-brand-primary">
                  <span>Total</span>
                  <span>{formatMMK(order.totalAmount)}</span>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

function OrderTrackingSkeleton() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-8">
        <Skeleton className="h-8 w-24 rounded-lg" />
        <Skeleton className="h-8 w-24 rounded-full" />
      </div>
      <div className="space-y-6">
        <Skeleton className="h-40 w-full rounded-2xl" />
        <Skeleton className="h-32 w-full rounded-2xl" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    </div>
  );
}

