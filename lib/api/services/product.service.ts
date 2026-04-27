import { apiClient } from '../client';
import type {
  Product,
  Category,
  PaginatedResult,
} from '../../types/api';
import type { ProductListParams } from '../query-keys';

export const productService = {
  getAll: async (params?: ProductListParams): Promise<PaginatedResult<Product>> => {
    const { data } = await apiClient.get<PaginatedResult<Product>>('/products', { params });
    return data;
  },

  getById: async (id: string): Promise<Product> => {
    const { data } = await apiClient.get<Product>(`/products/${id}`);
    return data;
  },

  getCategories: async (): Promise<Category[]> => {
    const { data } = await apiClient.get<Category[]>('/categories');
    return data;
  },
};
