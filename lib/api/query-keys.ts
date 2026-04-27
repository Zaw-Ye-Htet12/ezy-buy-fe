/**
 * Query Key Factory
 *
 * Centralized, type-safe query key management following TanStack's recommended pattern.
 * Keys are hierarchical — invalidating a parent key cascades to all children.
 *
 * @example
 * queryKeys.products.all          → ['products']                         (invalidates everything)
 * queryKeys.products.lists()      → ['products', 'list']                (invalidates all lists)
 * queryKeys.products.list(params) → ['products', 'list', { ...params }] (specific filtered list)
 * queryKeys.products.detail(id)   → ['products', 'detail', id]         (single product)
 */

// ─── Filter Types ────────────────────────────────────────────────────────────

export interface ProductListParams {
  categoryId?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export interface OrderListParams {
  status?: string;
  fulfillmentType?: string;
  page?: number;
  limit?: number;
}

export interface AdminOrderListParams extends OrderListParams {
  search?: string;
  dateFrom?: string;
  dateTo?: string;
}

export interface UserListParams {
  search?: string;
  role?: string;
  page?: number;
  limit?: number;
}

// ─── Query Key Factory ──────────────────────────────────────────────────────

export const queryKeys = {
  // ── Auth ──────────────────────────────────────────────────────────────────
  auth: {
    all: ['auth'] as const,
    me: () => [...queryKeys.auth.all, 'me'] as const,
  },

  // ── Products ──────────────────────────────────────────────────────────────
  products: {
    all: ['products'] as const,
    lists: () => [...queryKeys.products.all, 'list'] as const,
    list: (params?: ProductListParams) =>
      [...queryKeys.products.lists(), ...(params ? [params] : [])] as const,
    details: () => [...queryKeys.products.all, 'detail'] as const,
    detail: (id: string) => [...queryKeys.products.details(), id] as const,
  },

  // ── Categories ────────────────────────────────────────────────────────────
  categories: {
    all: ['categories'] as const,
    list: () => [...queryKeys.categories.all, 'list'] as const,
  },

  // ── Orders (Customer) ────────────────────────────────────────────────────
  orders: {
    all: ['orders'] as const,
    lists: () => [...queryKeys.orders.all, 'list'] as const,
    list: (params?: OrderListParams) =>
      [...queryKeys.orders.lists(), ...(params ? [params] : [])] as const,
    details: () => [...queryKeys.orders.all, 'detail'] as const,
    detail: (id: string) => [...queryKeys.orders.details(), id] as const,
    payment: (orderId: string) =>
      [...queryKeys.orders.all, 'payment', orderId] as const,
    qrCode: (orderId: string) =>
      [...queryKeys.orders.all, 'qr-code', orderId] as const,
  },

  // ── Addresses ─────────────────────────────────────────────────────────────
  addresses: {
    all: ['addresses'] as const,
    list: () => [...queryKeys.addresses.all, 'list'] as const,
  },

  // ── Payment Accounts (Public) ─────────────────────────────────────────────
  paymentAccounts: {
    all: ['payment-accounts'] as const,
    list: () => [...queryKeys.paymentAccounts.all, 'list'] as const,
  },

  // ── Admin: Orders ─────────────────────────────────────────────────────────
  adminOrders: {
    all: ['admin', 'orders'] as const,
    lists: () => [...queryKeys.adminOrders.all, 'list'] as const,
    list: (params?: AdminOrderListParams) =>
      [...queryKeys.adminOrders.lists(), ...(params ? [params] : [])] as const,
    details: () => [...queryKeys.adminOrders.all, 'detail'] as const,
    detail: (id: string) => [...queryKeys.adminOrders.details(), id] as const,
  },

  // ── Admin: Payments ───────────────────────────────────────────────────────
  adminPayments: {
    all: ['admin', 'payments'] as const,
    pending: () => [...queryKeys.adminPayments.all, 'pending'] as const,
  },

  // ── Admin: Products ───────────────────────────────────────────────────────
  adminProducts: {
    all: ['admin', 'products'] as const,
    lists: () => [...queryKeys.adminProducts.all, 'list'] as const,
    list: (params?: ProductListParams) =>
      [...queryKeys.adminProducts.lists(), ...(params ? [params] : [])] as const,
    detail: (id: string) =>
      [...queryKeys.adminProducts.all, 'detail', id] as const,
  },

  // ── Admin: Payment Accounts ───────────────────────────────────────────────
  adminPaymentAccounts: {
    all: ['admin', 'payment-accounts'] as const,
    list: () => [...queryKeys.adminPaymentAccounts.all, 'list'] as const,
  },

  // ── Admin: Customers ──────────────────────────────────────────────────────
  adminCustomers: {
    all: ['admin', 'customers'] as const,
    lists: () => [...queryKeys.adminCustomers.all, 'list'] as const,
    list: (params?: UserListParams) =>
      [...queryKeys.adminCustomers.lists(), ...(params ? [params] : [])] as const,
  },
} as const;
