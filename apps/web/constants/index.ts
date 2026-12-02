export {
  BRAND,
  COPY,
  COUPON_TYPES,
  DESIGN_TOKENS,
  NAV_STRUCTURE,
  ORDER_STATUSES,
  PHONE_REGEX,
  PINCODE_REGEX,
  ROUTES,
  SIZE_CHARTS,
  getCopy,
} from '@vastrakart/shared';

export const QUERY_KEYS = {
  health: ['health'] as const,
  products: (params?: Record<string, unknown>) => ['products', params ?? {}] as const,
  product: (slug: string) => ['product', slug] as const,
  categories: ['categories'] as const,
  banners: (placement?: string) => ['banners', placement ?? 'all'] as const,
  coupons: ['coupons'] as const,
  reviews: (productId?: string) => ['reviews', productId ?? 'all'] as const,
  pincode: (code: string) => ['pincode', code] as const,
} as const;

export const STORAGE_KEYS = {
  cart: 'vastrakart_cart_v1',
  wishlist: 'vastrakart_wishlist_v1',
  recentlyViewed: 'vastrakart_recent_v1',
  accessToken: 'vastrakart_access_token',
  locale: 'vastrakart_locale',
} as const;
