import { describe, expect, it } from 'vitest';
import {
  BRAND,
  DESIGN_TOKENS,
  MOCK_BANNERS,
  MOCK_CATEGORIES,
  MOCK_COUPONS,
  MOCK_PRODUCTS,
  MOCK_REVIEWS,
  PHONE_REGEX,
  PINCODE_REGEX,
  calcDiscountPercent,
  cn,
  debounce,
  formatINR,
  indianPhoneSchema,
  indianPincodeSchema,
  slugify,
} from '../src';

describe('@vastrakart/shared foundation', () => {
  it('formats Indian Rupee amounts using en-IN grouping', () => {
    expect(formatINR(129999)).toBe('₹1,29,999');
    expect(formatINR(1699)).toBe('₹1,699');
    expect(formatINR(0)).toBe('₹0');
  });

  it('calculates discount percentage safely', () => {
    expect(calcDiscountPercent(2499, 1699)).toBe(32);
    expect(calcDiscountPercent(1000, 1000)).toBe(0);
    expect(calcDiscountPercent(0, 500)).toBe(0);
    expect(calcDiscountPercent(1000, 1200)).toBe(0);
  });

  it('slugifies titles consistently', () => {
    expect(slugify('Ivory Pure Linen Band-Collar Shirt')).toBe(
      'ivory-pure-linen-band-collar-shirt',
    );
    expect(slugify('  Festive Kurta — 2026!  ')).toBe('festive-kurta-2026');
  });

  it('merges classes with Tailwind conflict resolution', () => {
    expect(cn('px-4 py-2', 'px-6')).toBe('py-2 px-6');
  });

  it('debounces calls and supports cancellation', async () => {
    let count = 0;
    const fn = debounce(() => {
      count += 1;
    }, 25);
    fn();
    fn();
    expect(count).toBe(0);
    await new Promise((r) => setTimeout(r, 40));
    expect(count).toBe(1);

    fn();
    fn.cancel();
    await new Promise((r) => setTimeout(r, 40));
    expect(count).toBe(1);
  });

  it('validates Indian pincodes and +91 mobile numbers', () => {
    expect(PINCODE_REGEX.test('400001')).toBe(true);
    expect(PINCODE_REGEX.test('011001')).toBe(false);
    expect(PHONE_REGEX.test('9876543210')).toBe(true);
    expect(PHONE_REGEX.test('5876543210')).toBe(false);
    expect(indianPincodeSchema.safeParse('560038').success).toBe(true);
    expect(indianPhoneSchema.parse('+91 98765 43210')).toBe('9876543210');
  });

  it('locks brand context to VastraKart + Gold #C9A24D and meets Block 1 mock data counts', () => {
    expect(BRAND.name).toBe('VastraKart');
    expect(DESIGN_TOKENS.colors.accent).toBe('#C9A24D');
    expect(MOCK_PRODUCTS.length).toBeGreaterThanOrEqual(24);
    expect(MOCK_CATEGORIES.length).toBeGreaterThanOrEqual(8);
    expect(MOCK_BANNERS.length).toBeGreaterThanOrEqual(6);
    expect(MOCK_REVIEWS.length).toBeGreaterThanOrEqual(12);
    expect(MOCK_COUPONS.length).toBeGreaterThanOrEqual(6);

    for (const product of MOCK_PRODUCTS) {
      expect(product.variants.length).toBeGreaterThan(0);
      expect(product.colors.length).toBeGreaterThanOrEqual(3);
      expect(product.sizes.length).toBeGreaterThanOrEqual(4);
      expect(product.images[0]?.url.startsWith('/images/')).toBe(true);
    }
  });
});
