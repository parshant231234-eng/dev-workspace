export type AdminModuleKey =
  | 'overview'
  | 'products'
  | 'orders'
  | 'coupons'
  | 'customers'
  | 'banners';

export interface AdminNavDescriptor {
  key: AdminModuleKey;
  label: string;
  href: string;
}

export const ADMIN_MODULES: AdminNavDescriptor[] = [
  { key: 'overview', label: 'Store Overview', href: '/admin' },
  { key: 'products', label: 'Catalog & Inventory', href: '/admin?tab=products' },
  { key: 'orders', label: 'Orders & Dispatch', href: '/admin?tab=orders' },
  { key: 'coupons', label: 'Coupons & Offers', href: '/admin?tab=coupons' },
  { key: 'banners', label: 'Banners & Lookbook', href: '/admin?tab=banners' },
];
