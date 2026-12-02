import type { AnalyticsPayload } from '@/types';

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown>>;
    fbq?: (...args: unknown[]) => void;
  }
}

const META_EVENT_MAP: Record<AnalyticsPayload['event'], string> = {
  view_item_list: 'ViewContent',
  select_item: 'ViewContent',
  view_item: 'ViewContent',
  add_to_cart: 'AddToCart',
  remove_from_cart: 'CustomizeProduct',
  add_to_wishlist: 'AddToWishlist',
  begin_checkout: 'InitiateCheckout',
  add_shipping_info: 'AddPaymentInfo',
  add_payment_info: 'AddPaymentInfo',
  purchase: 'Purchase',
  search: 'Search',
  apply_coupon: 'CustomizeProduct',
  sign_up: 'CompleteRegistration',
  login: 'Lead',
};

const eventListeners = new Set<(payload: AnalyticsPayload) => void>();

export function subscribeAnalytics(listener: (payload: AnalyticsPayload) => void): () => void {
  eventListeners.add(listener);
  return () => {
    eventListeners.delete(listener);
  };
}

/**
 * Dispatches a strongly typed GA4 + Meta Pixel compatible analytics event.
 */
export function trackEvent(payload: AnalyticsPayload): void {
  const normalized: AnalyticsPayload = {
    currency: 'INR',
    ...payload,
  };

  if (typeof window !== 'undefined') {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      event: normalized.event,
      ecommerce: {
        currency: normalized.currency,
        value: normalized.value,
        coupon: normalized.coupon,
        transaction_id: normalized.transaction_id,
        items: normalized.items,
      },
      search_term: normalized.search_term,
      shipping_tier: normalized.shipping_tier,
      payment_type: normalized.payment_type,
      method: normalized.method,
      item_list_name: normalized.item_list_name,
    });

    if (typeof window.fbq === 'function') {
      const fbEvent = META_EVENT_MAP[normalized.event];
      window.fbq('track', fbEvent, {
        value: normalized.value,
        currency: normalized.currency,
        content_ids: normalized.items?.map((item) => item.item_id),
        search_string: normalized.search_term,
      });
    }
  }

  for (const listener of eventListeners) {
    listener(normalized);
  }
}
