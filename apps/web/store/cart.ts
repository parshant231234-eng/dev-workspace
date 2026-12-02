'use client';

import { create } from 'zustand';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';
import type { CartItem, CartSummary, Coupon } from '@/types';
import { BRAND, STORAGE_KEYS } from '@/constants';
import { trackEvent } from '@/lib/analytics';

const safeStorage: StateStorage = {
  getItem: (name) => (typeof window === 'undefined' ? null : window.localStorage.getItem(name)),
  setItem: (name, value) => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(name, value);
    }
  },
  removeItem: (name) => {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(name);
    }
  },
};

export interface CartState {
  items: CartItem[];
  coupon: Coupon | null;
  addItem: (item: CartItem) => void;
  removeItem: (sku: string) => void;
  updateQuantity: (sku: string, quantity: number) => void;
  applyCoupon: (coupon: Coupon | null) => void;
  clearCart: () => void;
}

export function calculateCartSummary(
  items: CartItem[],
  coupon: Coupon | null,
  paymentMethod: 'prepaid' | 'cod' = 'prepaid',
): CartSummary {
  const mrpTotal = items.reduce((acc, item) => acc + item.mrp * item.quantity, 0);
  const subtotal = items.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const productDiscount = Math.max(0, mrpTotal - subtotal);

  let couponDiscount = 0;
  let freeShippingByCoupon = false;

  if (coupon && subtotal >= coupon.minOrderInr) {
    if (coupon.type === 'flat') {
      couponDiscount = Math.min(subtotal, coupon.value);
    } else if (coupon.type === 'percentage') {
      const pctDiscount = Math.round((subtotal * coupon.value) / 100);
      couponDiscount = coupon.maxDiscountInr
        ? Math.min(pctDiscount, coupon.maxDiscountInr)
        : pctDiscount;
    } else if (coupon.type === 'buy_x_get_y') {
      const unitPrices: number[] = [];
      for (const item of items) {
        for (let i = 0; i < item.quantity; i += 1) {
          unitPrices.push(item.price);
        }
      }
      const groupSize = (coupon.buyQuantity ?? 2) + (coupon.getQuantity ?? 1);
      if (unitPrices.length >= groupSize) {
        unitPrices.sort((a, b) => a - b);
        const freeCount = Math.floor(unitPrices.length / groupSize) * (coupon.getQuantity ?? 1);
        couponDiscount = unitPrices.slice(0, freeCount).reduce((sum, p) => sum + p, 0);
      }
    } else if (coupon.type === 'free_shipping') {
      freeShippingByCoupon = true;
    }
  }

  const netMerchandise = Math.max(0, subtotal - couponDiscount);
  const qualifiesFreeShipping =
    netMerchandise === 0 ||
    netMerchandise >= BRAND.freeShippingThresholdInr ||
    freeShippingByCoupon;
  const shippingFee = qualifiesFreeShipping ? 0 : BRAND.standardShippingFeeInr;
  const codFee =
    netMerchandise > 0 && paymentMethod === 'cod' ? BRAND.codFeeInr : 0;
  const grandTotal = netMerchandise + shippingFee + codFee;
  const gstIncluded = Math.round((netMerchandise * 12) / 112);
  const freeShippingRemaining = Math.max(
    0,
    BRAND.freeShippingThresholdInr - netMerchandise,
  );

  return {
    mrpTotal,
    subtotal,
    productDiscount,
    couponDiscount,
    shippingFee,
    codFee,
    gstIncluded,
    grandTotal,
    freeShippingRemaining,
  };
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      coupon: null,
      addItem: (incoming) => {
        const current = get().items;
        const existing = current.find((item) => item.sku === incoming.sku);
        const nextItems = existing
          ? current.map((item) =>
              item.sku === incoming.sku
                ? {
                    ...item,
                    quantity: Math.min(item.maxStock, item.quantity + incoming.quantity),
                  }
                : item,
            )
          : [
              ...current,
              {
                ...incoming,
                quantity: Math.min(incoming.maxStock, Math.max(1, incoming.quantity)),
              },
            ];

        set({ items: nextItems });
        trackEvent({
          event: 'add_to_cart',
          value: incoming.price * incoming.quantity,
          items: [
            {
              item_id: incoming.productId,
              item_name: incoming.name,
              item_variant: `${incoming.color}-${incoming.size}`,
              price: incoming.price,
              quantity: incoming.quantity,
            },
          ],
        });
      },
      removeItem: (sku) => {
        const target = get().items.find((item) => item.sku === sku);
        set({ items: get().items.filter((item) => item.sku !== sku) });
        if (target) {
          trackEvent({
            event: 'remove_from_cart',
            value: target.price * target.quantity,
            items: [
              {
                item_id: target.productId,
                item_name: target.name,
                item_variant: `${target.color}-${target.size}`,
                price: target.price,
                quantity: target.quantity,
              },
            ],
          });
        }
      },
      updateQuantity: (sku, quantity) => {
        if (quantity <= 0) {
          get().removeItem(sku);
          return;
        }
        set({
          items: get().items.map((item) =>
            item.sku === sku
              ? { ...item, quantity: Math.min(item.maxStock, Math.max(1, quantity)) }
              : item,
          ),
        });
      },
      applyCoupon: (coupon) => {
        set({ coupon });
        if (coupon) {
          trackEvent({
            event: 'apply_coupon',
            coupon: coupon.code,
          });
        }
      },
      clearCart: () => set({ items: [], coupon: null }),
    }),
    {
      name: STORAGE_KEYS.cart,
      storage: createJSONStorage(() => safeStorage),
      partialize: (state) => ({ items: state.items, coupon: state.coupon }),
    },
  ),
);
