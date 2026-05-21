import { apiClient } from '../client';
import type {
  AdminOrderDetail,
  Order,
  PendingPayment,
  Product,
  PaymentAccount,
  PaginatedResult,
} from '../../types/api';
import type { AdminOrderListParams, ProductListParams } from '../query-keys';

export const adminService = {
  // ── Orders ──────────────────────────────────────────────────────────────

  getOrders: async (params?: AdminOrderListParams): Promise<PaginatedResult<AdminOrderDetail>> => {
    const { data } = await apiClient.get<PaginatedResult<AdminOrderDetail>>('/admin/orders', {
      params,
    });
    return data;
  },

  getOrderById: async (id: string): Promise<AdminOrderDetail> => {
    const { data } = await apiClient.get<AdminOrderDetail>(`/admin/orders/${id}`);
    return data;
  },

  updateOrderStatus: async (id: string, status: string): Promise<Order> => {
    const { data } = await apiClient.patch<Order>(`/admin/orders/${id}/status`, { status });
    return data;
  },

  assignDelivery: async (id: string, deliveryPersonId: string): Promise<Order> => {
    const { data } = await apiClient.patch<Order>(`/admin/orders/${id}/assign-delivery`, {
      deliveryPersonId,
    });
    return data;
  },

  cancelOrder: async (id: string, reason?: string): Promise<Order> => {
    const { data } = await apiClient.patch<Order>(`/admin/orders/${id}/cancel`, { reason });
    return data;
  },

  // ── Payments ────────────────────────────────────────────────────────────

  getPendingPayments: async (): Promise<PendingPayment[]> => {
    const { data } = await apiClient.get<PendingPayment[]>('/admin/payments/pending');
    return data;
  },

  approvePayment: async (id: string): Promise<void> => {
    await apiClient.patch(`/admin/payments/${id}/approve`);
  },

  rejectPayment: async (id: string, reason: string, note?: string): Promise<void> => {
    await apiClient.patch(`/admin/payments/${id}/reject`, { reason, note });
  },

  // ── Products ────────────────────────────────────────────────────────────

  getProducts: async (params?: ProductListParams): Promise<PaginatedResult<Product>> => {
    const { data } = await apiClient.get<PaginatedResult<Product>>('/admin/products', { params });
    return data;
  },

  createProduct: async (formData: FormData): Promise<Product> => {
    const { data } = await apiClient.post<Product>('/admin/products', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },

  updateProduct: async (id: string, payload: Partial<Product>): Promise<Product> => {
    const { data } = await apiClient.patch<Product>(`/admin/products/${id}`, payload);
    return data;
  },

  deleteProduct: async (id: string): Promise<void> => {
    await apiClient.delete(`/admin/products/${id}`);
  },

  addProductImages: async (id: string, formData: FormData): Promise<void> => {
    await apiClient.post(`/admin/products/${id}/images`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  removeProductImages: async (id: string, imageUrls: string[]): Promise<void> => {
    await apiClient.delete(`/admin/products/${id}/images`, { data: { imageUrls } });
  },

  // ── Payment Accounts ───────────────────────────────────────────────────

  getPaymentAccounts: async (): Promise<PaymentAccount[]> => {
    const { data } = await apiClient.get<PaymentAccount[]>('/admin/payments/accounts');
    return data;
  },

  createPaymentAccount: async (payload: Partial<PaymentAccount>): Promise<PaymentAccount> => {
    const { data } = await apiClient.post<PaymentAccount>('/admin/payments/accounts', payload);
    return data;
  },

  updatePaymentAccount: async (
    id: string,
    payload: Partial<PaymentAccount>
  ): Promise<PaymentAccount> => {
    const { data } = await apiClient.patch<PaymentAccount>(
      `/admin/payments/accounts/${id}`,
      payload
    );
    return data;
  },
};
