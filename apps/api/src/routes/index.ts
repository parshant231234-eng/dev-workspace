import { Router } from 'express';
import { z } from 'zod';
import {
  newsletterSchema,
  pincodeCheckSchema,
  productQuerySchema,
} from '../validators';
import { validateBody, validateParams, validateQuery } from '../middleware/validate';
import { healthController } from '../controllers/health.controller';
import { catalogController } from '../controllers/catalog.controller';

const slugParamSchema = z.object({
  slug: z.string().trim().min(1),
});

export function createApiRouter(): Router {
  const router = Router();

  router.get('/health', healthController.getHealth);

  router.get('/products', validateQuery(productQuerySchema), catalogController.listProducts);
  router.get('/products/:slug', validateParams(slugParamSchema), catalogController.getProduct);

  router.get('/categories', catalogController.listCategories);
  router.get('/banners', catalogController.listBanners);
  router.get('/coupons', catalogController.listCoupons);
  router.get('/reviews', catalogController.listReviews);

  router.get(
    '/pincode/:pincode',
    validateParams(pincodeCheckSchema),
    catalogController.checkPincode,
  );

  router.post(
    '/newsletter/subscribe',
    validateBody(newsletterSchema),
    catalogController.subscribeNewsletter,
  );

  return router;
}
