import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { CartItem, CartItemOption } from '@/lib/types/api';

// ─── Derived Helper ─────────────────────────────────────────────────────────

/**
 * Generates a deterministic key for a cart item based on productId + selected options.
 * This allows the same product with different option selections
 * (e.g. "Large + Extra Shot" vs "Small") to coexist as separate cart entries.
 */
function generateCartItemKey(productId: string, selectedOptions: CartItemOption[]): string {
  const optionsSuffix = selectedOptions
    .map((o) => `${o.optionId}:${o.valueId}`)
    .sort()
    .join('|');
  return `${productId}::${optionsSuffix}`;
}

// ─── Types ──────────────────────────────────────────────────────────────────

interface AddToCartPayload {
  productId: string;
  productName: string;
  productImage: string;
  basePrice: number;
  quantity: number;
  selectedOptions: CartItemOption[];
}

interface CartState {
  items: CartItem[];
  // ── Computed ──
  totalItems: () => number;
  subtotal: () => number;
  // ── Actions ──
  addItem: (payload: AddToCartPayload) => void;
  removeItem: (productId: string, selectedOptions: CartItemOption[]) => void;
  updateQuantity: (productId: string, selectedOptions: CartItemOption[], quantity: number) => void;
  clearCart: () => void;
}

// ─── Store ──────────────────────────────────────────────────────────────────

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],

      // ── Computed (called as functions for Zustand compatibility) ─────────
      totalItems: () => get().items.reduce((sum, item) => sum + item.quantity, 0),
      subtotal: () => get().items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),

      // ── Actions ─────────────────────────────────────────────────────────
      addItem: (payload) => {
        const { productId, productName, productImage, basePrice, quantity, selectedOptions } =
          payload;
        const unitPrice = basePrice + selectedOptions.reduce((sum, o) => sum + o.priceDelta, 0);
        const key = generateCartItemKey(productId, selectedOptions);

        set((state) => {
          const existingIndex = state.items.findIndex(
            (item) => generateCartItemKey(item.productId, item.selectedOptions) === key
          );

          if (existingIndex >= 0) {
            // Merge quantities for the same product + option combination
            const updated = [...state.items];
            updated[existingIndex] = {
              ...updated[existingIndex],
              quantity: updated[existingIndex].quantity + quantity,
            };
            return { items: updated };
          }

          // Add as a new cart entry
          return {
            items: [
              ...state.items,
              { productId, productName, productImage, basePrice, quantity, selectedOptions, unitPrice },
            ],
          };
        });
      },

      removeItem: (productId, selectedOptions) => {
        const key = generateCartItemKey(productId, selectedOptions);
        set((state) => ({
          items: state.items.filter(
            (item) => generateCartItemKey(item.productId, item.selectedOptions) !== key
          ),
        }));
      },

      updateQuantity: (productId, selectedOptions, quantity) => {
        const key = generateCartItemKey(productId, selectedOptions);

        if (quantity <= 0) {
          // Treat 0 or negative as a removal
          get().removeItem(productId, selectedOptions);
          return;
        }

        set((state) => ({
          items: state.items.map((item) =>
            generateCartItemKey(item.productId, item.selectedOptions) === key
              ? { ...item, quantity }
              : item
          ),
        }));
      },

      clearCart: () => set({ items: [] }),
    }),
    {
      name: 'ezybuy-cart', // localStorage key
      storage: createJSONStorage(() => localStorage),
      // Only persist the items array — computed getters are derived at runtime
      partialize: (state) => ({ items: state.items }),
    }
  )
);
