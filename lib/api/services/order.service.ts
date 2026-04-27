import { apiClient } from '../client';
import type {
  Order,
  PlaceOrderPayload,
  DeliveryValidation,
  PaymentAccount,
  PaginatedResult,
} from '../../types/api';
import type { OrderListParams } from '../query-keys';

export const orderService = {
  // ── Customer Orders ─────────────────────────────────────────────────────

  getMyOrders: async (params?: OrderListParams): Promise<PaginatedResult<Order>> => {
    const { data } = await apiClient.get<PaginatedResult<Order>>('/orders/my', { params });
    return data;
  },

  getMyOrderById: async (id: string): Promise<Order> => {
    const { data } = await apiClient.get<Order>(`/orders/${id}`);
    return data;
  },

  placeOrder: async (payload: PlaceOrderPayload): Promise<Order> => {
    const { data } = await apiClient.post<Order>('/orders', payload);
    return data;
  },

  cancelOrder: async (id: string): Promise<Order> => {
    const { data } = await apiClient.patch<Order>(`/orders/${id}/cancel`);
    return data;
  },

  // ── Payment ─────────────────────────────────────────────────────────────

  uploadPaymentSlip: async (orderId: string, file: File, transactionRef?: string): Promise<void> => {
    const formData = new FormData();
    formData.append('file', file);
    if (transactionRef) {
      formData.append('transactionRef', transactionRef);
    }
    await apiClient.post(`/orders/${orderId}/payment-slip`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  getPaymentStatus: async (orderId: string): Promise<{ status: string; rejectionReason?: string }> => {
    const { data } = await apiClient.get(`/orders/${orderId}/payment`);
    return data;
  },

  getQrCode: async (orderId: string): Promise<{ qrCodeUrl: string }> => {
    const { data } = await apiClient.get(`/orders/${orderId}/qr-code`);
    return data;
  },

  // ── Delivery ────────────────────────────────────────────────────────────

  validateDelivery: async (addressId: string): Promise<DeliveryValidation> => {
    const { data } = await apiClient.post<DeliveryValidation>('/delivery/validate', { addressId });
    return data;
  },

  // ── Payment Accounts (public listing) ───────────────────────────────────

  getPaymentAccounts: async (): Promise<PaymentAccount[]> => {
    const { data } = await apiClient.get<PaymentAccount[]>('/payment-accounts');
    return data;
  },
};
