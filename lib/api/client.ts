import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import Cookies from 'js-cookie';

// Using environment variables with a fallback for local testing
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

export const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // Useful if the backend eventually sets cookies natively
});

// Avoid infinite refresh loops
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value?: unknown) => void;
  reject: (reason?: any) => void;
}> = [];

const processQueue = (error: AxiosError | null, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

// Request Interceptor: Attach access_token from cookies
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = Cookies.get('access_token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Handle 401s and Refresh Tokens beautifully
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    // If it's a network error (server is offline), fallback to client-side mock
    if (error.code === 'ERR_NETWORK' || !error.response) {
      const mockRes = handleOfflineMock(error.config);
      if (mockRes) {
        console.warn(`[Offline Demo Mock] Intercepted failed request to ${error.config?.url}. Serving mock data.`);
        return Promise.resolve(mockRes as any);
      }
    }

    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    // If error is 401 and it's not a retry request
    if (error.response?.status === 401 && originalRequest && !originalRequest._retry) {
      if (isRefreshing) {
        // Wait until token refresh completes before retrying this specific request
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            if (originalRequest.headers) {
              originalRequest.headers.Authorization = `Bearer ${token}`;
            }
            return apiClient(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const refreshToken = Cookies.get('refresh_token');
        if (!refreshToken) {
          throw new Error('No refresh token available');
        }

        // Call our own auth refresh endpoint directly with axios to bypass interceptors
        const { data } = await axios.post(`${API_URL}/auth/refresh`, null, {
          headers: {
            Authorization: `Bearer ${refreshToken}`, // Backend uses get_current_user('refreshToken') via Bearer
          },
        });

        const newAccessToken = data.access_token;
        const newRefreshToken = data.refresh_token;

        // Save new tokens
        Cookies.set('access_token', newAccessToken, { secure: true, sameSite: 'strict' });
        Cookies.set('refresh_token', newRefreshToken, { secure: true, sameSite: 'strict' });

        if (originalRequest.headers) {
           originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        }

        processQueue(null, newAccessToken);
        return apiClient(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError as AxiosError, null);
        // Clear broken tokens
        Cookies.remove('access_token');
        Cookies.remove('refresh_token');
        
        // Optional: Redirect to login or dispatch an event that auth store can listen to
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new Event('auth-unauthorized'));
        }
        
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

// ─── Offline Demo Mock Router ───────────────────────────────────────────────

function normalizePath(url: string = '') {
  let path = url.split('?')[0]; // strip query params
  if (path.startsWith('http://') || path.startsWith('https://')) {
    const parts = path.split('//')[1].split('/');
    parts.shift(); // remove host
    path = '/' + parts.join('/');
  }
  if (path.startsWith('/api')) {
    path = path.slice(4);
  }
  if (!path.startsWith('/')) {
    path = '/' + path;
  }
  return path;
}

const getMockDb = () => {
  if (typeof window === 'undefined') {
    return { products: [], categories: [], addresses: [], orders: [], accounts: [] };
  }

  // Categories
  let categories: any[] = [];
  try {
    const raw = localStorage.getItem('mock_categories');
    if (raw) categories = JSON.parse(raw);
    else {
      categories = [
        { id: 'groceries', name: 'Groceries', slug: 'groceries', isActive: true },
        { id: 'electronics', name: 'Electronics', slug: 'electronics', isActive: true },
        { id: 'apparel', name: 'Apparel', slug: 'apparel', isActive: true }
      ];
      localStorage.setItem('mock_categories', JSON.stringify(categories));
    }
  } catch (e) {}

  // Products
  let products: any[] = [];
  try {
    const raw = localStorage.getItem('mock_products');
    if (raw) products = JSON.parse(raw);
    else {
      products = [
        {
          id: '1',
          name: 'Organic Whole Milk 1L',
          description: 'Fresh organic whole milk sourced directly from local dairy farms. Rich in calcium and vitamins.',
          price: 5000,
          isAvailable: true,
          categoryId: 'groceries',
          category: { id: 'groceries', name: 'Groceries', slug: 'groceries', isActive: true },
          images: [{ id: 'img1', url: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=600&q=80', sortOrder: 1 }],
          options: [],
          createdAt: '2026-05-19T00:00:00Z',
          updatedAt: '2026-05-19T00:00:00Z'
        },
        {
          id: '2',
          name: 'Wireless Headphones Pro',
          description: 'Experience premium sound quality with our top-of-the-line active noise cancelling headphones.',
          price: 249000,
          isAvailable: true,
          categoryId: 'electronics',
          category: { id: 'electronics', name: 'Electronics', slug: 'electronics', isActive: true },
          images: [
            { id: 'img2_1', url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1200&q=90', sortOrder: 1 },
            { id: 'img2_2', url: 'https://images.unsplash.com/photo-1484704849700-f032a568e944?auto=format&fit=crop&w=1200&q=90', sortOrder: 2 }
          ],
          options: [
            {
              id: 'color-opt',
              name: 'Color',
              values: [
                { id: 'color-black', label: 'Matte Black', priceDelta: 0 },
                { id: 'color-silver', label: 'Silver', priceDelta: 5000 },
                { id: 'color-navy', label: 'Navy', priceDelta: 0 }
              ]
            }
          ],
          createdAt: '2026-05-19T00:00:00Z',
          updatedAt: '2026-05-19T00:00:00Z'
        },
        {
          id: '3',
          name: 'Premium Pima Cotton T-Shirt',
          description: 'Incredibly soft, breathable Pima cotton t-shirt for everyday wear.',
          price: 28000,
          isAvailable: true,
          categoryId: 'apparel',
          category: { id: 'apparel', name: 'Apparel', slug: 'apparel', isActive: true },
          images: [{ id: 'img3_1', url: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=600&q=80', sortOrder: 1 }],
          options: [
            {
              id: 'size-opt',
              name: 'Size',
              values: [
                { id: 'size-s', label: 'S', priceDelta: 0 },
                { id: 'size-m', label: 'M', priceDelta: 0 },
                { id: 'size-l', label: 'L', priceDelta: 2000 },
                { id: 'size-xl', label: 'XL', priceDelta: 4000 }
              ]
            }
          ],
          createdAt: '2026-05-19T00:00:00Z',
          updatedAt: '2026-05-19T00:00:00Z'
        }
      ];
      localStorage.setItem('mock_products', JSON.stringify(products));
    }
  } catch (e) {}

  // Addresses
  let addresses: any[] = [];
  try {
    const raw = localStorage.getItem('mock_addresses');
    if (raw) addresses = JSON.parse(raw);
    else {
      addresses = [
        {
          id: 'addr-1',
          label: 'Home',
          fullAddress: 'No. 123, Pyay Road, Kamayut Township, Yangon',
          township: 'Kamayut',
          city: 'Yangon',
          phone: '0912345678',
          isDefault: true
        },
        {
          id: 'addr-2',
          label: 'Office',
          fullAddress: 'Level 4, Sule Square, Sule Pagoda Road, Pabedan Township, Yangon',
          township: 'Pabedan',
          city: 'Yangon',
          phone: '0987654321',
          isDefault: false
        }
      ];
      localStorage.setItem('mock_addresses', JSON.stringify(addresses));
    }
  } catch (e) {}

  // Accounts
  let accounts: any[] = [];
  try {
    const raw = localStorage.getItem('mock_accounts');
    if (raw) accounts = JSON.parse(raw);
    else {
      accounts = [
        {
          id: 'acct-kbz',
          paymentMethod: 'kbz_pay',
          accountName: 'EzyBuy Retail Co., Ltd.',
          accountNumber: '09123456789',
          qrCodeImageUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=KBZPayTransfer',
          isActive: true
        },
        {
          id: 'acct-wave',
          paymentMethod: 'wave_money',
          accountName: 'EzyBuy Retail Co., Ltd.',
          accountNumber: '09987654321',
          qrCodeImageUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=WaveMoneyTransfer',
          isActive: true
        }
      ];
      localStorage.setItem('mock_accounts', JSON.stringify(accounts));
    }
  } catch (e) {}

  // Orders
  let orders: any[] = [];
  try {
    const raw = localStorage.getItem('mock_orders');
    if (raw) orders = JSON.parse(raw);
    else {
      orders = [];
      localStorage.setItem('mock_orders', JSON.stringify(orders));
    }
  } catch (e) {}

  return { products, categories, addresses, orders, accounts };
};

function handleOfflineMock(config: any) {
  if (typeof window === 'undefined') return null;

  const { products, categories, addresses, orders, accounts } = getMockDb();
  const path = normalizePath(config.url);
  const method = config.method?.toUpperCase() || 'GET';
  const body = config.data ? (typeof config.data === 'string' ? JSON.parse(config.data) : config.data) : null;

  const response = (data: any, status = 200) => ({
    data,
    status,
    statusText: 'OK',
    headers: {},
    config,
  });

  // --- Auth Endpoints ---
  if (path === '/auth/me' && method === 'GET') {
    return response({
      id: 'mock-customer-id',
      email: 'customer@ezybuy.com',
      fullName: 'Zaw Ye Htet',
      phone: '0912345678',
      role: 'customer',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
  }

  if (path === '/auth/login' && method === 'POST') {
    const email = body?.email || 'customer@ezybuy.com';
    const role = email.startsWith('admin') ? 'admin' : 'customer';
    return response({
      user: {
        id: 'mock-user-id',
        email,
        fullName: email.split('@')[0],
        phone: '0912345678',
        role,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      tokens: {
        access_token: 'mock-access-token',
        refresh_token: 'mock-refresh-token',
        expiresIn: 3600
      }
    });
  }

  if (path === '/auth/register' && method === 'POST') {
    return response({
      user: {
        id: 'mock-user-id',
        email: body?.email || 'customer@ezybuy.com',
        fullName: body?.fullName || 'Registered User',
        phone: body?.phone || '0912345678',
        role: 'customer',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      tokens: {
        access_token: 'mock-access-token',
        refresh_token: 'mock-refresh-token',
        expiresIn: 3600
      }
    });
  }

  if (path === '/auth/logout' && method === 'POST') {
    return response({ message: 'Success' });
  }

  // --- Products & Categories ---
  if (path === '/categories' && method === 'GET') {
    return response(categories);
  }

  if (path === '/products' && method === 'GET') {
    return response({
      data: products,
      meta: { total: products.length, page: 1, limit: 10, lastPage: 1 }
    });
  }

  if (path.startsWith('/products/') && method === 'GET') {
    const id = path.split('/').pop();
    const prod = products.find((p: any) => String(p.id) === String(id));
    if (prod) return response(prod);
    return response({ message: 'Product not found' }, 404);
  }

  // --- Addresses ---
  if (path === '/addresses' && method === 'GET') {
    return response(addresses);
  }

  if (path === '/addresses' && method === 'POST') {
    const newAddr = {
      id: 'addr-' + Date.now(),
      ...body,
      isDefault: body.isDefault || false,
    };
    if (newAddr.isDefault) {
      addresses.forEach((a: any) => { a.isDefault = false; });
    }
    addresses.push(newAddr);
    localStorage.setItem('mock_addresses', JSON.stringify(addresses));
    return response(newAddr);
  }

  if (path.startsWith('/addresses/') && method === 'PATCH') {
    const id = path.split('/').pop();
    const idx = addresses.findIndex((a: any) => String(a.id) === String(id));
    if (idx !== -1) {
      const updated = { ...addresses[idx], ...body };
      if (body.isDefault) {
        addresses.forEach((a: any) => { a.isDefault = false; });
      }
      addresses[idx] = updated;
      localStorage.setItem('mock_addresses', JSON.stringify(addresses));
      return response(updated);
    }
    return response({ message: 'Address not found' }, 404);
  }

  if (path.startsWith('/addresses/') && method === 'DELETE') {
    const id = path.split('/').pop();
    const filtered = addresses.filter((a: any) => String(a.id) !== String(id));
    localStorage.setItem('mock_addresses', JSON.stringify(filtered));
    return response({ message: 'Deleted' });
  }

  // --- Delivery Validation ---
  if (path === '/delivery/validate' && method === 'POST') {
    return response({ isValid: true, deliveryFee: 2500 });
  }

  // --- Payment Accounts ---
  if ((path === '/payments/accounts' || path === '/admin/payments/accounts') && method === 'GET') {
    return response(accounts);
  }

  // --- Orders ---
  if (path === '/orders' && method === 'POST') {
    // Calculate total amount from items and options
    let subtotal = 0;
    const orderItems = body.items.map((item: any) => {
      const prod = products.find((p: any) => String(p.id) === String(item.productId));
      let unitPrice = prod ? prod.price : 10000;
      
      const optionDetails = (item.selectedOptions || []).map((so: any) => {
        const option = prod?.options.find((o: any) => o.id === so.optionId);
        const val = option?.values.find((v: any) => v.id === so.valueId);
        if (val) {
          unitPrice += Number(val.priceDelta || 0);
        }
        return {
          optionId: so.optionId,
          optionName: option?.name || 'Option',
          valueId: so.valueId,
          valueLabel: val?.label || 'Choice',
          priceDelta: val?.priceDelta || 0
        };
      });

      const itemTotal = unitPrice * item.quantity;
      subtotal += itemTotal;

      return {
        id: 'item-' + Math.random().toString(36).substr(2, 9),
        productId: item.productId,
        productName: prod ? prod.name : 'Unknown Product',
        unitPrice,
        quantity: item.quantity,
        selectedOptions: optionDetails,
        itemTotal,
      };
    });

    const deliveryFee = body.fulfillmentType === 'home_delivery' ? 2500 : 0;
    const totalAmount = subtotal + deliveryFee;
    const orderNumber = `ORD-${new Date().toISOString().slice(2, 10).replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`;

    const newOrder = {
      id: 'ord-' + Date.now(),
      orderNumber,
      userId: 'mock-user-id',
      guestName: body.guestName || 'Guest User',
      guestPhone: body.guestPhone || '09...',
      fulfillmentType: body.fulfillmentType,
      status: 'pending',
      subtotal,
      deliveryFee,
      totalAmount,
      specialInstructions: body.specialInstructions || '',
      estimatedReadyTime: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      items: orderItems,
      payments: [],
      address: body.fulfillmentType === 'home_delivery' ? addresses.find((a: any) => a.id === body.addressId) || { fullAddress: 'Guest Address' } : null,
    };

    orders.push(newOrder);
    localStorage.setItem('mock_orders', JSON.stringify(orders));
    return response(newOrder);
  }

  if ((path === '/orders/my' || path === '/admin/orders') && method === 'GET') {
    return response({
      data: orders,
      meta: { total: orders.length, page: 1, limit: 10, lastPage: 1 }
    });
  }

  if (path.startsWith('/orders/track/') && method === 'GET') {
    const orderNumber = path.split('/').pop();
    const order = orders.find((o: any) => o.orderNumber === orderNumber);
    if (order) return response(order);
    return response({ message: 'Order not found' }, 404);
  }

  if (path.startsWith('/orders/') && method === 'GET') {
    // Might end with /qr
    if (path.endsWith('/qr')) {
      const parts = path.split('/');
      parts.pop(); // remove qr
      const id = parts.pop();
      return response({ qrDataUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=' + id });
    }

    const id = path.split('/').pop();
    const order = orders.find((o: any) => String(o.id) === String(id));
    if (order) return response(order);
    return response({ message: 'Order not found' }, 404);
  }

  if (path.startsWith('/orders/') && path.endsWith('/cancel') && method === 'PATCH') {
    const parts = path.split('/');
    parts.pop(); // remove cancel
    const id = parts.pop();
    const idx = orders.findIndex((o: any) => String(o.id) === String(id));
    if (idx !== -1) {
      orders[idx].status = 'cancelled';
      localStorage.setItem('mock_orders', JSON.stringify(orders));
      return response(orders[idx]);
    }
    return response({ message: 'Order not found' }, 404);
  }

  // --- Payments Submit ---
  if (path === '/payments/submit' && method === 'POST') {
    let orderId = '';
    let paymentMethod = 'kbz_pay';
    let amount = 0;
    let transactionRef = '';

    if (config.data instanceof FormData) {
      orderId = config.data.get('orderId') as string;
      paymentMethod = config.data.get('paymentMethod') as string || 'kbz_pay';
      amount = Number(config.data.get('amount') || 0);
      transactionRef = config.data.get('transactionRef') as string || '';
    } else if (body) {
      orderId = body.orderId;
      paymentMethod = body.paymentMethod || 'kbz_pay';
      amount = Number(body.amount || 0);
      transactionRef = body.transactionRef || '';
    }

    const idx = orders.findIndex((o: any) => String(o.id) === String(orderId));
    if (idx !== -1) {
      orders[idx].status = 'pending_payment_verification';
      orders[idx].payments = [{
        id: 'pay-' + Date.now(),
        orderId,
        paymentMethod,
        amount,
        slipImageUrl: 'https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?auto=format&fit=crop&w=600&q=80', // mock slip
        slipUploadedAt: new Date().toISOString(),
        status: 'pending_review',
        transactionRef,
        rejectionReason: null,
      }];
      localStorage.setItem('mock_orders', JSON.stringify(orders));
      return response({ message: 'Payment slip submitted' });
    }
    return response({ message: 'Order not found' }, 404);
  }

  // --- Admin Review Payment ---
  if (path.startsWith('/admin/payments/review/') && method === 'PATCH') {
    const id = path.split('/').pop();
    const idx = orders.findIndex((o: any) => String(o.id) === String(id) || o.payments?.[0]?.id === id);
    if (idx !== -1) {
      const status = body.status;
      orders[idx].status = status === 'approved' ? 'confirmed' : 'pending';
      if (orders[idx].payments?.[0]) {
        orders[idx].payments[0].status = status === 'approved' ? 'approved' : 'rejected';
        orders[idx].payments[0].rejectionReason = status === 'rejected' ? body.rejectionReason : null;
      }
      localStorage.setItem('mock_orders', JSON.stringify(orders));
      return response({ message: 'Success' });
    }
    return response({ message: 'Payment not found' }, 404);
  }

  // --- Admin Status Update ---
  if (path.startsWith('/admin/orders/') && path.endsWith('/status') && method === 'PATCH') {
    const parts = path.split('/');
    parts.pop(); // remove status
    const id = parts.pop();
    const idx = orders.findIndex((o: any) => String(o.id) === String(id));
    if (idx !== -1) {
      orders[idx].status = body.status;
      localStorage.setItem('mock_orders', JSON.stringify(orders));
      return response(orders[idx]);
    }
    return response({ message: 'Order not found' }, 404);
  }

  return null;
}
