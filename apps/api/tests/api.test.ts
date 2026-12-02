import request from 'supertest';
import { beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { initializeStorage } from '../src/config/database';

describe('VastraKart API foundation', () => {
  const app = createApp();

  beforeAll(async () => {
    await initializeStorage();
  });

  it('serves health status cleanly in fallback mode', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('ok');
    expect(res.body.data.catalogSummary.products).toBe(24);
  });

  it('lists all 24 seeded products and supports category/search filtering', async () => {
    const allRes = await request(app).get('/api/v1/products');
    expect(allRes.status).toBe(200);
    expect(allRes.body.data.total).toBe(24);
    expect(allRes.body.data.items).toHaveLength(24);

    const searchRes = await request(app).get('/api/v1/products?search=linen');
    expect(searchRes.status).toBe(200);
    expect(searchRes.body.data.total).toBeGreaterThan(0);

    const womenRes = await request(app).get('/api/v1/products?section=women');
    expect(womenRes.status).toBe(200);
    expect(womenRes.body.data.total).toBeGreaterThan(0);
  });

  it('returns categories, banners, coupons, and reviews', async () => {
    const [catRes, banRes, cpnRes, revRes] = await Promise.all([
      request(app).get('/api/v1/categories'),
      request(app).get('/api/v1/banners'),
      request(app).get('/api/v1/coupons'),
      request(app).get('/api/v1/reviews'),
    ]);

    expect(catRes.status).toBe(200);
    expect(catRes.body.data.items).toHaveLength(8);
    expect(banRes.status).toBe(200);
    expect(banRes.body.data.items).toHaveLength(6);
    expect(cpnRes.status).toBe(200);
    expect(cpnRes.body.data.items).toHaveLength(6);
    expect(revRes.status).toBe(200);
    expect(revRes.body.data.items).toHaveLength(12);
  });

  it('validates Indian pincodes and normalizes validation errors', async () => {
    const okRes = await request(app).get('/api/v1/pincode/400001');
    expect(okRes.status).toBe(200);
    expect(okRes.body.data.serviceable).toBe(true);
    expect(okRes.body.data.codAvailable).toBe(true);

    const badRes = await request(app).get('/api/v1/pincode/000123');
    expect(badRes.status).toBe(400);
    expect(badRes.body.success).toBe(false);
    expect(badRes.body.error.code).toBe('VALIDATION_ERROR');
    expect(Array.isArray(badRes.body.error.fields)).toBe(true);
  });
});
