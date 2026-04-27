'use client';

import { use, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  Package,
  Truck,
  Store,
  Upload,
  Loader2,
  Clock,
  AlertTriangle,
  RefreshCw,
} from 'lucide-react';
import { BackButton } from '@/components/shared/back-button';
import { formatMMK } from '@/lib/utils/format';
import {
  useMyOrder,
  useUploadPaymentSlip,
  useCancelOrder,
  useOrderQrCode,
} from '@/lib/api/hooks';
import { OrderStatusBadge } from '@/components/orders/OrderStatusBadge';
import { OrderStatusTracker } from '@/components/orders/OrderStatusTracker';
import { SlipUploadArea } from '@/components/checkout/SlipUploadArea';
import { CancelOrderDialog } from '@/components/orders/CancelOrderDialog';
import Image from 'next/image';
import type { OrderItem as OrderItemType } from '@/lib/types/api';

export default function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  // Unwrap the Promise per Next.js 15 app dir pattern (or React 19)
  const resolvedParams = use(params);
  const id = resolvedParams.id;

  // ── Dev Mock Controller State ─────────────────────────────────────────
  const [mockState, setMockState] = useState({
    fulfillmentType: 'click_and_collect',
    status: 'pending',
    paymentScenario: 'unpaid', // 'unpaid', 'verifying', 'rejected'
  });

  const mockOrder = {
    id: id,
    orderNumber: `ORD-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-001`,
    userId: 'user-1',
    fulfillmentType: mockState.fulfillmentType,
    status: mockState.status,
    subtotal: 45000,
    deliveryFee: mockState.fulfillmentType === 'home_delivery' ? 2500 : 0,
    totalAmount: mockState.fulfillmentType === 'home_delivery' ? 47500 : 45000,
    specialInstructions: 'Please pack carefully.',
    estimatedReadyTime: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    paymentMethod: 'kbz_pay',
    rejectionReason: mockState.paymentScenario === 'rejected' ? 'Blurry screenshot. Cannot verify transaction ID.' : null,
    paymentSlipUrl: mockState.paymentScenario !== 'unpaid' ? 'https://via.placeholder.com/150' : null,
    items: [
      {
        id: 'item-1',
        orderId: id,
        productId: 'prod-1',
        productName: 'Premium Wireless Headphones',
        unitPrice: 45000,
        quantity: 1,
        selectedOptions: [{ optionId: 'opt-1', valueId: 'val-1', valueLabel: 'Black' }],
        itemTotal: 45000,
      }
    ],
    address: mockState.fulfillmentType === 'home_delivery' ? { fullAddress: '123 Test St, Yangon' } : null,
  };

  const order = mockOrder as any;
  const isLoading = false;
  const isError = false;
  const error: Error | null = null;

  // Mock mutations
  const uploadSlip = { mutateAsync: async (vars: any) => {}, isPending: false, isError: false, error: null };
  const cancelOrder = { mutateAsync: async (id: string) => {}, isPending: false, isError: false, error: null };

  // ── QR Code for Click & Collect (G2) ──────────────────────────────────
  const isClickAndCollect = order?.fulfillmentType === 'click_and_collect';
  const showQrCode = isClickAndCollect && order?.status !== 'cancelled' && order?.status !== 'pending';
  const qrCodeData = { qrCodeUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=MockQRCode' };
  const isLoadingQr = false;

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-brand-primary" />
      </div>
    );
  }

  if (isError || !order) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center">
        <p className="text-red-500 font-semibold mb-4">
          {(error as Error | null)?.message || 'Could not load order details.'}
        </p>
        <Button variant="outline" onClick={() => router.push('/orders')}>
          Return to Orders
        </Button>
      </div>
    );
  }

  // ── Derived State ─────────────────────────────────────────────────────

  // G3: Cancel is allowed only in pending or pending_payment_verification
  const canCancel =
    order.status === 'pending' || order.status === 'pending_payment_verification';

  // G4: Detect payment rejection scenario
  const isPaymentRejected =
    order.rejectionReason !== undefined &&
    order.rejectionReason !== null &&
    order.rejectionReason !== '';

  // Determine if slip re-upload should be shown (rejected or pending without slip)
  const showSlipUpload =
    (order.status === 'pending' && !order.paymentSlipUrl) || isPaymentRejected;

  // ── Handlers ────────────────────────────────────────────────────────────

  const handleSlipUpload = async (file: File | null) => {
    if (!file) return;
    try {
      await uploadSlip.mutateAsync({ orderId: id, file });
    } catch {
      // Error is handled globally by mutation error state or toaster
    }
  };

  const handleCancelOrder = async () => {
    try {
      await cancelOrder.mutateAsync(id);
    } catch {
      // Error handled by mutation error state
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-background pb-12">
      {/* ── Dev Switcher (Visible only during mockup testing) ── */}
      <div className="bg-slate-900 text-slate-300 p-4 sticky top-0 z-50 text-xs flex flex-wrap gap-x-6 gap-y-3">
        <div className="flex items-center gap-2">
          <strong className="text-white">Method:</strong>
          <select 
            className="bg-slate-800 border-slate-700 rounded px-2 py-1 text-white"
            value={mockState.fulfillmentType}
            onChange={(e) => setMockState(s => ({ ...s, fulfillmentType: e.target.value }))}
          >
            <option value="click_and_collect">Click & Collect</option>
            <option value="home_delivery">Home Delivery</option>
          </select>
        </div>
        <div className="flex items-center gap-2">
          <strong className="text-white">Status:</strong>
          <select 
            className="bg-slate-800 border-slate-700 rounded px-2 py-1 text-white"
            value={mockState.status}
            onChange={(e) => setMockState(s => ({ ...s, status: e.target.value }))}
          >
            <option value="pending">Pending</option>
            <option value="pending_payment_verification">Pending Verification</option>
            <option value="confirmed">Confirmed</option>
            <option value="preparing">Preparing</option>
            <option value="ready">Ready (Pickup)</option>
            <option value="out_for_delivery">Out for Delivery</option>
            <option value="delivered">Completed / Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
        <div className="flex items-center gap-2">
          <strong className="text-white">Payment:</strong>
          <select 
            className="bg-slate-800 border-slate-700 rounded px-2 py-1 text-white"
            value={mockState.paymentScenario}
            onChange={(e) => setMockState(s => ({ ...s, paymentScenario: e.target.value }))}
          >
            <option value="unpaid">No Slip Uploaded</option>
            <option value="verifying">Slip Uploaded (Verifying)</option>
            <option value="rejected">Slip Rejected</option>
          </select>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <BackButton />

        {/* ── Header ─────────────────────────────────────────────────────── */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 mt-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-gray-100">
              {order.orderNumber}
            </h1>
            <p className="text-sm text-gray-500 font-medium mt-1">
              Placed on {new Date(order.createdAt).toLocaleDateString('en-US', {
                month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit'
              })}
            </p>
          </div>
          <OrderStatusBadge status={order.status} className="px-3 py-1.5 text-xs" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-8">
          {/* ── Left Column: Tracker & Items ─────────────────────────────── */}
          <div className="md:col-span-3 space-y-8">
            {/* Status Banner */}
            <Card className="p-6 shadow-sm border-brand-primary/10 bg-brand-primary/5 rounded-2xl overflow-hidden relative">
              <div className="absolute top-0 right-0 p-4 opacity-10">
                <Package className="h-16 w-16" />
              </div>
              <p className="text-xs font-bold text-brand-primary uppercase tracking-widest mb-1">
                Current Status
              </p>
              <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 capitalize">
                {order.status.replace(/_/g, ' ')}
              </h2>
              {/* G8: Estimated Ready Time */}
              {order.estimatedReadyTime && (
                <div className="flex items-center gap-2 mt-2">
                  <Clock className="h-3.5 w-3.5 text-brand-primary" />
                  <p className="text-xs text-brand-primary font-semibold">
                    Estimated ready: {new Date(order.estimatedReadyTime).toLocaleString('en-US', {
                      month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit'
                    })}
                  </p>
                </div>
              )}
            </Card>

            {/* Tracking Timeline */}
            <div className="px-1">
              <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-6 flex items-center gap-2">
                Order Progress
                <div className="h-px flex-1 bg-gray-100 dark:bg-gray-800" />
              </h3>
              <OrderStatusTracker status={order.status} fulfillmentType={order.fulfillmentType} />
            </div>

            {/* Items */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-4">
                Ordered Items ({order.items.length})
              </h3>
              <div className="space-y-3">
                {order.items.map((item: OrderItemType) => (
                  <div
                    key={item.id}
                    className="flex gap-4 p-4 items-center rounded-xl border border-gray-100 dark:border-gray-800"
                  >
                    <div className="h-16 w-16 rounded-xl bg-gray-50 dark:bg-muted overflow-hidden shrink-0 border border-gray-100 dark:border-gray-800">
                      <div className="w-full h-full bg-gray-100 dark:bg-muted flex items-center justify-center">
                        <Package className="h-6 w-6 text-gray-300" />
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold truncate text-gray-900 dark:text-gray-100">
                        {item.productName || 'Unknown Product'}
                      </p>
                      {item.selectedOptions.length > 0 && (
                         <p className="text-[10px] text-gray-400 mt-0.5">
                           {item.selectedOptions.map((o) => o.valueLabel).join(', ')}
                         </p>
                      )}
                      <p className="text-xs font-bold text-brand-primary mt-1">
                        {formatMMK(item.unitPrice)} <span className="text-gray-400 mx-1">×</span> {item.quantity}
                      </p>
                    </div>
                    <span className="text-sm font-bold text-gray-900 dark:text-gray-100">
                      {formatMMK(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ── Right Column: Payment & Summary ──────────────────────────── */}
          <div className="md:col-span-2 space-y-6">

            {/* G2: QR Code for Click & Collect */}
            {showQrCode && (
              <Card className="p-5 shadow-sm border-brand-primary/10 bg-brand-primary/5 rounded-2xl">
                <h3 className="text-xs font-bold uppercase tracking-widest text-brand-primary mb-4 flex items-center gap-2">
                  <Store className="h-3.5 w-3.5" />
                  Pickup QR Code
                </h3>
                {isLoadingQr ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="h-5 w-5 animate-spin text-brand-primary" />
                  </div>
                ) : qrCodeData?.qrCodeUrl ? (
                  <div className="flex flex-col items-center">
                    <div className="bg-white p-3 rounded-xl shadow-sm border border-gray-100">
                      <img
                        src={qrCodeData.qrCodeUrl}
                        alt="Pickup QR Code"
                        className="h-40 w-40 object-contain"
                      />
                    </div>
                    <p className="text-[11px] text-gray-500 font-medium mt-3 text-center leading-relaxed">
                      Show this QR code at the store when collecting your order.
                    </p>
                  </div>
                ) : (
                  <p className="text-xs text-gray-400 text-center py-4">
                    QR code will be available once your order is confirmed.
                  </p>
                )}
              </Card>
            )}

            {/* G4: Payment Rejection Alert */}
            {isPaymentRejected && (
              <Card className="p-5 border-2 border-dashed border-red-300 dark:border-red-800 bg-red-50/50 dark:bg-red-950/10 rounded-2xl">
                <div className="flex items-start gap-3 mb-4">
                  <div className="h-10 w-10 rounded-xl bg-red-100 dark:bg-red-950/30 flex items-center justify-center shrink-0">
                    <AlertTriangle className="h-5 w-5 text-red-500" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-red-700 dark:text-red-400">
                      Payment Slip Rejected
                    </h3>
                    <p className="text-xs text-red-600/80 dark:text-red-400/70 font-medium mt-0.5">
                      Your payment slip was rejected. Please review the reason and re-upload.
                    </p>
                  </div>
                </div>
                <div className="bg-red-100/50 dark:bg-red-950/20 rounded-lg p-3 mb-4">
                  <p className="text-xs font-bold text-red-800 dark:text-red-300 mb-1">Reason:</p>
                  <p className="text-sm text-red-700 dark:text-red-400 font-medium">
                    {order.rejectionReason}
                  </p>
                  {order.rejectionNote && (
                    <p className="text-xs text-red-600/70 dark:text-red-400/50 mt-1.5 italic">
                      Note: {order.rejectionNote}
                    </p>
                  )}
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-600 dark:text-gray-400 mb-2 flex items-center gap-1.5">
                    <RefreshCw className="h-3 w-3" />
                    Re-upload Payment Slip
                  </p>
                  <SlipUploadArea
                    onFileSelect={handleSlipUpload}
                    disabled={uploadSlip.isPending}
                  />
                  {uploadSlip.isPending && (
                    <p className="text-xs text-brand-primary flex items-center justify-center gap-2 mt-3 font-bold">
                      <Loader2 className="animate-spin h-4 w-4" />
                      Uploading new slip…
                    </p>
                  )}
                </div>
              </Card>
            )}
            
            {/* Action Required: Slip Upload (first-time, no rejection) */}
            {order.status === 'pending' && !order.paymentSlipUrl && !isPaymentRejected && order.paymentMethod && (
              <Card className="p-5 border-dashed border-2 border-brand-primary/30 bg-brand-primary/5 rounded-2xl">
                <div className="flex flex-col items-center text-center">
                  <div className="h-12 w-12 rounded-2xl bg-white dark:bg-background flex items-center justify-center mb-3 shadow-sm border border-gray-100 dark:border-gray-800">
                    <Upload className="h-5 w-5 text-brand-primary" />
                  </div>
                  <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100 mb-1">
                    Upload Payment Slip
                  </h3>
                  <p className="text-[11px] text-gray-500 font-medium mb-4 leading-relaxed">
                    You chose <b>{order.paymentMethod.replace(/_/g, ' ')}</b>. Please upload your slip to begin processing.
                  </p>
                  <SlipUploadArea
                    onFileSelect={handleSlipUpload}
                    disabled={uploadSlip.isPending}
                  />
                  {uploadSlip.isPending && (
                    <p className="text-xs text-brand-primary flex flex-col items-center justify-center gap-2 mt-4 font-bold">
                       <Loader2 className="animate-spin h-5 w-5" />
                       Uploading...
                    </p>
                  )}
                </div>
              </Card>
            )}

            {/* Display processing status if uploaded but wait for verified */}
            {order.status === 'pending_payment_verification' && order.paymentSlipUrl && !isPaymentRejected && (
              <Card className="p-5 shadow-sm border-gray-100 dark:border-gray-800 rounded-2xl">
                 <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-4">Payment Slip</h3>
                 <img src={order.paymentSlipUrl} alt="Your Payment Slip" className="w-[100px] rounded-lg border border-gray-100 mb-2"/>
                 <p className="text-[11px] text-gray-500 font-medium">Successfully uploaded and pending review.</p>
              </Card>
            )}

            {/* Fulfillment info */}
            <Card className="p-5 shadow-sm border-gray-100 dark:border-gray-800 rounded-2xl">
              <div className="flex items-start gap-4">
                <div className="h-9 w-9 rounded-xl bg-brand-primary/10 flex items-center justify-center shrink-0">
                  {order.fulfillmentType === 'home_delivery' ? (
                    <Truck className="h-4 w-4 text-brand-primary" />
                  ) : (
                    <Store className="h-4 w-4 text-brand-primary" />
                  )}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100">
                    {order.fulfillmentType === 'home_delivery'
                      ? 'Delivery Address'
                      : 'Pickup Location'}
                  </h3>
                  <p className="text-xs text-gray-500 font-medium leading-relaxed mt-1.5">
                    {order.fulfillmentType === 'home_delivery'
                       ? order.address?.fullAddress || 'Address not listed'
                       : 'EzyBuy Store · Main Branch'
                    }
                  </p>
                </div>
              </div>
            </Card>

            {/* Total Summary */}
            <Card className="p-5 shadow-sm border-gray-100 dark:border-gray-800 rounded-2xl bg-gray-50/50 dark:bg-muted/10">
              <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-4">
                Summary
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between text-xs">
                  <span className="text-gray-500 font-medium">Subtotal</span>
                  <span className="font-bold text-gray-900 dark:text-gray-100">
                    {formatMMK(order.subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-gray-500 font-medium">Delivery Fee</span>
                  <span className="font-bold text-brand-primary">
                    {order.deliveryFee === 0 ? 'FREE' : formatMMK(order.deliveryFee)}
                  </span>
                </div>
                <div className="h-px bg-gray-200 dark:bg-gray-800 my-1.5" />
                <div className="flex justify-between items-center">
                  <span className="text-sm font-bold text-gray-900 dark:text-gray-100">Total</span>
                  <span className="text-lg font-bold text-brand-primary">
                    {formatMMK(order.totalAmount)}
                  </span>
                </div>
              </div>
            </Card>

            {/* G3: Cancel Order Button */}
            {canCancel && (
              <CancelOrderDialog
                orderNumber={order.orderNumber}
                isPending={cancelOrder.isPending}
                onConfirm={handleCancelOrder}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
