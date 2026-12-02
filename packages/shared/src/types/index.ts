export type Locale = 'en' | 'hi';

export type OrderStatus =
  | 'pending_payment'
  | 'confirmed'
  | 'packed'
  | 'shipped'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled'
  | 'return_requested'
  | 'returned';

export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';

export type PaymentMethod = 'upi' | 'card' | 'netbanking' | 'wallet' | 'cod';

export type CouponType =
  | 'percentage'
  | 'flat'
  | 'buy_x_get_y'
  | 'free_shipping';

export type GenderSection = 'men' | 'women' | 'kids' | 'unisex';

export type FitType =
  | 'Regular Fit'
  | 'Slim Fit'
  | 'Relaxed Fit'
  | 'Tailored Fit'
  | 'Oversized'
  | 'A-Line'
  | 'Wide-Leg'
  | 'Straight Fit';

export type UserRole = 'customer' | 'admin';

export interface ProductColor {
  name: string;
  hex: string;
}

export interface ProductImage {
  url: string;
  alt: string;
  aspectRatio: '3:4';
  isPrimary?: boolean;
  colorName?: string;
}

export interface ProductVariant {
  sku: string;
  size: string;
  color: string;
  colorHex: string;
  stock: number;
  price: number;
  mrp: number;
  images: ProductImage[];
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  shortDescription: string;
  description: string;
  brand: string;
  categorySlug: string;
  categoryName: string;
  section: GenderSection;
  fabric: string;
  fit: FitType;
  careInstructions: string;
  price: number;
  mrp: number;
  discountPercent: number;
  gstRate: 5 | 12;
  colors: ProductColor[];
  sizes: string[];
  sizeType: 'alpha' | 'waist' | 'kids' | 'footwear' | 'free';
  variants: ProductVariant[];
  images: ProductImage[];
  rating: number;
  reviewCount: number;
  badges: string[];
  tags: string[];
  isFeatured: boolean;
  isNewArrival: boolean;
  isBestseller: boolean;
  isActive: boolean;
  createdAt: string;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  section: GenderSection;
  description: string;
  imageUrl: string;
  imageAlt: string;
  productCount: number;
  sortOrder: number;
  isFeatured: boolean;
}

export interface LookbookHotspot {
  id: string;
  productId: string;
  productSlug: string;
  label: string;
  xPercent: number;
  yPercent: number;
}

export interface Banner {
  id: string;
  placement: 'hero' | 'promo_split' | 'lookbook';
  eyebrow: string;
  headline: string;
  subtext: string;
  ctaLabel: string;
  ctaHref: string;
  desktopImageUrl: string;
  mobileImageUrl: string;
  imageAlt: string;
  aspectRatioDesktop: '16:9' | '21:9' | '4:5';
  aspectRatioMobile: '4:5' | '1:1';
  countdownEndsAt?: string;
  hotspots?: LookbookHotspot[];
  sortOrder: number;
  isActive: boolean;
}

export interface Review {
  id: string;
  productId: string;
  authorName: string;
  authorCity: string;
  rating: 1 | 2 | 3 | 4 | 5;
  title: string;
  comment: string;
  sizePurchased: string;
  fitFeedback: 'Runs Small' | 'True to Size' | 'Runs Large';
  verifiedBuyer: boolean;
  helpfulCount: number;
  createdAt: string;
}

export interface Coupon {
  id: string;
  code: string;
  title: string;
  description: string;
  type: CouponType;
  value: number;
  maxDiscountInr?: number;
  minOrderInr: number;
  buyQuantity?: number;
  getQuantity?: number;
  prepaidOnly?: boolean;
  firstOrderOnly?: boolean;
  expiresAt: string;
  isActive: boolean;
}

export interface Address {
  id: string;
  label: 'Home' | 'Work' | 'Other';
  fullName: string;
  phone: string;
  pincode: string;
  line1: string;
  line2?: string;
  landmark?: string;
  city: string;
  state: string;
  isDefault: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  addresses: Address[];
  createdAt: string;
}

export interface CartItem {
  id: string;
  productId: string;
  slug: string;
  name: string;
  sku: string;
  size: string;
  color: string;
  colorHex: string;
  price: number;
  mrp: number;
  quantity: number;
  maxStock: number;
  imageUrl: string;
  imageAlt: string;
}

export interface CartSummary {
  mrpTotal: number;
  subtotal: number;
  productDiscount: number;
  couponDiscount: number;
  shippingFee: number;
  codFee: number;
  gstIncluded: number;
  grandTotal: number;
  freeShippingRemaining: number;
}

export interface Cart {
  items: CartItem[];
  couponCode?: string;
  summary: CartSummary;
}

export interface OrderItem {
  productId: string;
  slug: string;
  name: string;
  sku: string;
  size: string;
  color: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  imageUrl: string;
}

export interface OrderTimelineEvent {
  status: OrderStatus;
  title: string;
  description: string;
  timestamp: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId?: string;
  items: OrderItem[];
  shippingAddress: Omit<Address, 'id' | 'isDefault'>;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  couponCode?: string;
  summary: CartSummary;
  timeline: OrderTimelineEvent[];
  trackingCode?: string;
  estimatedDeliveryDate: string;
  createdAt: string;
}

export interface MegaMenuLink {
  label: string;
  href: string;
  badge?: string;
}

export interface MegaMenuColumn {
  heading: string;
  links: MegaMenuLink[];
}

export interface NavItem {
  id: string;
  label: string;
  href: string;
  highlight?: boolean;
  featuredBanner?: {
    title: string;
    subtitle: string;
    href: string;
    imageUrl: string;
  };
  columns?: MegaMenuColumn[];
}

export type AnalyticsEventName =
  | 'view_item_list'
  | 'select_item'
  | 'view_item'
  | 'add_to_cart'
  | 'remove_from_cart'
  | 'add_to_wishlist'
  | 'begin_checkout'
  | 'add_shipping_info'
  | 'add_payment_info'
  | 'purchase'
  | 'search'
  | 'apply_coupon'
  | 'sign_up'
  | 'login';

export interface AnalyticsItem {
  item_id: string;
  item_name: string;
  item_category?: string;
  item_variant?: string;
  price: number;
  quantity?: number;
}

export interface AnalyticsPayload {
  event: AnalyticsEventName;
  currency?: 'INR';
  value?: number;
  coupon?: string;
  transaction_id?: string;
  search_term?: string;
  shipping_tier?: string;
  payment_type?: PaymentMethod | string;
  method?: string;
  item_list_name?: string;
  items?: AnalyticsItem[];
}

export interface ApiErrorField {
  field: string;
  message: string;
}

export interface ApiError {
  code: string;
  message: string;
  statusCode: number;
  fields?: ApiErrorField[];
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
