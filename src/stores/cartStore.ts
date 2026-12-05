import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { telemetry } from '@/instrumentation/telemetry';
import type { CartItem, CartTotals, Product } from '@/types';

const FREE_SHIPPING_THRESHOLD = 50;
const STANDARD_DELIVERY_FEE = 7.99;
const TAX_RATE = 0.08;

export function calculateCartTotals(items: CartItem[]): CartTotals {
  let itemCount = 0;
  let subtotal = 0;
  let discountTotal = 0;

  for (const item of items) {
    itemCount += item.quantity;
    subtotal += item.unitPrice * item.quantity;
    if (item.originalPrice && item.originalPrice > item.unitPrice) {
      discountTotal += (item.originalPrice - item.unitPrice) * item.quantity;
    }
  }

  const deliveryFee =
    subtotal === 0 ? 0 : subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_DELIVERY_FEE;
  const taxAmount = Number((subtotal * TAX_RATE).toFixed(2));
  const grandTotal = Number((subtotal + deliveryFee + taxAmount).toFixed(2));

  return {
    itemCount,
    subtotal: Number(subtotal.toFixed(2)),
    discountTotal: Number(discountTotal.toFixed(2)),
    deliveryFee,
    taxAmount,
    grandTotal,
  };
}

interface CartState {
  items: CartItem[];
  addItem: (product: Product, quantity?: number) => { ok: boolean; error?: string };
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => { ok: boolean; error?: string };
  clearCart: () => void;
  getTotals: () => CartTotals;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (product, quantity = 1) => {
        if (product.stockStatus === 'out_of_stock' || product.stockQuantity <= 0) {
          return { ok: false, error: 'This item is currently out of stock.' };
        }
        if (quantity < 1 || !Number.isInteger(quantity)) {
          return { ok: false, error: 'Please select a valid quantity.' };
        }

        const current = get().items;
        const existing = current.find((i) => i.productId === product.id);
        const nextQty = (existing?.quantity ?? 0) + quantity;

        if (nextQty > product.stockQuantity) {
          return {
            ok: false,
            error: `Only ${product.stockQuantity} unit(s) available in stock.`,
          };
        }

        const nextItems = existing
          ? current.map((i) =>
              i.productId === product.id
                ? { ...i, quantity: nextQty, maxQuantity: product.stockQuantity }
                : i
            )
          : [
              ...current,
              {
                productId: product.id,
                sku: product.sku,
                title: product.title,
                brand: product.brand,
                image: product.images[0] || '',
                unitPrice: product.price,
                originalPrice: product.originalPrice,
                quantity,
                maxQuantity: product.stockQuantity,
                stockStatus: product.stockStatus,
                sellerName: product.seller.name,
              },
            ];

        set({ items: nextItems });
        const totalItems = nextItems.reduce((sum, item) => sum + item.quantity, 0);
        telemetry.trackCartOperation('add', product.id, quantity, totalItems);
        return { ok: true };
      },

      removeItem: (productId) => {
        const nextItems = get().items.filter((i) => i.productId !== productId);
        set({ items: nextItems });
        const totalItems = nextItems.reduce((sum, item) => sum + item.quantity, 0);
        telemetry.trackCartOperation('remove', productId, 0, totalItems);
      },

      updateQuantity: (productId, quantity) => {
        if (!Number.isInteger(quantity) || quantity < 1) {
          return { ok: false, error: 'Quantity must be at least 1.' };
        }
        const target = get().items.find((i) => i.productId === productId);
        if (!target) {
          return { ok: false, error: 'Item not found in cart.' };
        }
        if (quantity > target.maxQuantity) {
          return {
            ok: false,
            error: `Maximum available stock is ${target.maxQuantity} unit(s).`,
          };
        }

        const nextItems = get().items.map((i) =>
          i.productId === productId ? { ...i, quantity } : i
        );
        set({ items: nextItems });
        const totalItems = nextItems.reduce((sum, item) => sum + item.quantity, 0);
        telemetry.trackCartOperation('update_qty', productId, quantity, totalItems);
        return { ok: true };
      },

      clearCart: () => {
        set({ items: [] });
        telemetry.trackCartOperation('clear', 'all', 0, 0);
      },

      getTotals: () => calculateCartTotals(get().items),
    }),
    {
      name: 'nexora-cart-storage',
    }
  )
);
