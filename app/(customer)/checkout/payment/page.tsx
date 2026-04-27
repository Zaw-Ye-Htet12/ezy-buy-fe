'use client';

import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { BackButton } from '@/components/shared/back-button';
import { PaymentMethodSelector } from '@/components/checkout/PaymentMethodSelector';
import { SlipUploadArea } from '@/components/checkout/SlipUploadArea';
import { RequireAuth } from '@/components/auth/RequireAuth';
import { CartSummary } from '@/components/cart/CartSummary';
import { EmptyState } from '@/components/shared/EmptyState';
import { useCartStore } from '@/store/useCartStore';
import {
  usePaymentAccounts,
  usePlaceOrder,
  useUploadPaymentSlip,
} from '@/lib/api/hooks';
import { formatMMK } from '@/lib/utils/format';
import {
  Loader2,
  ShieldCheck,
  ShoppingCart,
  CheckCircle2,
  CreditCard,
  FileText,
  Package,
} from 'lucide-react';
import Image from 'next/image';
import type { PaymentAccount, FulfillmentType, PaymentMethod } from '@/lib/types/api';

function PaymentPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const items = useCartStore((s) => s.items);
  const clearCart = useCartStore((s) => s.clearCart);

  // ── Read context from checkout step 1 ───────────────────────────────────
  const fulfillmentType = (searchParams.get('fulfillment') as FulfillmentType) || 'click_and_collect';
  const addressId = searchParams.get('addressId') || undefined;
  const deliveryFee = Number(searchParams.get('deliveryFee') || '0');
  const pickupSlotId = searchParams.get('pickupSlotId') || undefined;

  // ── Local State ─────────────────────────────────────────────────────────
  const [selectedAccount, setSelectedAccount] = useState<PaymentAccount | null>(null);
  const [slipFile, setSlipFile] = useState<File | null>(null);
  const [transactionRef, setTransactionRef] = useState('');
  const [specialInstructions, setSpecialInstructions] = useState('');

  // ── Data Fetching ───────────────────────────────────────────────────────
  const { data: paymentAccounts, isLoading: isLoadingAccounts } = usePaymentAccounts();
  const placeOrder = usePlaceOrder();
  const uploadSlip = useUploadPaymentSlip();

  // ── Submission Logic ────────────────────────────────────────────────────
  const isSubmitting = placeOrder.isPending || uploadSlip.isPending;

  const handlePlaceOrder = async () => {
    if (!selectedAccount || !slipFile) return;

    try {
      // 1. Place the order via API
      const order = await placeOrder.mutateAsync({
        fulfillmentType,
        items: items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
          selectedOptions: item.selectedOptions.map((o) => ({
            optionId: o.optionId,
            valueId: o.valueId,
          })),
        })),
        paymentMethod: selectedAccount.paymentMethod,
        addressId: fulfillmentType === 'home_delivery' ? addressId : undefined,
        pickupSlotId: fulfillmentType === 'click_and_collect' ? pickupSlotId : undefined,
        note: specialInstructions.trim() || undefined,
      });

      // 2. Upload payment slip
      await uploadSlip.mutateAsync({
        orderId: order.id,
        file: slipFile,
        transactionRef: transactionRef || undefined,
      });

      // 3. Clear the cart + navigate to order confirmation
      clearCart();
      router.push(`/orders/${order.id}`);
    } catch {
      // Error handling is done via the mutation's error state
      // We don't need to do anything here — the UI will show the error
    }
  };

  // ── Guard: empty cart ───────────────────────────────────────────────────
  if (items.length === 0 && !placeOrder.isSuccess) {
    return (
      <div className="min-h-screen bg-white dark:bg-background">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <EmptyState
            icon={ShoppingCart}
            title="Nothing to pay for"
            description="Your cart is empty. Add items before proceeding to payment."
            actionLabel="Browse Products"
            actionHref="/products"
          />
        </div>
      </div>
    );
  }

  const canSubmit = selectedAccount && slipFile && !isSubmitting;

  return (
    <div className="min-h-screen bg-white dark:bg-background">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <BackButton />

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 mt-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-gray-100">
              Payment
            </h1>
            <p className="text-sm text-gray-500 font-medium mt-1">
              Step 2 of 2 — Select a payment method and upload your slip.
            </p>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* ── Left Column: Payment Form ────────────────────────────── */}
          <div className="lg:col-span-2 space-y-4">
            {/* G5: Order Items Review */}
            <Card className="p-5 shadow-sm border-gray-100 dark:border-gray-800 rounded-2xl">
              <h2 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-4 flex items-center gap-2">
                <Package className="h-3.5 w-3.5" />
                Review Your Order
              </h2>
              <div className="space-y-3">
                {items.map((item) => (
                  <div
                    key={`${item.productId}-${item.selectedOptions.map((o) => o.valueId).join('-')}`}
                    className="flex gap-3"
                  >
                    <div className="relative h-12 w-12 rounded-lg bg-gray-50 dark:bg-muted overflow-hidden shrink-0 border border-gray-100 dark:border-gray-800">
                      <Image src={item.productImage} alt={item.productName} fill className="object-cover" sizes="48px" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold truncate text-gray-900 dark:text-gray-100">{item.productName}</p>
                      {item.selectedOptions.length > 0 && (
                        <p className="text-[10px] text-gray-400">
                          {item.selectedOptions.map((o) => o.valueLabel).join(', ')}
                        </p>
                      )}
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-[10px] text-gray-500">×{item.quantity}</span>
                      <p className="text-xs font-bold text-brand-primary">
                        {formatMMK(item.unitPrice * item.quantity)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* G6: Special Instructions */}
            <Card className="p-5 shadow-sm border-gray-100 dark:border-gray-800 rounded-2xl">
              <h2 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3 flex items-center gap-2">
                <FileText className="h-3.5 w-3.5" />
                Special Instructions
                <span className="text-gray-300 font-normal">(optional)</span>
              </h2>
              <Textarea
                id="specialInstructions"
                placeholder="Any special requests or notes for your order…"
                value={specialInstructions}
                onChange={(e) => setSpecialInstructions(e.target.value)}
                className="min-h-[80px] rounded-xl border-gray-200 dark:border-gray-800 focus:border-brand-primary focus:ring-brand-primary text-sm resize-none"
                disabled={isSubmitting}
                maxLength={500}
              />
              <p className="text-[10px] text-gray-400 mt-1.5 text-right">
                {specialInstructions.length}/500
              </p>
            </Card>

            {/* Payment Method Selection */}
            <Card className="p-5 shadow-sm border-gray-100 dark:border-gray-800 rounded-2xl">
              <h2 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-4 flex items-center gap-2">
                <CreditCard className="h-3.5 w-3.5" />
                Select Payment Method
              </h2>

              {isLoadingAccounts ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-5 w-5 animate-spin text-brand-primary" />
                </div>
              ) : paymentAccounts && paymentAccounts.length > 0 ? (
                <PaymentMethodSelector
                  accounts={paymentAccounts}
                  selectedId={selectedAccount?.id || null}
                  onSelect={setSelectedAccount}
                />
              ) : (
                <p className="text-sm text-gray-500 text-center py-6">
                  No payment methods available. Please contact the store.
                </p>
              )}
            </Card>

            {/* Selected Account Details */}
            {selectedAccount && (
              <Card className="p-5 shadow-sm border-gray-100 dark:border-gray-800 rounded-2xl">
                <h2 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-4">
                  Transfer Details
                </h2>
                <div className="bg-brand-primary/5 rounded-xl p-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Account Name</span>
                    <span className="font-semibold text-gray-900 dark:text-gray-100">
                      {selectedAccount.accountName}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Account Number</span>
                    <span className="font-semibold text-gray-900 dark:text-gray-100 font-mono">
                      {selectedAccount.accountNumber}
                    </span>
                  </div>
                </div>
                {selectedAccount.qrCodeImageUrl && (
                  <div className="mt-4 flex justify-center">
                    <img
                      src={selectedAccount.qrCodeImageUrl}
                      alt="Payment QR Code"
                      className="h-40 w-40 object-contain rounded-lg border border-gray-100"
                    />
                  </div>
                )}
                <p className="text-[10px] text-gray-400 mt-3 text-center">
                  Please transfer the exact amount and upload your payment slip below.
                </p>
              </Card>
            )}

            {/* Payment Slip Upload */}
            <Card className="p-5 shadow-sm border-gray-100 dark:border-gray-800 rounded-2xl">
              <h2 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-4">
                Upload Payment Slip
              </h2>
              <SlipUploadArea
                onFileSelect={setSlipFile}
                disabled={isSubmitting}
              />

              {/* Transaction Reference (optional) */}
              <div className="mt-4 space-y-1.5">
                <Label htmlFor="transactionRef" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Transaction Reference <span className="text-gray-400">(optional)</span>
                </Label>
                <Input
                  id="transactionRef"
                  placeholder="e.g. TXN-123456"
                  value={transactionRef}
                  onChange={(e) => setTransactionRef(e.target.value)}
                  className="h-11 rounded-xl border-gray-200 dark:border-gray-800 focus:border-brand-primary focus:ring-brand-primary"
                  disabled={isSubmitting}
                />
              </div>
            </Card>

            {/* Security Note */}
            <div className="flex items-start gap-3 px-4 py-3 bg-gray-50 dark:bg-muted/30 rounded-xl">
              <ShieldCheck className="h-4 w-4 text-brand-primary shrink-0 mt-0.5" />
              <p className="text-[11px] text-gray-500 leading-relaxed">
                Your payment slip is securely uploaded and reviewed by our team. Stock is reserved
                once payment is verified.
              </p>
            </div>

            {/* Error Display */}
            {(placeOrder.isError || uploadSlip.isError) && (
              <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/30">
                <p className="text-sm text-red-600 dark:text-red-400 font-medium">
                  {placeOrder.error?.message || uploadSlip.error?.message || 'Something went wrong. Please try again.'}
                </p>
              </div>
            )}
          </div>

          {/* ── Right Column: Summary + Place Order ────────────────── */}
          <div className="space-y-4 lg:sticky lg:top-20 self-start">
            <CartSummary
              deliveryFee={deliveryFee}
              showCheckoutButton={false}
            />

            <Button
              className="w-full h-12 rounded-xl text-sm font-bold bg-brand-primary hover:bg-brand-dark text-white shadow-sm disabled:opacity-50"
              disabled={!canSubmit}
              onClick={handlePlaceOrder}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  {placeOrder.isPending ? 'Placing Order…' : 'Uploading Slip…'}
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4 mr-2" />
                  Complete Purchase
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

// Wrap in Suspense because useSearchParams() requires it in Next.js App Router
export default function PaymentPage() {
  return (
    // <RequireAuth>
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-brand-primary" />
        </div>
      }
    >
      <PaymentPageContent />
    </Suspense>
    // </RequireAuth>
  );
}
