import type { Request, Response } from 'express';
import { getStorageHealth } from '../config/database';
import { localCatalogStore } from '../models/catalog-store';

export const healthController = {
  getHealth(_req: Request, res: Response): void {
    const storage = getStorageHealth();
    res.status(200).json({
      success: true,
      data: {
        status: 'ok',
        service: 'vastrakart-api',
        version: '1.0.0',
        timestamp: new Date().toISOString(),
        storage,
        catalogSummary: {
          products: localCatalogStore.products.length,
          categories: localCatalogStore.categories.length,
          banners: localCatalogStore.banners.length,
          reviews: localCatalogStore.reviews.length,
          coupons: localCatalogStore.coupons.length,
        },
      },
    });
  },
};
