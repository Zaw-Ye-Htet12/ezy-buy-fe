import {
  useQuery,
  useMutation,
  useQueryClient,
  keepPreviousData,
} from '@tanstack/react-query';
import { queryKeys, type AdminOrderListParams, type ProductListParams } from '../query-keys';
import { adminService } from '../services/admin.service';
import type {
  AdminOrderDetail,
  Order,
  PendingPayment,
  Product,
  PaymentAccount,
  PaginatedResult,
} from '../../types/api';

// ═══════════════════════════════════════════════════════════════════════════
//  ORDERS
// ═══════════════════════════════════════════════════════════════════════════

/** Admin order queue — paginated with filters */
export function useAdminOrders(params?: AdminOrderListParams) {
  return useQuery<PaginatedResult<AdminOrderDetail>>({
    queryKey: queryKeys.adminOrders.list(params),
    queryFn: () => adminService.getOrders(params),
    placeholderData: keepPreviousData,
    staleTime: 15 * 1000, // 15 seconds — live queue
  });
}

/** Admin single order detail */
export function useAdminOrder(id: string | undefined) {
  return useQuery<AdminOrderDetail>({
    queryKey: queryKeys.adminOrders.detail(id!),
    queryFn: () => adminService.getOrderById(id!),
    enabled: !!id,
  });
}

/** Update order status — invalidates both order detail and list */
export function useUpdateOrderStatus() {
  const queryClient = useQueryClient();

  return useMutation<Order, Error, { id: string; status: string }>({
    mutationFn: ({ id, status }) => adminService.updateOrderStatus(id, status),
    onSuccess: (_data, { id }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.adminOrders.detail(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.adminOrders.lists() });
      // Also invalidate customer-facing order if they're viewing it
      queryClient.invalidateQueries({ queryKey: queryKeys.orders.detail(id) });
    },
  });
}

/** Assign delivery person */
export function useAssignDelivery() {
  const queryClient = useQueryClient();

  return useMutation<Order, Error, { id: string; deliveryPersonId: string }>({
    mutationFn: ({ id, deliveryPersonId }) => adminService.assignDelivery(id, deliveryPersonId),
    onSuccess: (_data, { id }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.adminOrders.detail(id) });
    },
  });
}

/** Admin cancel order */
export function useAdminCancelOrder() {
  const queryClient = useQueryClient();

  return useMutation<Order, Error, { id: string; reason?: string }>({
    mutationFn: ({ id, reason }) => adminService.cancelOrder(id, reason),
    onSuccess: (_data, { id }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.adminOrders.detail(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.adminOrders.lists() });
    },
  });
}

// ═══════════════════════════════════════════════════════════════════════════
//  PAYMENTS
// ═══════════════════════════════════════════════════════════════════════════

/** Pending payment slips queue */
export function useAdminPendingPayments() {
  return useQuery<PendingPayment[]>({
    queryKey: queryKeys.adminPayments.pending(),
    queryFn: adminService.getPendingPayments,
    staleTime: 15 * 1000, // 15 seconds — live queue
    refetchInterval: 60 * 1000, // Auto-refresh every minute
  });
}

/** Approve a payment slip */
export function useApprovePayment() {
  const queryClient = useQueryClient();

  return useMutation<void, Error, string>({
    mutationFn: (id) => adminService.approvePayment(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.adminPayments.pending() });
      queryClient.invalidateQueries({ queryKey: queryKeys.adminOrders.lists() });
    },
  });
}

/** Reject a payment slip */
export function useRejectPayment() {
  const queryClient = useQueryClient();

  return useMutation<void, Error, { id: string; reason: string; note?: string }>({
    mutationFn: ({ id, reason, note }) => adminService.rejectPayment(id, reason, note),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.adminPayments.pending() });
    },
  });
}

// ═══════════════════════════════════════════════════════════════════════════
//  PRODUCTS
// ═══════════════════════════════════════════════════════════════════════════

/** Admin product list */
export function useAdminProducts(params?: ProductListParams) {
  return useQuery<PaginatedResult<Product>>({
    queryKey: queryKeys.adminProducts.list(params),
    queryFn: () => adminService.getProducts(params),
    placeholderData: keepPreviousData,
  });
}

/** Create product */
export function useCreateProduct() {
  const queryClient = useQueryClient();

  return useMutation<Product, Error, FormData>({
    mutationFn: (formData) => adminService.createProduct(formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.adminProducts.lists() });
      // Also invalidate public product cache
      queryClient.invalidateQueries({ queryKey: queryKeys.products.all });
    },
  });
}

/** Update product */
export function useUpdateProduct() {
  const queryClient = useQueryClient();

  return useMutation<Product, Error, { id: string; payload: Partial<Product> }>({
    mutationFn: ({ id, payload }) => adminService.updateProduct(id, payload),
    onSuccess: (data, { id }) => {
      // Update the detail cache directly with returned data
      queryClient.setQueryData(queryKeys.adminProducts.detail(id), data);
      queryClient.invalidateQueries({ queryKey: queryKeys.adminProducts.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.products.all });
    },
  });
}

/** Delete product (soft) */
export function useDeleteProduct() {
  const queryClient = useQueryClient();

  return useMutation<void, Error, string>({
    mutationFn: (id) => adminService.deleteProduct(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.adminProducts.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.products.all });
    },
  });
}

// ═══════════════════════════════════════════════════════════════════════════
//  PAYMENT ACCOUNTS
// ═══════════════════════════════════════════════════════════════════════════

/** Admin payment accounts list */
export function useAdminPaymentAccounts() {
  return useQuery<PaymentAccount[]>({
    queryKey: queryKeys.adminPaymentAccounts.list(),
    queryFn: adminService.getPaymentAccounts,
    staleTime: 5 * 60 * 1000,
  });
}

/** Create payment account */
export function useCreatePaymentAccount() {
  const queryClient = useQueryClient();

  return useMutation<PaymentAccount, Error, Partial<PaymentAccount>>({
    mutationFn: (payload) => adminService.createPaymentAccount(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.adminPaymentAccounts.list() });
      queryClient.invalidateQueries({ queryKey: queryKeys.paymentAccounts.list() });
    },
  });
}

/** Update payment account */
export function useUpdatePaymentAccount() {
  const queryClient = useQueryClient();

  return useMutation<PaymentAccount, Error, { id: string; payload: Partial<PaymentAccount> }>({
    mutationFn: ({ id, payload }) => adminService.updatePaymentAccount(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.adminPaymentAccounts.list() });
      queryClient.invalidateQueries({ queryKey: queryKeys.paymentAccounts.list() });
    },
  });
}
