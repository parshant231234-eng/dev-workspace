import type { Order, User } from '@/types';

export type AccountSectionTab = 'profile' | 'orders' | 'addresses' | 'wishlist';

export interface AccountDashboardContract {
  user: User | null;
  recentOrders: Order[];
  activeTab: AccountSectionTab;
}
