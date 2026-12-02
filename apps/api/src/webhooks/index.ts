import crypto from 'node:crypto';
import { Router, type Request, type Response } from 'express';
import { config } from '../config/env';

export function verifyHmacSha256Signature(
  payload: string,
  signature: string,
  secret: string,
): boolean {
  if (!secret || !signature) {
    return false;
  }
  const expected = crypto.createHmac('sha256', secret).update(payload).digest('hex');
  const expectedBuf = Buffer.from(expected, 'utf8');
  const actualBuf = Buffer.from(signature, 'utf8');
  if (expectedBuf.length !== actualBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

export function createWebhookRouter(): Router {
  const router = Router();

  router.post('/razorpay', (req: Request, res: Response): void => {
    const signature = String(req.headers['x-razorpay-signature'] ?? '');
    if (!config.razorpayWebhookSecret) {
      res.status(503).json({
        success: false,
        error: {
          code: 'WEBHOOK_NOT_CONFIGURED',
          message: 'RAZORPAY_WEBHOOK_SECRET is not configured yet.',
          statusCode: 503,
        },
      });
      return;
    }

    const rawBody = JSON.stringify(req.body ?? {});
    const valid = verifyHmacSha256Signature(rawBody, signature, config.razorpayWebhookSecret);
    if (!valid) {
      res.status(401).json({
        success: false,
        error: {
          code: 'INVALID_WEBHOOK_SIGNATURE',
          message: 'Webhook signature verification failed.',
          statusCode: 401,
        },
      });
      return;
    }

    res.status(200).json({ success: true, data: { received: true } });
  });

  return router;
}
