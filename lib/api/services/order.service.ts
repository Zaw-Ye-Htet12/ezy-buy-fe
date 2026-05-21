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

  uploadPaymentSlip: async (
    orderId: string,
    file: File,
    paymentMethod: string,
    amount: number,
    transactionRef?: string
  ): Promise<void> => {
    const formData = new FormData();
    formData.append('slip', file);
    formData.append('orderId', orderId);
    formData.append('paymentMethod', paymentMethod);
    formData.append('amount', String(amount));
    if (transactionRef) {
      formData.append('transactionRef', transactionRef);
    }
    await apiClient.post('/payments/submit', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  getPaymentStatus: async (orderId: string): Promise<{ status: string; rejectionReason?: string }> => {
    const { data } = await apiClient.get<any>(`/orders/${orderId}`);
    const latestPayment = data.payments?.[0];
    return {
      status: data.status,
      rejectionReason: latestPayment?.rejectionReason || undefined,
    };
  },

  getQrCode: async (orderId: string): Promise<{ qrCodeUrl: string }> => {
    const { data } = await apiClient.get<{ qrDataUrl: string }>(`/orders/${orderId}/qr`);
    return { qrCodeUrl: data.qrDataUrl };
  },

  // ── Delivery ────────────────────────────────────────────────────────────

  validateDelivery: async (addressId: string): Promise<DeliveryValidation> => {
    const { data } = await apiClient.post<DeliveryValidation>('/delivery/validate', { addressId });
    return data;
  },

  // ── Payment Accounts (public listing) ───────────────────────────────────

  getPaymentAccounts: async (): Promise<PaymentAccount[]> => {
    const { data } = await apiClient.get<PaymentAccount[]>('/payments/accounts');
    return data;
  },
  // ── Tracking ─────────────────────────────────────────────────────────────

  trackOrder: async (orderNumber: string): Promise<Order> => {
    const { data } = await apiClient.get<Order>(`/orders/track/${orderNumber}`);
    return data;
  },
};
