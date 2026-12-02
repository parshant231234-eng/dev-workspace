import type { Request, Response } from 'express';
import type { Banner } from '@vastrakart/shared';
import { catalogService, type ProductFilterInput } from '../services/catalog.service';
import { localCatalogStore } from '../models/catalog-store';

export const catalogController = {
  listProducts(req: Request, res: Response): void {
    const query = req.query as unknown as ProductFilterInput;
    const data = catalogService.listProducts(query);
    res.status(200).json({ success: true, data });
  },

  getProduct(req: Request, res: Response): void {
    const slug = String(req.params.slug ?? '');
    const data = catalogService.getProductBySlug(slug);
    res.status(200).json({ success: true, data });
  },

  listCategories(_req: Request, res: Response): void {
    const items = catalogService.listCategories();
    res.status(200).json({ success: true, data: { items } });
  },

  listBanners(req: Request, res: Response): void {
    const placementRaw = typeof req.query.placement === 'string' ? req.query.placement : undefined;
    const placement =
      placementRaw === 'hero' || placementRaw === 'promo_split' || placementRaw === 'lookbook'
        ? (placementRaw as Banner['placement'])
        : undefined;
    const items = catalogService.listBanners(placement);
    res.status(200).json({ success: true, data: { items } });
  },

  listCoupons(_req: Request, res: Response): void {
    const items = catalogService.listCoupons();
    res.status(200).json({ success: true, data: { items } });
  },

  listReviews(req: Request, res: Response): void {
    const productId = typeof req.query.productId === 'string' ? req.query.productId : undefined;
    const items = catalogService.listReviews(productId);
    res.status(200).json({ success: true, data: { items } });
  },

  checkPincode(req: Request, res: Response): void {
    const code = String(req.params.pincode ?? '');
    const estimate = catalogService.checkPincode(code);
    res.status(200).json({ success: true, data: estimate });
  },

  subscribeNewsletter(req: Request, res: Response): void {
    const { email } = req.body as { email: string };
    const { subscriber, alreadySubscribed } = localCatalogStore.addSubscriber(email);
    res.status(alreadySubscribed ? 200 : 201).json({
      success: true,
      data: {
        email: subscriber.email,
        alreadySubscribed,
        couponCode: 'WELCOME10',
      },
      message: alreadySubscribed
        ? 'You are already subscribed! Use WELCOME10 for 10% off your first order.'
        : 'Welcome to VastraKart! Use code WELCOME10 for 10% off above ₹999.',
    });
  },
};
