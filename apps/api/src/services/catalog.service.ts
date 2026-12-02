import type {
  Banner,
  Category,
  Coupon,
  PaginatedResponse,
  Product,
  Review,
} from '@vastrakart/shared';
import { localCatalogStore } from '../models/catalog-store';
import { AppError } from '../utils/api-error';

export interface ProductFilterInput {
  category?: string;
  section?: 'men' | 'women' | 'kids' | 'unisex';
  search?: string;
  sort?: 'featured' | 'newest' | 'bestsellers' | 'price_asc' | 'price_desc' | 'discount';
  minPrice?: number;
  maxPrice?: number;
  minDiscount?: number;
  size?: string;
  color?: string;
  inStockOnly?: boolean;
  page?: number;
  limit?: number;
}

export interface PincodeEstimate {
  pincode: string;
  serviceable: boolean;
  codAvailable: boolean;
  estimatedDaysMin: number;
  estimatedDaysMax: number;
  hubName: string;
  message: string;
}

const REGION_HUBS: Record<string, { hub: string; minDays: number; maxDays: number; cod: boolean }> = {
  '1': { hub: 'Delhi NCR Automated Hub', minDays: 2, maxDays: 3, cod: true },
  '2': { hub: 'Lucknow / Jaipur Regional Dispatch', minDays: 2, maxDays: 4, cod: true },
  '3': { hub: 'Ahmedabad Textile Hub', minDays: 2, maxDays: 3, cod: true },
  '4': { hub: 'Mumbai Bhiwandi Fulfilment Hub', minDays: 1, maxDays: 2, cod: true },
  '5': { hub: 'Bengaluru / Hyderabad South Hub', minDays: 2, maxDays: 3, cod: true },
  '6': { hub: 'Chennai / Kochi Coastal Hub', minDays: 2, maxDays: 4, cod: true },
  '7': { hub: 'Kolkata East Fulfilment Center', minDays: 2, maxDays: 4, cod: true },
  '8': { hub: 'Patna / Ranchi Express Center', minDays: 3, maxDays: 5, cod: true },
  '9': { hub: 'Army Postal & North-East Service Desk', minDays: 5, maxDays: 7, cod: false },
};

export const catalogService = {
  listProducts(query: ProductFilterInput): PaginatedResponse<Product> {
    let filtered = localCatalogStore.products.filter((product) => product.isActive);

    if (query.category) {
      const cat = query.category.toLowerCase();
      if (cat === 'men' || cat === 'women' || cat === 'kids') {
        filtered = filtered.filter((p) => p.section === cat || p.categorySlug === cat);
      } else {
        filtered = filtered.filter((p) => p.categorySlug === cat);
      }
    }

    if (query.section) {
      filtered = filtered.filter(
        (p) => p.section === query.section || p.section === 'unisex',
      );
    }

    if (query.search) {
      const q = query.search.toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.shortDescription.toLowerCase().includes(q) ||
          p.fabric.toLowerCase().includes(q) ||
          p.categoryName.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q)),
      );
    }

    if (typeof query.minPrice === 'number') {
      filtered = filtered.filter((p) => p.price >= query.minPrice!);
    }

    if (typeof query.maxPrice === 'number') {
      filtered = filtered.filter((p) => p.price <= query.maxPrice!);
    }

    if (typeof query.minDiscount === 'number') {
      filtered = filtered.filter((p) => p.discountPercent >= query.minDiscount!);
    }

    if (query.size) {
      const sizeLower = query.size.toLowerCase();
      filtered = filtered.filter((p) =>
        p.sizes.some((s) => s.toLowerCase() === sizeLower),
      );
    }

    if (query.color) {
      const colorLower = query.color.toLowerCase();
      filtered = filtered.filter((p) =>
        p.colors.some((c) => c.name.toLowerCase().includes(colorLower)),
      );
    }

    if (query.inStockOnly) {
      filtered = filtered.filter((p) => p.variants.some((v) => v.stock > 0));
    }

    const sorted = [...filtered];
    switch (query.sort) {
      case 'newest':
        sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        break;
      case 'bestsellers':
        sorted.sort((a, b) => Number(b.isBestseller) - Number(a.isBestseller) || b.reviewCount - a.reviewCount);
        break;
      case 'price_asc':
        sorted.sort((a, b) => a.price - b.price);
        break;
      case 'price_desc':
        sorted.sort((a, b) => b.price - a.price);
        break;
      case 'discount':
        sorted.sort((a, b) => b.discountPercent - a.discountPercent);
        break;
      case 'featured':
      default:
        sorted.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured) || b.rating - a.rating);
        break;
    }

    const page = query.page ?? 1;
    const limit = query.limit ?? 24;
    const start = (page - 1) * limit;
    const items = sorted.slice(start, start + limit);

    return {
      items,
      total: sorted.length,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(sorted.length / limit)),
    };
  },

  getProductBySlug(slug: string): {
    product: Product;
    reviews: Review[];
    related: Product[];
  } {
    const product = localCatalogStore.products.find(
      (item) => item.slug === slug && item.isActive,
    );
    if (!product) {
      throw new AppError('PRODUCT_NOT_FOUND', 'Requested product was not found', 404);
    }

    const reviews = localCatalogStore.reviews.filter((r) => r.productId === product.id);
    const related = localCatalogStore.products
      .filter((item) => item.id !== product.id && item.section === product.section)
      .slice(0, 4);

    return { product, reviews, related };
  },

  listCategories(): Category[] {
    return [...localCatalogStore.categories].sort((a, b) => a.sortOrder - b.sortOrder);
  },

  listBanners(placement?: Banner['placement']): Banner[] {
    return localCatalogStore.banners
      .filter((b) => b.isActive && (!placement || b.placement === placement))
      .sort((a, b) => a.sortOrder - b.sortOrder);
  },

  listCoupons(): Coupon[] {
    return localCatalogStore.coupons.filter((c) => c.isActive);
  },

  listReviews(productId?: string): Review[] {
    if (productId) {
      return localCatalogStore.reviews.filter((r) => r.productId === productId);
    }
    return localCatalogStore.reviews;
  },

  checkPincode(pincode: string): PincodeEstimate {
    const firstDigit = pincode.charAt(0);
    const region = REGION_HUBS[firstDigit];
    if (!region) {
      return {
        pincode,
        serviceable: false,
        codAvailable: false,
        estimatedDaysMin: 0,
        estimatedDaysMax: 0,
        hubName: 'Unavailable',
        message: 'Delivery is currently unavailable for this pincode.',
      };
    }

    return {
      pincode,
      serviceable: true,
      codAvailable: region.cod,
      estimatedDaysMin: region.minDays,
      estimatedDaysMax: region.maxDays,
      hubName: region.hub,
      message: `Express dispatch from ${region.hub}. Arrives in ${region.minDays}-${region.maxDays} business days.`,
    };
  },
};
