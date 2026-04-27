import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { queryKeys, type ProductListParams } from '../query-keys';
import { productService } from '../services/product.service';
import type { Product, Category, PaginatedResult } from '../../types/api';

// ─── Queries ────────────────────────────────────────────────────────────────

/**
 * Fetches paginated product list with optional filters.
 * - Uses `keepPreviousData` to prevent layout flash when paginating or filtering
 * - Stale time of 2 min since product data is semi-static
 */
export function useProducts(params?: ProductListParams) {
  return useQuery<PaginatedResult<Product>>({
    queryKey: queryKeys.products.list(params),
    queryFn: () => productService.getAll(params),
    placeholderData: keepPreviousData,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
}

/**
 * Fetches a single product by ID.
 * - Enabled only when ID is provided
 * - Longer stale time since detail pages are less dynamic
 */
export function useProduct(id: string | undefined) {
  return useQuery<Product>({
    queryKey: queryKeys.products.detail(id!),
    queryFn: () => productService.getById(id!),
    enabled: !!id,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

/**
 * Fetches all active categories.
 * - Very long stale time — categories rarely change
 */
export function useCategories() {
  return useQuery<Category[]>({
    queryKey: queryKeys.categories.list(),
    queryFn: productService.getCategories,
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
}
