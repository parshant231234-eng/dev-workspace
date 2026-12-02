'use client';

import { create } from 'zustand';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';
import { STORAGE_KEYS } from '@/constants';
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

export interface WishlistItemMeta {
  productId: string;
  name?: string;
  price?: number;
}

export interface WishlistState {
  productIds: string[];
  toggleItem: (item: WishlistItemMeta) => void;
  hasItem: (productId: string) => boolean;
  clearWishlist: () => void;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      productIds: [],
      toggleItem: ({ productId, name, price }) => {
        const exists = get().productIds.includes(productId);
        const nextIds = exists
          ? get().productIds.filter((id) => id !== productId)
          : [...get().productIds, productId];
        set({ productIds: nextIds });

        if (!exists && name) {
          trackEvent({
            event: 'add_to_wishlist',
            value: price ?? 0,
            items: [
              {
                item_id: productId,
                item_name: name,
                price: price ?? 0,
                quantity: 1,
              },
            ],
          });
        }
      },
      hasItem: (productId) => get().productIds.includes(productId),
      clearWishlist: () => set({ productIds: [] }),
    }),
    {
      name: STORAGE_KEYS.wishlist,
      storage: createJSONStorage(() => safeStorage),
      partialize: (state) => ({ productIds: state.productIds }),
    },
  ),
);
