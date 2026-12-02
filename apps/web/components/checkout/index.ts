import type { Address, PaymentMethod } from '@/types';

export type CheckoutStepId = 'address' | 'delivery' | 'payment' | 'review';

export interface CheckoutDraftContract {
  activeStep: CheckoutStepId;
  shippingAddress: Address | null;
  paymentMethod: PaymentMethod;
  couponCode: string | null;
}
