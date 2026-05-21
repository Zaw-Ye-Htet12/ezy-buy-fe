'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { BackButton } from '@/components/shared/back-button';
import { EmptyState } from '@/components/shared/EmptyState';
import { FulfillmentSelector } from '@/components/checkout/FulfillmentSelector';
import { AddressCard } from '@/components/checkout/AddressCard';
import { TimeSlotPicker } from '@/components/checkout/TimeSlotPicker';
import { PaymentMethodSelector } from '@/components/checkout/PaymentMethodSelector';
import { PaymentOptionSelector, type PaymentOption } from '@/components/checkout/PaymentOptionSelector';
import { SlipUploadArea } from '@/components/checkout/SlipUploadArea';
import { OrderConfirmModal } from '@/components/checkout/OrderConfirmModal';
import { CartSummary } from '@/components/cart/CartSummary';
import { useCartStore } from '@/store/useCartStore';
import { useAuthStore } from '@/store/useAuthStore';
import { useAddresses } from '@/lib/api/hooks/useAddresses';
import {
  usePaymentAccounts,
  useValidateDelivery,
  usePlaceOrder,
  useUploadPaymentSlip,
} from '@/lib/api/hooks/useOrders';
import { formatMMK } from '@/lib/utils/format';
import {
  MapPin,
  Clock,
  Plus,
  Loader2,
  ArrowRight,
  ShoppingCart,
  AlertCircle,
  CheckCircle2,
  User,
  Phone,
  CreditCard,
  FileText,
  ShieldCheck,
} from 'lucide-react';
import Image from 'next/image';
import type { FulfillmentType, PaymentAccount, Order } from '@/lib/types/api';

// ─── Validation Schema ───────────────────────────────────────────────────────

const checkoutSchema = z.object({
  fulfillmentType: z.enum(['click_and_collect', 'home_delivery']),
  paymentOption: z.enum(['pay_at_counter', 'pay_now', 'cash_on_delivery']).optional(),
  selectedAddressId: z.string().nullable().optional(),
  selectedSlotId: z.string().nullable().optional(),
  contactName: z.string().min(1, 'Full name is required'),
  contactPhone: z.string().min(1, 'Phone number is required'),
  selectedAccountId: z.string().nullable().optional(),
  transactionRef: z.string().optional(),
  specialInstructions: z.string().optional(),
});

type CheckoutFormValues = z.infer<typeof checkoutSchema>;

// ─── Component ───────────────────────────────────────────────────────────────

export default function CheckoutPage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  const user = useAuthStore((s) => s.user);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  const { data: addresses = [], isLoading: isLoadingAddresses } = useAddresses();
  const { data: paymentAccounts = [], isLoading: isLoadingAccounts } = usePaymentAccounts();

  const items = useCartStore((s) => s.items);
  const clearCart = useCartStore((s) => s.clearCart);
  const subtotal = useCartStore((s) => s.subtotal());
  const totalItems = useCartStore((s) => s.totalItems());

  const validateDelivery = useValidateDelivery();
  const placeOrder = usePlaceOrder();
  const uploadSlip = useUploadPaymentSlip();

  useEffect(() => {
    setMounted(true);
  }, []);

  // ── Form Setup ──
  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      fulfillmentType: 'click_and_collect',
      paymentOption: 'pay_at_counter',
      contactName: user?.fullName || '',
      contactPhone: user?.phone || '',
    },
  });

  const formData = useWatch({ control });

  // ── State for non-form elements ──
  const [deliveryFee, setDeliveryFee] = useState(0);
  const [deliveryError, setDeliveryError] = useState<string | null>(null);
  const [slipFile, setSlipFile] = useState<File | null>(null);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null);
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);

  // ── Side Effects ──

  // Pre-fill user data
  useEffect(() => {
    if (user) {
      setValue('contactName', user.fullName || '');
      setValue('contactPhone', user.phone || '');
    }
  }, [user, setValue]);

  // Auto-select default address
  useEffect(() => {
    if (addresses && addresses.length > 0 && !formData.selectedAddressId) {
      const defaultAddr = addresses.find((a) => a.isDefault) || addresses[0];
      setValue('selectedAddressId', defaultAddr.id);
    }
  }, [addresses, formData.selectedAddressId, setValue]);

  // Validate delivery radius
  useEffect(() => {
    if (formData.fulfillmentType !== 'home_delivery' || !formData.selectedAddressId) {
      setDeliveryFee(0);
      setDeliveryError(null);
      return;
    }

    validateDelivery.mutate(formData.selectedAddressId, {
      onSuccess: (result: { isValid: boolean; deliveryFee?: number; message?: string }) => {
        if (result.isValid) {
          setDeliveryFee(result.deliveryFee ?? 0);
          setDeliveryError(null);
        } else {
          setDeliveryFee(0);
          setDeliveryError(result.message || 'Outside delivery area.');
        }
      },
      onError: () => setDeliveryError('Could not validate address.'),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData.selectedAddressId, formData.fulfillmentType]);

  // ── Handlers ──

  const onFulfillmentChange = (type: FulfillmentType) => {
    setValue('fulfillmentType', type);
    // Reset relevant fields
    setDeliveryFee(0);
    setDeliveryError(null);
    setValue('selectedSlotId', null);
    if (type === 'click_and_collect') {
      setValue('paymentOption', 'pay_at_counter');
    } else {
      setValue('paymentOption', 'cash_on_delivery');
    }
  };

  const onSubmit = async (values: CheckoutFormValues) => {
    const isPayNow = values.paymentOption === 'pay_now';

    if (isPayNow && !slipFile) {
      alert('Please upload your payment slip.');
      return;
    }

    try {
      setIsSubmittingOrder(true);
      // 1. Place Order
      const order = await placeOrder.mutateAsync({
        fulfillmentType: values.fulfillmentType,
        items: items.map((i) => ({
          productId: i.productId,
          quantity: i.quantity,
          selectedOptions: i.selectedOptions.map((o) => ({
            optionId: o.optionId,
            valueId: o.valueId,
          })),
        })),
        addressId: values.fulfillmentType === 'home_delivery' ? values.selectedAddressId! : undefined,
        slotId: values.fulfillmentType === 'click_and_collect' ? values.selectedSlotId! : undefined,
        guestName: !isAuthenticated ? values.contactName : undefined,
        guestPhone: !isAuthenticated ? values.contactPhone : undefined,
        specialInstructions: values.specialInstructions?.trim() || undefined,
      });

      // 2. Upload Slip (if Pay Now)
      if (isPayNow && slipFile) {
        const paymentMethod = paymentAccounts?.find(a => a.id === values.selectedAccountId)?.paymentMethod || 'other';
        const amount = subtotal + (values.fulfillmentType === 'home_delivery' ? deliveryFee : 0);
        await uploadSlip.mutateAsync({
          orderId: order.id,
          file: slipFile,
          paymentMethod,
          amount,
          transactionRef: values.transactionRef || undefined,
        });
      }

      // 3. Success
      setCreatedOrder(order);
      setIsConfirmModalOpen(true);
      // Note: clearCart() is called in the modal's onClose handler
      // so the cart summary remains visible until the user dismisses the modal
    } catch (err: any) {
      alert(err?.response?.data?.message || err?.message || 'Error placing order');
    } finally {
      setIsSubmittingOrder(false);
    }
  };

  // ── Render Helpers ──

  if (!mounted) {
    return (
      <div className="min-h-screen bg-white dark:bg-background flex items-center justify-center p-6">
        <Loader2 className="h-8 w-8 animate-spin text-brand-primary" />
      </div>
    );
  }

  if (items.length === 0 && !createdOrder) {
    return (
      <div className="min-h-screen bg-white dark:bg-background flex items-center justify-center p-6">
        <EmptyState
          icon={ShoppingCart}
          title="Your cart is empty"
          description="Add some items before checking out."
          actionLabel="Browse Products"
          actionHref="/"
        />
      </div>
    );
  }

  const selectedAccount = paymentAccounts?.find((a) => a.id === formData.selectedAccountId);
  const totalAmount = subtotal + (formData.fulfillmentType === 'home_delivery' ? deliveryFee : 0);
  const isSubmitting = isSubmittingOrder || placeOrder.isPending || uploadSlip.isPending;

  const canSubmit =
    formData.contactName &&
    formData.contactPhone &&
    ((formData.fulfillmentType === 'home_delivery' && formData.selectedAddressId && !deliveryError) ||
      (formData.fulfillmentType === 'click_and_collect' && formData.selectedSlotId)) &&
    (formData.paymentOption === 'pay_at_counter' || formData.paymentOption === 'cash_on_delivery' || (formData.selectedAccountId && slipFile));

  return (
    <div className="min-h-screen bg-white dark:bg-background">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <BackButton />

        <header className="mb-8 mt-4">
          <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-gray-100">Checkout</h1>
          <p className="text-sm text-gray-500 mt-1">
            {isAuthenticated ? 'Complete your order details.' : 'Fast checkout — no account required for pickup.'}
          </p>
        </header>

        <form onSubmit={handleSubmit(onSubmit)} className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">

            {/* 1. Fulfillment */}
            <Card className="p-6 rounded-2xl border-gray-100 dark:border-gray-800 shadow-sm">
              <h2 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-4">1. Fulfillment Method</h2>
              <FulfillmentSelector
                value={formData.fulfillmentType as FulfillmentType}
                onChange={onFulfillmentChange}
                isAuthenticated={isAuthenticated}
              />
              {formData.fulfillmentType === 'home_delivery' && !isAuthenticated && (
                <div className="mt-4 p-4 rounded-xl bg-brand-light/50 border border-brand-primary/10 flex flex-col sm:flex-row items-center justify-between gap-4 animate-in fade-in slide-in-from-top-2">
                  <p className="text-sm text-gray-600 font-medium text-center sm:text-left">
                    Home delivery requires an account for tracking.
                  </p>
                  <div className="flex gap-2 shrink-0">
                    <Button variant="outline" size="sm" onClick={() => router.push('/auth/login?redirect=/checkout')} className="rounded-lg">Log In</Button>
                    <Button size="sm" onClick={() => router.push('/auth/register?redirect=/checkout')} className="bg-brand-primary rounded-lg text-white">Register</Button>
                  </div>
                </div>
              )}
            </Card>

            {/* 2. Pickup / Delivery Details */}
            {formData.fulfillmentType === 'click_and_collect' && (
              <Card className="p-6 rounded-2xl border-gray-100 dark:border-gray-800 shadow-sm animate-in fade-in zoom-in-95 duration-200">
                <div className="flex items-center gap-3 mb-4">
                  <div className="h-10 w-10 rounded-xl bg-brand-primary/10 flex items-center justify-center shrink-0">
                    <Clock className="h-5 w-5 text-brand-primary" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400">Pickup Details</h3>
                    <p className="text-[11px] text-gray-500 font-medium">EzyBuy Store · Main Branch</p>
                  </div>
                </div>
                <TimeSlotPicker
                  selectedSlotId={formData.selectedSlotId || null}
                  onSelect={(id) => setValue('selectedSlotId', id)}
                />
              </Card>
            )}

            {formData.fulfillmentType === 'home_delivery' && isAuthenticated && (
              <Card className="p-6 rounded-2xl border-gray-100 dark:border-gray-800 shadow-sm animate-in fade-in zoom-in-95 duration-200">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xs font-bold uppercase tracking-widest text-gray-400 flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5" /> 2. Delivery Address
                  </h2>
                  <Button variant="ghost" size="sm" className="text-xs text-brand-primary" onClick={() => router.push('/profile/addresses')}>
                    <Plus className="h-3 w-3 mr-1" /> Add New
                  </Button>
                </div>
                {isLoadingAddresses ? (
                  <div className="flex justify-center py-8"><Loader2 className="h-5 w-5 animate-spin text-brand-primary" /></div>
                ) : (
                  <div className="space-y-3">
                    {addresses?.map((addr) => (
                      <AddressCard
                        key={addr.id}
                        address={addr}
                        isSelected={formData.selectedAddressId === addr.id}
                        onSelect={(id) => setValue('selectedAddressId', id)}
                      />
                    ))}
                  </div>
                )}
                {deliveryError && (
                  <div className="mt-4 p-3 rounded-xl bg-red-50 border border-red-100 flex items-center gap-2 text-sm text-red-600">
                    <AlertCircle className="h-4 w-4 shrink-0" /> {deliveryError}
                  </div>
                )}
                {deliveryFee > 0 && !deliveryError && (
                  <div className="mt-4 p-3 rounded-xl bg-green-50 border border-green-100 flex items-center gap-2 text-sm text-green-600 font-medium">
                    <CheckCircle2 className="h-4 w-4 shrink-0" /> Delivery available! Fee: {formatMMK(deliveryFee)}
                  </div>
                )}
              </Card>
            )}

            {/* 3. Contact */}
            <Card className="p-6 rounded-2xl border-gray-100 dark:border-gray-800 shadow-sm">
              <h2 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-4 flex items-center gap-2">
                <User className="h-3.5 w-3.5" /> 3. Contact Information
              </h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="contactName" className="text-xs font-bold text-gray-500 uppercase">Full Name</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input id="contactName" {...register('contactName')} className="h-12 pl-10 rounded-xl" placeholder="Your Name" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contactPhone" className="text-xs font-bold text-gray-500 uppercase">Phone Number</Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input id="contactPhone" {...register('contactPhone')} className="h-12 pl-10 rounded-xl" placeholder="09..." />
                  </div>
                </div>
              </div>
            </Card>

            {/* 4. Payment */}
            <Card className="p-6 rounded-2xl border-gray-100 dark:border-gray-800 shadow-sm">
              <h2 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-4 flex items-center gap-2">
                <CreditCard className="h-3.5 w-3.5" /> 4. Payment
              </h2>
              <div className="space-y-6">
                <PaymentOptionSelector
                  value={formData.paymentOption as PaymentOption}
                  onChange={(opt) => setValue('paymentOption', opt)}
                  isAuthenticated={isAuthenticated}
                  fulfillmentType={formData.fulfillmentType as any}
                />

                {formData.paymentOption === 'pay_now' && !isAuthenticated && (
                  <div className="p-4 rounded-xl bg-brand-light/50 border border-brand-primary/10 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <p className="text-sm text-gray-600 font-medium">Log in to track your payment status and earn points.</p>
                    <Button size="sm" onClick={() => router.push('/auth/login?redirect=/checkout')} className="bg-brand-primary text-white rounded-lg px-6">Log In</Button>
                  </div>
                )}

                {formData.paymentOption === 'pay_now' && isAuthenticated && (
                  <div className="space-y-4 pt-4 border-t border-gray-50 animate-in fade-in slide-in-from-top-2">
                    <PaymentMethodSelector
                      accounts={paymentAccounts || []}
                      selectedId={formData.selectedAccountId || null}
                      onSelect={(id) => setValue('selectedAccountId', id)}
                    />
                  </div>
                )}
              </div>
            </Card>

            {/* Payment Details Card */}
            {formData.paymentOption === 'pay_now' && isAuthenticated && selectedAccount && (
              <Card className="p-6 rounded-2xl border-brand-primary/10 bg-brand-primary/[0.02] shadow-sm animate-in fade-in slide-in-from-top-2">
                <h3 className="text-xs font-bold uppercase tracking-widest text-brand-primary/60 mb-4">Transfer Details</h3>
                <div className="space-y-3 mb-6 bg-white dark:bg-muted/50 p-4 rounded-xl border border-brand-primary/5">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Account</span>
                    <span className="font-bold text-gray-900">{selectedAccount.accountName}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Number</span>
                    <span className="font-bold text-gray-900 font-mono tracking-wider">{selectedAccount.accountNumber}</span>
                  </div>
                  <div className="pt-2 mt-2 border-t border-gray-100 flex justify-between items-center">
                    <span className="text-brand-primary font-bold">Transfer Exactly</span>
                    <span className="text-xl font-black text-brand-primary">{formatMMK(totalAmount)}</span>
                  </div>
                </div>

                {selectedAccount.qrCodeImageUrl && (
                  <div className="flex flex-col items-center mb-6">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3">Scan QR Code</p>
                    <div className="p-3 bg-white rounded-2xl border border-gray-100">
                      <Image src={selectedAccount.qrCodeImageUrl} alt="QR" width={160} height={160} />
                    </div>
                  </div>
                )}

                <SlipUploadArea onFileSelect={setSlipFile} disabled={isSubmitting} />

                <div className="mt-4 space-y-2">
                  <Label htmlFor="transactionRef" className="text-xs font-bold text-gray-500 uppercase">Transaction Ref (Optional)</Label>
                  <Input id="transactionRef" {...register('transactionRef')} placeholder="TXN-..." className="h-11 rounded-xl" />
                </div>

                <p className="mt-4 text-center text-xs font-bold text-brand-primary">
                  Transfer exactly {formatMMK(totalAmount)} then upload the screenshot.
                </p>
              </Card>
            )}

            {/* 5. Special Instructions */}
            <Card className="p-6 rounded-2xl border-gray-100 dark:border-gray-800 shadow-sm">
              <h2 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-4 flex items-center gap-2">
                <FileText className="h-3.5 w-3.5" /> 5. Special Instructions
              </h2>
              <Textarea {...register('specialInstructions')} placeholder="Any requests? (e.g. less spicy, call before arrive)" className="min-h-[100px] rounded-xl" />
            </Card>

            <div className="flex items-start gap-3 p-4 bg-gray-50 dark:bg-muted/30 rounded-2xl">
              <ShieldCheck className="h-5 w-5 text-brand-primary shrink-0" />
              <p className="text-[11px] text-gray-500 leading-relaxed">
                Stock is reserved for 15 minutes while payment is verified. For counter payments, please arrive within 30 minutes of your selected slot.
              </p>
            </div>
          </div>

          {/* Right Column: Order Summary */}
          <div className="space-y-6 lg:sticky lg:top-24 self-start">
            <CartSummary deliveryFee={formData.fulfillmentType === 'home_delivery' ? deliveryFee : 0} showCheckoutButton={false} />

            <Button
              type="submit"
              disabled={!canSubmit || isSubmitting}
              className="w-full h-14 rounded-2xl text-base font-bold bg-brand-primary hover:bg-brand-dark text-white shadow-lg shadow-brand-primary/20 transition-all active:scale-95 disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin mr-2" /> Processing...
                </>
              ) : (
                <>
                  Confirm & Place Order <ArrowRight className="h-5 w-5 ml-2" />
                </>
              )}
            </Button>

            {!canSubmit && !isSubmitting && (
              <p className="text-[10px] text-gray-400 text-center uppercase tracking-widest font-bold">
                Complete all sections to place order
              </p>
            )}
          </div>
        </form>
      </div>

      <OrderConfirmModal
        isOpen={isConfirmModalOpen}
        onClose={() => {
          setIsConfirmModalOpen(false);
          setCreatedOrder(null);
          clearCart();
        }}
        order={createdOrder}
      />
    </div>
  );
}
