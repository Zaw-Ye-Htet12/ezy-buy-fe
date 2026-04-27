'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { BackButton } from '@/components/shared/back-button';
import { EmptyState } from '@/components/shared/EmptyState';
import { FulfillmentSelector } from '@/components/checkout/FulfillmentSelector';
import { AddressCard } from '@/components/checkout/AddressCard';
import { TimeSlotPicker } from '@/components/checkout/TimeSlotPicker';
import { RequireAuth } from '@/components/auth/RequireAuth';
import { CartSummary } from '@/components/cart/CartSummary';
import { useCartStore } from '@/store/useCartStore';
import { useAddresses, useCreateAddress } from '@/lib/api/hooks';
import { useValidateDelivery } from '@/lib/api/hooks';
import { formatMMK } from '@/lib/utils/format';
import { cn } from '@/lib/utils';
import {
  MapPin,
  Clock,
  Plus,
  Loader2,
  ArrowRight,
  ShoppingCart,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import type { FulfillmentType } from '@/lib/types/api';
import Image from 'next/image';

export default function CheckoutPage() {
  return (
    // <RequireAuth>
    <CheckoutPageContent />
    // </RequireAuth>
  );
}

function CheckoutPageContent() {
  const router = useRouter();
  const items = useCartStore((s) => s.items);
  const subtotal = useCartStore((s) => s.subtotal());
  const totalItems = useCartStore((s) => s.totalItems());

  // ── Fulfillment State ───────────────────────────────────────────────────
  const [fulfillmentType, setFulfillmentType] = useState<FulfillmentType>('click_and_collect');
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);
  const [deliveryFee, setDeliveryFee] = useState(0);
  const [deliveryError, setDeliveryError] = useState<string | null>(null);

  // ── Data Fetching ───────────────────────────────────────────────────────
  const { data: addresses, isLoading: isLoadingAddresses } = useAddresses();
  const validateDelivery = useValidateDelivery();

  // Auto-select the default address
  useEffect(() => {
    if (addresses && addresses.length > 0 && !selectedAddressId) {
      const defaultAddr = addresses.find((a) => a.isDefault) || addresses[0];
      setSelectedAddressId(defaultAddr.id);
    }
  }, [addresses, selectedAddressId]);

  // Validate delivery whenever address changes (for home_delivery)
  useEffect(() => {
    if (fulfillmentType !== 'home_delivery' || !selectedAddressId) {
      setDeliveryFee(0);
      setDeliveryError(null);
      return;
    }

    validateDelivery.mutate(selectedAddressId, {
      onSuccess: (result) => {
        if (result.isValid) {
          setDeliveryFee(result.deliveryFee);
          setDeliveryError(null);
        } else {
          setDeliveryFee(0);
          setDeliveryError(result.message || 'This address is outside our delivery area.');
        }
      },
      onError: () => {
        setDeliveryError('Could not validate delivery address. Please try again.');
      },
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedAddressId, fulfillmentType]);

  // Reset delivery state when switching fulfillment type
  const handleFulfillmentChange = (type: FulfillmentType) => {
    setFulfillmentType(type);
    setDeliveryFee(0);
    setDeliveryError(null);
    setSelectedSlotId(null);
  };

  // ── Guard: empty cart ───────────────────────────────────────────────────
  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-white dark:bg-background">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <EmptyState
            icon={ShoppingCart}
            title="Your cart is empty"
            description="Add some items to your cart before checking out."
            actionLabel="Browse Products"
            actionHref="/products"
          />
        </div>
      </div>
    );
  }

  const canProceed =
    (fulfillmentType === 'click_and_collect' && !!selectedSlotId) ||
    (fulfillmentType === 'home_delivery' && selectedAddressId && !deliveryError && !validateDelivery.isPending);

  const effectiveDeliveryFee = fulfillmentType === 'home_delivery' ? deliveryFee : 0;

  return (
    <div className="min-h-screen bg-white dark:bg-background">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <BackButton />

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 mt-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-gray-100">
              Checkout
            </h1>
            <p className="text-sm text-gray-500 font-medium mt-1">
              Step 1 of 2 — Choose your fulfillment method.
            </p>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* ── Left Column: Checkout Form ──────────────────────────────── */}
          <div className="lg:col-span-2 space-y-4">
            {/* Fulfillment Toggle */}
            <Card className="p-5 shadow-sm border-gray-100 dark:border-gray-800 rounded-2xl">
              <h2 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-4">
                Fulfillment Method
              </h2>
              <FulfillmentSelector
                value={fulfillmentType}
                onChange={handleFulfillmentChange}
              />
            </Card>

            {/* ── Home Delivery: Address Selection ──────────────────────── */}
            {fulfillmentType === 'home_delivery' && (
              <Card className="p-5 shadow-sm border-gray-100 dark:border-gray-800 rounded-2xl">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-gray-400 flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5" />
                    Delivery Address
                  </h2>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-xs text-brand-primary hover:text-brand-dark"
                    onClick={() => router.push('/profile/addresses')}
                  >
                    <Plus className="h-3 w-3 mr-1" />
                    Add New
                  </Button>
                </div>

                {isLoadingAddresses ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="h-5 w-5 animate-spin text-brand-primary" />
                  </div>
                ) : addresses && addresses.length > 0 ? (
                  <div className="space-y-3">
                    {addresses.map((addr) => (
                      <AddressCard
                        key={addr.id}
                        address={addr}
                        isSelected={selectedAddressId === addr.id}
                        onSelect={setSelectedAddressId}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <p className="text-sm text-gray-500 mb-3">No addresses saved yet.</p>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-brand-primary border-brand-primary/20"
                      onClick={() => router.push('/profile/addresses')}
                    >
                      <Plus className="h-3 w-3 mr-1" /> Add Address
                    </Button>
                  </div>
                )}

                {/* Delivery Validation Result */}
                {selectedAddressId && validateDelivery.isPending && (
                  <div className="mt-4 flex items-center gap-2 text-sm text-gray-500">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Checking delivery availability…
                  </div>
                )}

                {deliveryError && (
                  <div className="mt-4 flex items-start gap-2 p-3 rounded-xl bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/30">
                    <AlertCircle className="h-4 w-4 text-red-500 shrink-0 mt-0.5" />
                    <p className="text-sm text-red-600 dark:text-red-400">{deliveryError}</p>
                  </div>
                )}

                {selectedAddressId && !validateDelivery.isPending && !deliveryError && deliveryFee > 0 && (
                  <div className="mt-4 flex items-start gap-2 p-3 rounded-xl bg-green-50 dark:bg-green-950/20 border border-green-100 dark:border-green-900/30">
                    <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0 mt-0.5" />
                    <p className="text-sm text-green-600 dark:text-green-400">
                      Delivery available! Fee: <span className="font-bold">{formatMMK(deliveryFee)}</span>
                    </p>
                  </div>
                )}
              </Card>
            )}

            {/* ── Click & Collect: Pickup Slot Selection ──────────────── */}
            {fulfillmentType === 'click_and_collect' && (
              <Card className="p-5 shadow-sm border-gray-100 dark:border-gray-800 rounded-2xl">
                <div className="flex items-center gap-3 mb-4">
                  <div className="h-10 w-10 rounded-xl bg-brand-primary/10 flex items-center justify-center shrink-0">
                    <Clock className="h-5 w-5 text-brand-primary" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">
                      Pickup Time Slot
                    </h3>
                    <p className="text-[11px] text-gray-500 font-medium">
                      EzyBuy Store · Main Branch
                    </p>
                  </div>
                </div>
                <TimeSlotPicker
                  selectedSlotId={selectedSlotId}
                  onSelect={setSelectedSlotId}
                />
                {selectedSlotId && (
                  <div className="mt-3 flex items-center gap-2 p-3 rounded-xl bg-green-50 dark:bg-green-950/20 border border-green-100 dark:border-green-900/30">
                    <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0" />
                    <p className="text-sm text-green-600 dark:text-green-400 font-medium">
                      Pickup slot selected! Your order will be ready at the chosen time.
                    </p>
                  </div>
                )}
              </Card>
            )}

            {/* ── Cart Items Summary ───────────────────────────────────── */}
            <Card className="p-5 shadow-sm border-gray-100 dark:border-gray-800 rounded-2xl">
              <h2 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-4 flex items-center justify-between">
                <span>Items in Cart</span>
                <span className="text-[10px]">{totalItems} ITEMS</span>
              </h2>
              <div className="space-y-3">
                {items.map((item) => (
                  <div
                    key={`${item.productId}-${item.selectedOptions.map((o) => o.valueId).join('-')}`}
                    className="flex gap-3"
                  >
                    <div className="relative h-14 w-14 rounded-xl bg-gray-50 dark:bg-muted overflow-hidden shrink-0 border border-gray-100 dark:border-gray-800">
                      <Image src={item.productImage} alt={item.productName} fill className="object-cover" sizes="56px" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold truncate text-gray-900 dark:text-gray-100 mb-0.5">{item.productName}</p>
                      {item.selectedOptions.length > 0 && (
                        <p className="text-[10px] text-gray-400 mb-0.5">
                          {item.selectedOptions.map((o) => o.valueLabel).join(', ')}
                        </p>
                      )}
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] text-gray-500">Qty: {item.quantity}</span>
                        <span className="text-xs font-bold text-brand-primary">
                          {formatMMK(item.unitPrice * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* ── Right Column: Summary + CTA ────────────────────────────── */}
          <div className="space-y-4 lg:sticky lg:top-20 self-start">
            <CartSummary deliveryFee={effectiveDeliveryFee} showCheckoutButton={false} />

            <Button
              className="w-full h-12 rounded-xl text-sm font-bold bg-brand-primary hover:bg-brand-dark text-white shadow-sm disabled:opacity-50"
              disabled={!canProceed}
              onClick={() => {
                const params = new URLSearchParams();
                params.set('fulfillment', fulfillmentType);
                if (fulfillmentType === 'home_delivery' && selectedAddressId) {
                  params.set('addressId', selectedAddressId);
                  params.set('deliveryFee', String(deliveryFee));
                }
                if (fulfillmentType === 'click_and_collect' && selectedSlotId) {
                  params.set('pickupSlotId', selectedSlotId);
                }
                router.push(`/checkout/payment?${params.toString()}`);
              }}
            >
              Continue to Payment
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
