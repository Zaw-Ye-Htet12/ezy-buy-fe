import {
  useQuery,
  useMutation,
  useQueryClient,
  keepPreviousData,
} from '@tanstack/react-query';
import { queryKeys, type OrderListParams } from '../query-keys';
import { orderService } from '../services/order.service';
import type {
  Order,
  PlaceOrderPayload,
  PaymentAccount,
  DeliveryValidation,
  PaginatedResult,
} from '../../types/api';

// ─── Queries ────────────────────────────────────────────────────────────────

/** My order history — paginated, keeps previous data for smooth UX */
export function useMyOrders(params?: OrderListParams) {
  return useQuery<PaginatedResult<Order>>({
    queryKey: queryKeys.orders.list(params),
    queryFn: () => orderService.getMyOrders(params),
    placeholderData: keepPreviousData,
    staleTime: 30 * 1000, // 30 seconds — orders change frequently
  });
}

/** Single order detail — enabled only when ID is provided */
export function useMyOrder(id: string | undefined) {
  return useQuery<Order>({
    queryKey: queryKeys.orders.detail(id!),
    queryFn: () => orderService.getMyOrderById(id!),
    enabled: !!id,
    staleTime: 15 * 1000, // 15 seconds — status can change rapidly
  });
}

/** Payment status for a specific order */
export function usePaymentStatus(orderId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.orders.payment(orderId!),
    queryFn: () => orderService.getPaymentStatus(orderId!),
    enabled: !!orderId,
    refetchInterval: 30 * 1000, // Poll every 30s for payment verification updates
  });
}

/** Public order tracking for guests */
export function useTrackOrder(orderNumber: string | undefined) {
  return useQuery<Order>({
    queryKey: queryKeys.orders.detail(orderNumber!), // Reusing detail key for simplicity, or we could add a tracking key
    queryFn: () => orderService.trackOrder(orderNumber!),
    enabled: !!orderNumber,
    staleTime: 30 * 1000,
  });
}

/** QR code for click & collect — static after generation */
export function useOrderQrCode(orderId: string | undefined, enabled = true) {
  return useQuery({
    queryKey: queryKeys.orders.qrCode(orderId!),
    queryFn: () => orderService.getQrCode(orderId!),
    enabled: !!orderId && enabled,
    staleTime: Infinity, // QR codes don't change
  });
}

/** Available payment accounts for checkout */
export function usePaymentAccounts() {
  return useQuery<PaymentAccount[]>({
    queryKey: queryKeys.paymentAccounts.list(),
    queryFn: orderService.getPaymentAccounts,
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
}

// ─── Mutations ──────────────────────────────────────────────────────────────

/** Place a new order — invalidates order list on success */
export function usePlaceOrder() {
  const queryClient = useQueryClient();

  return useMutation<Order, Error, PlaceOrderPayload>({
    mutationFn: (payload) => orderService.placeOrder(payload),
    onSuccess: () => {
      // Invalidate all order lists so "My Orders" reflects the new order
      queryClient.invalidateQueries({ queryKey: queryKeys.orders.lists() });
    },
  });
}

/** Cancel an order — invalidates both the specific order and the list */
export function useCancelOrder() {
  const queryClient = useQueryClient();

  return useMutation<Order, Error, string>({
    mutationFn: (orderId) => orderService.cancelOrder(orderId),
    onSuccess: (_data, orderId) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.orders.detail(orderId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.orders.lists() });
    },
  });
}

/** Upload payment slip — invalidates payment status and order detail */
export function useUploadPaymentSlip() {
  const queryClient = useQueryClient();

  return useMutation<
    void,
    Error,
    { orderId: string; file: File; paymentMethod: string; amount: number; transactionRef?: string }
  >({
    mutationFn: ({ orderId, file, paymentMethod, amount, transactionRef }) =>
      orderService.uploadPaymentSlip(orderId, file, paymentMethod, amount, transactionRef),
    onSuccess: (_data, { orderId }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.orders.payment(orderId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.orders.detail(orderId) });
    },
  });
}

/** Validate delivery address — not cached, used as an on-demand check */
export function useValidateDelivery() {
  return useMutation<DeliveryValidation, Error, string>({
    mutationFn: (addressId) => orderService.validateDelivery(addressId),
  });
}
