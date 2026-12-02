import type { CartItem, CartSummary, Coupon } from '@/types';

export interface CartDrawerContract {
  items: CartItem[];
  summary: CartSummary;
  appliedCoupon: Coupon | null;
}
