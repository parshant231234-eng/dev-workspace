import { afterEach, describe, expect, it, vi } from 'vitest';
import { MOCK_COUPONS, MOCK_PRODUCTS } from '@vastrakart/shared';
import { ApiClientError, apiClient } from '../lib/api/client';
import { subscribeAnalytics, trackEvent } from '../lib/analytics';
import { calculateCartSummary } from '../store/cart';
import type { CartItem } from '../types';

function makeCartItem(productIndex: number, quantity = 1): CartItem {
  const product = MOCK_PRODUCTS[productIndex]!;
  const variant = product.variants[0]!;
  return {
    id: `${product.id}-${variant.sku}`,
    productId: product.id,
    slug: product.slug,
    name: product.name,
    sku: variant.sku,
    size: variant.size,
    color: variant.color,
    colorHex: variant.colorHex,
    price: variant.price,
    mrp: variant.mrp,
    quantity,
    maxStock: variant.stock,
    imageUrl: product.images[0]!.url,
    imageAlt: product.images[0]!.alt,
  };
}

describe('@vastrakart/web foundation', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('normalizes HTTP API error responses into { code, message, statusCode, fields }', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            success: false,
            error: {
              code: 'VALIDATION_ERROR',
              message: 'Invalid pincode',
              statusCode: 400,
              fields: [{ field: 'pincode', message: 'Must be 6 digits' }],
            },
          }),
          { status: 400, headers: { 'content-type': 'application/json' } },
        ),
      ),
    );

    await expect(apiClient.get('/pincode/000000', { skipAuth: true })).rejects.toMatchObject({
      name: 'ApiClientError',
      code: 'VALIDATION_ERROR',
      statusCode: 400,
      fields: [{ field: 'pincode', message: 'Must be 6 digits' }],
    });
  });

  it('attempts silent refresh on 401 and retries original request', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ error: { code: 'UNAUTHORIZED', message: 'Expired', statusCode: 401 } }), {
          status: 401,
          headers: { 'content-type': 'application/json' },
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ success: true, data: { accessToken: 'new-token-123' } }), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ success: true, data: { profile: 'ok' } }), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        }),
      );

    vi.stubGlobal('fetch', fetchMock);
    const data = await apiClient.get<{ profile: string }>('/account/me');
    expect(data.profile).toBe('ok');
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it('throws ApiClientError on network failure', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    await expect(apiClient.get('/health', { skipAuth: true })).rejects.toBeInstanceOf(
      ApiClientError,
    );
  });

  it('computes cart summary with Indian free shipping, COD fee, and B2G1 discounts', () => {
    const items = [makeCartItem(0, 1), makeCartItem(5, 1), makeCartItem(1, 1)];
    const b2g1 = MOCK_COUPONS.find((c) => c.code === 'B2G1')!;
    const summary = calculateCartSummary(items, b2g1, 'cod');

    expect(summary.subtotal).toBe(1699 + 799 + 1499);
    expect(summary.couponDiscount).toBe(799);
    expect(summary.shippingFee).toBe(0);
    expect(summary.codFee).toBe(49);
    expect(summary.grandTotal).toBe(1699 + 1499 + 49);
  });

  it('emits typed analytics events to listeners', () => {
    const received: string[] = [];
    const unsubscribe = subscribeAnalytics((payload) => {
      received.push(payload.event);
    });

    trackEvent({
      event: 'view_item_list',
      item_list_name: 'Foundation Catalog',
      items: [{ item_id: 'prod-01', item_name: 'Linen Shirt', price: 1699 }],
    });
    unsubscribe();

    expect(received).toEqual(['view_item_list']);
  });
});
