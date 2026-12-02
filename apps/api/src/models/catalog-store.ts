import {
  MOCK_BANNERS,
  MOCK_CATEGORIES,
  MOCK_COUPONS,
  MOCK_PRODUCTS,
  MOCK_REVIEWS,
  type Banner,
  type Category,
  type Coupon,
  type Product,
  type Review,
} from '@vastrakart/shared';

export interface NewsletterSubscriber {
  email: string;
  subscribedAt: string;
}

class LocalCatalogStore {
  public readonly products: Product[] = MOCK_PRODUCTS;
  public readonly categories: Category[] = MOCK_CATEGORIES;
  public readonly banners: Banner[] = MOCK_BANNERS;
  public readonly reviews: Review[] = MOCK_REVIEWS;
  public readonly coupons: Coupon[] = MOCK_COUPONS;
  private readonly subscribers = new Map<string, NewsletterSubscriber>();

  public addSubscriber(email: string): { subscriber: NewsletterSubscriber; alreadySubscribed: boolean } {
    const normalized = email.trim().toLowerCase();
    const existing = this.subscribers.get(normalized);
    if (existing) {
      return { subscriber: existing, alreadySubscribed: true };
    }
    const created: NewsletterSubscriber = {
      email: normalized,
      subscribedAt: new Date().toISOString(),
    };
    this.subscribers.set(normalized, created);
    return { subscriber: created, alreadySubscribed: false };
  }

  public getSubscriberCount(): number {
    return this.subscribers.size;
  }
}

export const localCatalogStore = new LocalCatalogStore();
