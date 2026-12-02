import type {
  CouponType,
  Locale,
  NavItem,
  OrderStatus,
} from '../types';

export * from './tokens';

export const PINCODE_REGEX = /^[1-9][0-9]{5}$/;
export const PHONE_REGEX = /^[6-9][0-9]{9}$/;

export const BRAND = {
  name: 'VastraKart',
  tagline: 'Everyday & Festive Indian Wardrobe',
  audience: 'Indian men and women 18-35, tier 1-3 cities, 80% mobile traffic',
  positioning: 'Affordable premium, ₹499 to ₹3,999',
  tone: 'Friendly, confident, light Hinglish/English',
  categoriesSummary:
    'Men (Shirts, T-Shirts, Jeans, Trousers, Jackets, Kurtas) | Women (Tops, Dresses, Kurtis, Jeans, Ethnic) | Kids | Accessories',
  accentColor: '#C9A24D',
  currency: 'INR',
  locale: 'en-IN',
  freeShippingThresholdInr: 999,
  standardShippingFeeInr: 99,
  codFeeInr: 49,
  codMaxOrderInr: 15000,
  returnWindowDays: 7,
  supportPhone: '+91 80 4568 2910',
  supportEmail: 'care@vastrakart.in',
  instagramHandle: '@vastrakart.in',
} as const;

export const ROUTES = {
  home: '/',
  shop: '/shop',
  newArrivals: '/shop?sort=newest',
  bestsellers: '/shop?sort=bestsellers',
  sale: '/sale',
  collections: '/collections',
  lookbook: '/lookbook',
  category: (slug: string) => `/category/${slug}`,
  product: (slug: string) => `/product/${slug}`,
  search: (query?: string) =>
    query ? `/search?q=${encodeURIComponent(query)}` : '/search',
  cart: '/cart',
  checkout: '/checkout',
  orderSuccess: (orderNumber?: string) =>
    orderNumber
      ? `/checkout/success?order=${encodeURIComponent(orderNumber)}`
      : '/checkout/success',
  paymentFailed: '/checkout/failed',
  login: '/login',
  register: '/register',
  forgotPassword: '/forgot-password',
  account: '/account',
  accountOrders: '/account/orders',
  accountAddresses: '/account/addresses',
  wishlist: '/wishlist',
  trackOrder: '/track-order',
  sizeGuide: '/size-guide',
  shippingReturns: '/shipping-returns',
  about: '/about',
  contact: '/contact',
  faq: '/faq',
  privacy: '/privacy',
  terms: '/terms',
  admin: '/admin',
} as const;

export const NAV_STRUCTURE: NavItem[] = [
  {
    id: 'new-arrivals',
    label: 'New Arrivals',
    href: ROUTES.newArrivals,
    featuredBanner: {
      title: 'Monsoon Linen Edit',
      subtitle: 'Breathable handloom weaves starting at ₹1,299',
      href: '/collections?edit=linen',
      imageUrl: '/images/hero-wardrobe.jpg',
    },
    columns: [
      {
        heading: 'Fresh Drops',
        links: [
          { label: 'This Week in Men', href: '/category/men?sort=newest', badge: 'New' },
          { label: 'This Week in Women', href: '/category/women?sort=newest', badge: 'New' },
          { label: 'Festive Capsule 2026', href: '/category/ethnic' },
          { label: 'Kids Everyday Organic', href: '/category/kids' },
        ],
      },
      {
        heading: 'Trending Edits',
        links: [
          { label: 'Bestsellers Across India', href: ROUTES.bestsellers },
          { label: 'Under ₹1,499 Steals', href: '/shop?maxPrice=1499' },
          { label: 'Pure Linen Staples', href: '/search?q=linen' },
          { label: 'Shop the Look', href: ROUTES.lookbook },
        ],
      },
    ],
  },
  {
    id: 'men',
    label: 'Men',
    href: ROUTES.category('men'),
    featuredBanner: {
      title: 'Tailored Indian Smart-Casual',
      subtitle: 'Giza cotton shirts, selvedge denim & festive kurtas',
      href: ROUTES.category('men'),
      imageUrl: '/images/men-linen-shirt.jpg',
    },
    columns: [
      {
        heading: 'Topwear',
        links: [
          { label: 'Linen & Cotton Shirts', href: '/category/shirts-tops?section=men' },
          { label: 'Supima & Oversized Tees', href: '/category/shirts-tops?q=tee' },
          { label: '240GSM Hoodies & Fleece', href: '/category/jackets?q=hoodie' },
          { label: 'Travel Jackets & Overshirts', href: '/category/jackets' },
        ],
      },
      {
        heading: 'Bottomwear & Ethnic',
        links: [
          { label: 'Tapered & Selvedge Jeans', href: '/category/jeans-trousers?section=men' },
          { label: 'Relaxed Pleated Trousers', href: '/category/jeans-trousers?q=trousers' },
          { label: 'Festive Silk & Chikankari Kurtas', href: '/category/ethnic?section=men', badge: 'Festive' },
        ],
      },
    ],
  },
  {
    id: 'women',
    label: 'Women',
    href: ROUTES.category('women'),
    featuredBanner: {
      title: 'Effortless Day-to-Evening',
      subtitle: 'Handblock kurtis, linen midi dresses & tailored suiting',
      href: ROUTES.category('women'),
      imageUrl: '/images/women-midi-dress.jpg',
    },
    columns: [
      {
        heading: 'Westernwear',
        links: [
          { label: 'Dresses & Jumpsuits', href: '/category/women?q=dress' },
          { label: 'Structured Blazers & Tops', href: '/category/shirts-tops?section=women' },
          { label: 'High-Rise Wide-Leg Jeans', href: '/category/jeans-trousers?section=women' },
        ],
      },
      {
        heading: 'Indian Ethnic',
        links: [
          { label: 'Handblock & Chanderi Kurtas', href: '/category/ethnic?section=women' },
          { label: 'Festive Anarkali Sets', href: '/category/ethnic?q=anarkali', badge: 'Trending' },
          { label: 'Everyday Schiffli Kurtis', href: '/category/ethnic?q=kurti' },
        ],
      },
    ],
  },
  {
    id: 'ethnic',
    label: 'Ethnic',
    href: ROUTES.category('ethnic'),
    columns: [
      {
        heading: 'Wedding & Festive',
        links: [
          { label: 'Men Festive Kurta Sets', href: '/category/ethnic?section=men' },
          { label: 'Women Chanderi & Silk Sets', href: '/category/ethnic?section=women' },
          { label: 'Shop Festive Lookbook', href: ROUTES.lookbook },
        ],
      },
      {
        heading: 'Work & Daily Ethnic',
        links: [
          { label: 'Chikankari Straight Kurtas', href: '/category/ethnic?q=chikankari' },
          { label: 'Printed Cotton Kurtis', href: '/category/ethnic?q=kurti' },
        ],
      },
    ],
  },
  {
    id: 'kids',
    label: 'Kids',
    href: ROUTES.category('kids'),
    columns: [
      {
        heading: 'Kids Collective',
        links: [
          { label: 'Organic Cotton Co-ord Sets', href: '/category/kids' },
          { label: 'Everyday T-Shirts & Tees', href: '/category/kids?q=cotton' },
        ],
      },
    ],
  },
  {
    id: 'accessories',
    label: 'Accessories',
    href: ROUTES.category('accessories'),
    columns: [
      {
        heading: 'Bags & Footwear',
        links: [
          { label: 'Canvas Market Totes', href: '/category/accessories?q=tote' },
          { label: 'Minimal Suede Court Sneakers', href: '/category/accessories?q=sneakers' },
        ],
      },
    ],
  },
  {
    id: 'sale',
    label: 'Sale',
    href: ROUTES.sale,
    highlight: true,
    columns: [
      {
        heading: 'Value Offers',
        links: [
          { label: 'Buy 2 Get 1 Free (B2G1)', href: '/sale?coupon=B2G1', badge: 'Hot' },
          { label: 'Flat 30%+ Off Wardrobe', href: '/sale?minDiscount=30' },
          { label: 'Under ₹1,499 Edit', href: '/shop?maxPrice=1499' },
        ],
      },
    ],
  },
];

export interface OrderStatusMeta {
  label: string;
  labelHi: string;
  tone: 'info' | 'warning' | 'success' | 'error' | 'accent';
  description: string;
  stepIndex: number;
}

export const ORDER_STATUSES: Record<OrderStatus, OrderStatusMeta> = {
  pending_payment: {
    label: 'Payment Pending',
    labelHi: 'भुगतान बाकी है',
    tone: 'warning',
    description: 'Waiting for UPI, card, or gateway confirmation.',
    stepIndex: 0,
  },
  confirmed: {
    label: 'Order Confirmed',
    labelHi: 'ऑर्डर कन्फर्म हुआ',
    tone: 'accent',
    description: 'Order verified and queued at our Mumbai/Jaipur warehouse.',
    stepIndex: 1,
  },
  packed: {
    label: 'Packed & Quality Checked',
    labelHi: 'पैक हो चुका है',
    tone: 'info',
    description: 'Garment steamed, tagged, and ready for courier handover.',
    stepIndex: 2,
  },
  shipped: {
    label: 'Shipped',
    labelHi: 'रवाना हो चुका है',
    tone: 'info',
    description: 'In transit with express logistics partner.',
    stepIndex: 3,
  },
  out_for_delivery: {
    label: 'Out for Delivery',
    labelHi: 'डिलीवरी के लिए निकला',
    tone: 'accent',
    description: 'Courier partner is on the way to your address today.',
    stepIndex: 4,
  },
  delivered: {
    label: 'Delivered',
    labelHi: 'डिलीवर हो गया',
    tone: 'success',
    description: 'Delivered successfully. 7-day hassle-free exchange active.',
    stepIndex: 5,
  },
  cancelled: {
    label: 'Cancelled',
    labelHi: 'रद्द किया गया',
    tone: 'error',
    description: 'Order cancelled before dispatch.',
    stepIndex: -1,
  },
  return_requested: {
    label: 'Return Requested',
    labelHi: 'रिटर्न रिक्वेस्टेड',
    tone: 'warning',
    description: 'Doorstep reverse pickup scheduled within 24-48 hours.',
    stepIndex: -1,
  },
  returned: {
    label: 'Returned & Refunded',
    labelHi: 'रिटर्न व रिफंड पूरा',
    tone: 'success',
    description: 'Item received and refund processed to original payment mode.',
    stepIndex: -1,
  },
};

export interface CouponTypeMeta {
  label: string;
  badgeText: string;
  description: string;
}

export const COUPON_TYPES: Record<CouponType, CouponTypeMeta> = {
  percentage: {
    label: 'Percentage Discount',
    badgeText: '% OFF',
    description: 'Applies a percentage saving up to a maximum INR cap.',
  },
  flat: {
    label: 'Flat Instant Savings',
    badgeText: 'FLAT OFF',
    description: 'Deducts a fixed INR amount on eligible order value.',
  },
  buy_x_get_y: {
    label: 'Bundle Offer (B2G1)',
    badgeText: 'BUNDLE',
    description: 'Lowest-priced eligible item is free when bundle count is met.',
  },
  free_shipping: {
    label: 'Complimentary Delivery',
    badgeText: 'FREE SHIP',
    description: 'Waives standard shipping charges at checkout.',
  },
};

export interface SizeChartRow {
  size: string;
  chestOrWaistInches: string;
  shoulderOrHipInches: string;
  lengthOrInseamInches: string;
}

export interface SizeChartSpec {
  id: 'men-topwear' | 'men-bottomwear' | 'women-topwear' | 'women-bottomwear' | 'kids' | 'footwear';
  title: string;
  headers: [string, string, string, string];
  fitNote: string;
  rows: SizeChartRow[];
}

export const SIZE_CHARTS: Record<SizeChartSpec['id'], SizeChartSpec> = {
  'men-topwear': {
    id: 'men-topwear',
    title: 'Men Shirts, Kurtas & Outerwear (Inches)',
    headers: ['Size', 'Chest', 'Shoulder', 'Length'],
    fitNote: 'Tailored Indian block with 0.5-inch breathable ease across the chest.',
    rows: [
      { size: 'S', chestOrWaistInches: '38', shoulderOrHipInches: '17.0', lengthOrInseamInches: '27.5' },
      { size: 'M', chestOrWaistInches: '40', shoulderOrHipInches: '17.8', lengthOrInseamInches: '28.5' },
      { size: 'L', chestOrWaistInches: '42', shoulderOrHipInches: '18.5', lengthOrInseamInches: '29.5' },
      { size: 'XL', chestOrWaistInches: '44', shoulderOrHipInches: '19.3', lengthOrInseamInches: '30.5' },
      { size: 'XXL', chestOrWaistInches: '46', shoulderOrHipInches: '20.0', lengthOrInseamInches: '31.5' },
    ],
  },
  'men-bottomwear': {
    id: 'men-bottomwear',
    title: 'Men Jeans & Trousers (Numeric Waist 28-40)',
    headers: ['Waist', 'Waist (in)', 'Hip (in)', 'Outseam (in)'],
    fitNote: 'Pre-washed 2% elastane weave resists knee bagging.',
    rows: [
      { size: '28', chestOrWaistInches: '29.0', shoulderOrHipInches: '36.5', lengthOrInseamInches: '40.0' },
      { size: '30', chestOrWaistInches: '31.0', shoulderOrHipInches: '38.5', lengthOrInseamInches: '40.5' },
      { size: '32', chestOrWaistInches: '33.0', shoulderOrHipInches: '40.5', lengthOrInseamInches: '41.0' },
      { size: '34', chestOrWaistInches: '35.0', shoulderOrHipInches: '42.5', lengthOrInseamInches: '41.5' },
      { size: '36', chestOrWaistInches: '37.0', shoulderOrHipInches: '44.5', lengthOrInseamInches: '42.0' },
      { size: '38', chestOrWaistInches: '39.0', shoulderOrHipInches: '46.5', lengthOrInseamInches: '42.0' },
      { size: '40', chestOrWaistInches: '41.0', shoulderOrHipInches: '48.5', lengthOrInseamInches: '42.5' },
    ],
  },
  'women-topwear': {
    id: 'women-topwear',
    title: 'Women Kurtis, Dresses & Blazers (Inches)',
    headers: ['Size', 'Bust', 'Waist', 'Hip'],
    fitNote: 'If between two sizes for structured blazers, size up for layering comfort.',
    rows: [
      { size: 'XS', chestOrWaistInches: '32', shoulderOrHipInches: '26', lengthOrInseamInches: '35' },
      { size: 'S', chestOrWaistInches: '34', shoulderOrHipInches: '28', lengthOrInseamInches: '37' },
      { size: 'M', chestOrWaistInches: '36', shoulderOrHipInches: '30', lengthOrInseamInches: '39' },
      { size: 'L', chestOrWaistInches: '38', shoulderOrHipInches: '32', lengthOrInseamInches: '41' },
      { size: 'XL', chestOrWaistInches: '40', shoulderOrHipInches: '34', lengthOrInseamInches: '43' },
      { size: 'XXL', chestOrWaistInches: '42', shoulderOrHipInches: '36', lengthOrInseamInches: '45' },
    ],
  },
  'women-bottomwear': {
    id: 'women-bottomwear',
    title: 'Women High-Rise Denim (Inches)',
    headers: ['Size', 'Waist', 'Hip', 'Inseam'],
    fitNote: 'Designed for a flattering high-rise sit right at the natural navel line.',
    rows: [
      { size: '28', chestOrWaistInches: '28.0', shoulderOrHipInches: '37.0', lengthOrInseamInches: '29.5' },
      { size: '30', chestOrWaistInches: '30.0', shoulderOrHipInches: '39.0', lengthOrInseamInches: '29.5' },
      { size: '32', chestOrWaistInches: '32.0', shoulderOrHipInches: '41.0', lengthOrInseamInches: '30.0' },
      { size: '34', chestOrWaistInches: '34.0', shoulderOrHipInches: '43.0', lengthOrInseamInches: '30.0' },
      { size: '36', chestOrWaistInches: '36.0', shoulderOrHipInches: '45.0', lengthOrInseamInches: '30.5' },
    ],
  },
  kids: {
    id: 'kids',
    title: 'Kids Co-ords & Tees (Age & Inches)',
    headers: ['Age', 'Chest', 'Waist', 'Top Length'],
    fitNote: 'Soft bio-washed cotton with gentle elasticated waistbands for active play.',
    rows: [
      { size: '4-5Y', chestOrWaistInches: '24', shoulderOrHipInches: '21.5', lengthOrInseamInches: '17.5' },
      { size: '6-7Y', chestOrWaistInches: '26', shoulderOrHipInches: '22.5', lengthOrInseamInches: '19.5' },
      { size: '8-9Y', chestOrWaistInches: '28', shoulderOrHipInches: '23.5', lengthOrInseamInches: '21.5' },
      { size: '10-11Y', chestOrWaistInches: '30', shoulderOrHipInches: '25.0', lengthOrInseamInches: '23.5' },
    ],
  },
  footwear: {
    id: 'footwear',
    title: 'Footwear UK / India Sizing (cm)',
    headers: ['UK Size', 'EU Equivalent', 'Foot Length (cm)', 'Fit'],
    fitNote: 'True to standard Indian footwear sizing. Half sizes should pick next integer UK.',
    rows: [
      { size: 'UK 6', chestOrWaistInches: 'EU 40', shoulderOrHipInches: '25.0', lengthOrInseamInches: 'Standard' },
      { size: 'UK 7', chestOrWaistInches: 'EU 41', shoulderOrHipInches: '25.8', lengthOrInseamInches: 'Standard' },
      { size: 'UK 8', chestOrWaistInches: 'EU 42', shoulderOrHipInches: '26.7', lengthOrInseamInches: 'Standard' },
      { size: 'UK 9', chestOrWaistInches: 'EU 43', shoulderOrHipInches: '27.5', lengthOrInseamInches: 'Standard' },
      { size: 'UK 10', chestOrWaistInches: 'EU 44', shoulderOrHipInches: '28.3', lengthOrInseamInches: 'Standard' },
    ],
  },
};

const COPY_DICTIONARIES = {
  en: {
    announcement: [
      'Free Shipping across India above ₹999',
      'Cash on Delivery & Instant UPI Available',
      'Use code WELCOME10 for extra 10% off your first wardrobe order',
    ],
    header: {
      searchPlaceholder: 'Search shirts, kurtas, linen dresses, jeans...',
      accountLabel: 'Account',
      wishlistLabel: 'Wishlist',
      cartLabel: 'Shopping Bag',
      menuLabel: 'Open menu',
    },
    product: {
      quickAdd: 'Quick Add',
      quickView: 'Quick View',
      selectSize: 'Select Size',
      addToBag: 'Add to Bag',
      addedToBag: 'Added to Bag',
      outOfStock: 'Sold Out',
      lowStock: (count: number) => `Only ${count} left in this size`,
      gstInclusive: 'Inclusive of all taxes (GST)',
      sizeGuide: 'Size Guide',
      fabricLabel: 'Fabric',
      fitLabel: 'Fit',
      careLabel: 'Wash & Care',
    },
    delivery: {
      pincodePlaceholder: 'Enter 6-digit pincode',
      checkCta: 'Check Delivery',
      codAvailable: 'Cash on Delivery available for this pincode',
      invalidPincode: 'Enter a valid 6-digit Indian pincode (e.g. 400001)',
      invalidPhone: 'Enter a valid 10-digit Indian mobile number starting with 6-9',
    },
    cart: {
      title: 'Your Shopping Bag',
      emptyTitle: 'Your bag is waiting for your first pick',
      emptyBody: 'Explore crafted Indian linens, everyday denim, and festive kurtas.',
      freeShippingUnlocked: 'You unlocked FREE express delivery across India!',
      freeShippingRemaining: (amount: string) =>
        `Add ${amount} more for FREE express delivery`,
      checkoutCta: 'Proceed to Checkout',
      couponPlaceholder: 'Enter coupon code (e.g. WELCOME10)',
      applyCoupon: 'Apply',
    },
    trustBadges: [
      {
        id: 'returns',
        title: '7-Day Easy Exchanges',
        subtitle: 'Instant size swap with free doorstep pickup',
      },
      {
        id: 'cod',
        title: 'COD & Instant UPI',
        subtitle: 'Pay via GPay, PhonePe, Cards, or cash at doorstep',
      },
      {
        id: 'shipping',
        title: 'Fast Pan-India Dispatch',
        subtitle: 'Ships within 24 hrs across 19,000+ pincodes',
      },
      {
        id: 'craft',
        title: 'GST-Inclusive Craft',
        subtitle: 'Small-batch fabrics, honest prices ₹499 – ₹3,999',
      },
    ],
    errors: {
      genericTitle: 'Something tripped up on our rack',
      genericBody: 'Our server hit a brief snag. Your bag and wishlist stay safe.',
      retry: 'Try Again',
      notFoundTitle: 'This style moved or sold out',
      notFoundBody:
        'The page you looked for is no longer on the rack. Browse our fresh arrivals instead.',
      backHome: 'Back to Home',
      loadingLabel: 'Curating VastraKart styles...',
    },
  },
  hi: {
    announcement: [
      '₹999 से ऊपर के ऑर्डर पर पूरे भारत में मुफ़्त शिपिंग',
      'कैश ऑन डिलीवरी (COD) और तुरंत UPI उपलब्ध',
      'पहले ऑर्डर पर 10% अतिरिक्त छूट के लिए WELCOME10 कोड उपयोग करें',
    ],
    header: {
      searchPlaceholder: 'शर्ट, कुर्ता, लिनन ड्रेस, जींस खोजें...',
      accountLabel: 'अकाउंट',
      wishlistLabel: 'विशलिस्ट',
      cartLabel: 'शॉपिंग बैग',
      menuLabel: 'मेनू खोलें',
    },
    product: {
      quickAdd: 'तुरंत जोड़ें',
      quickView: 'त्वरित झलक',
      selectSize: 'साइज़ चुनें',
      addToBag: 'बैग में जोड़ें',
      addedToBag: 'बैग में जोड़ा गया',
      outOfStock: 'स्टॉक समाप्त',
      lowStock: (count: number) => `इस साइज़ में केवल ${count} पीस बचे हैं`,
      gstInclusive: 'सभी करों सहित (GST शामिल)',
      sizeGuide: 'साइज़ गाइड',
      fabricLabel: 'फ़ैब्रिक',
      fitLabel: 'फ़िट',
      careLabel: 'धुलाई व देखभाल',
    },
    delivery: {
      pincodePlaceholder: '6 अंकों का पिनकोड दर्ज करें',
      checkCta: 'डिलीवरी जाँचें',
      codAvailable: 'इस पिनकोड पर कैश ऑन डिलीवरी उपलब्ध है',
      invalidPincode: 'कृपया 6 अंकों का सही भारतीय पिनकोड दर्ज करें (जैसे 400001)',
      invalidPhone: 'कृपया 6-9 से शुरू होने वाला 10 अंकों का सही मोबाइल नंबर दर्ज करें',
    },
    cart: {
      title: 'आपका शॉपिंग बैग',
      emptyTitle: 'आपका बैग अभी खाली है',
      emptyBody: 'हमारे बेहतरीन लिनन, डेनिम और फेस्टिव कुर्ते एक्सप्लोर करें।',
      freeShippingUnlocked: 'पूरे भारत में मुफ़्त एक्सप्रेस डिलीवरी अनलॉक हो गई!',
      freeShippingRemaining: (amount: string) =>
        `मुफ़्त एक्सप्रेस डिलीवरी के लिए ${amount} का सामान और जोड़ें`,
      checkoutCta: 'चेकआउट पर जाएँ',
      couponPlaceholder: 'कूपन कोड दर्ज करें (जैसे WELCOME10)',
      applyCoupon: 'लागू करें',
    },
    trustBadges: [
      {
        id: 'returns',
        title: '7-दिन आसान एक्सचेंज',
        subtitle: 'घर से मुफ़्त पिकअप के साथ तुरंत साइज़ बदलाव',
      },
      {
        id: 'cod',
        title: 'COD और तुरंत UPI',
        subtitle: 'GPay, PhonePe, कार्ड या डिलीवरी पर नकद भुगतान',
      },
      {
        id: 'shipping',
        title: 'तेज़ पैन-इंडिया डिलीवरी',
        subtitle: '19,000+ पिनकोड पर 24 घंटे में डिस्पैच',
      },
      {
        id: 'craft',
        title: 'GST-सहित वाजिब दाम',
        subtitle: 'बेहतरीन फ़ैब्रिक, ₹499 – ₹3,999 में',
      },
    ],
    errors: {
      genericTitle: 'कुछ तकनीकी अड़चन आ गई',
      genericBody: 'कृपया फिर से प्रयास करें। आपका बैग और विशलिस्ट सुरक्षित है।',
      retry: 'पुनः प्रयास करें',
      notFoundTitle: 'यह स्टाइल उपलब्ध नहीं है',
      notFoundBody: 'आप जिस पेज की तलाश कर रहे हैं वह उपलब्ध नहीं है। नया कलेक्शन देखें।',
      backHome: 'होम पर वापस जाएँ',
      loadingLabel: 'VastraKart कलेक्शन लोड हो रहा है...',
    },
  },
} as const;

export const COPY = COPY_DICTIONARIES.en;

export function getCopy(locale: Locale = 'en') {
  return COPY_DICTIONARIES[locale] ?? COPY_DICTIONARIES.en;
}
