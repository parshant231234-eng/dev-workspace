import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { SEED_ORDERS, SEED_PRODUCTS } from '../src/seed-catalog.js';
import { createStoreServer, resolveStaticPath } from '../src/server.js';
import {
  calculateOrderTotals,
  computeDiscountPercent,
  createStoreRepository,
  queryCatalog,
  validateNewProduct,
} from '../src/store.js';

test('queryCatalog filters by category, query, size, price, and deals', () => {
  const menShirts = queryCatalog(SEED_PRODUCTS, { category: 'Men', q: 'linen' });
  assert.equal(menShirts.length, 1);
  assert.equal(menShirts[0].id, 'vk-men-linen-01');

  const sizeXs = queryCatalog(SEED_PRODUCTS, { size: 'XS' });
  assert.ok(sizeXs.every((p) => p.sizes.includes('XS')));

  const under1500 = queryCatalog(SEED_PRODUCTS, { maxPrice: 1500, sort: 'price-asc' });
  assert.ok(under1500.length >= 2);
  assert.ok(under1500[0].price <= under1500[1].price);

  const deals = queryCatalog(SEED_PRODUCTS, { dealsOnly: true });
  assert.ok(deals.every((p) => computeDiscountPercent(p.mrp, p.price) >= 35));
});

test('calculateOrderTotals applies promo codes and free shipping above ₹999', () => {
  const smallQuote = calculateOrderTotals(
    [{ productId: 'vk-kids-set-01', quantity: 1 }],
    SEED_PRODUCTS,
    'VASTRA10',
  );
  // ₹999 with 10% promo -> ₹899 (< ₹999), so ₹79 shipping applies
  assert.equal(smallQuote.subtotal, 999);
  assert.equal(smallQuote.promoDiscount, 100);
  assert.equal(smallQuote.shippingFee, 79);
  assert.equal(smallQuote.total, 978);

  const freeShipQuote = calculateOrderTotals(
    [{ productId: 'vk-men-linen-01', quantity: 1 }],
    SEED_PRODUCTS,
    'FIRST200',
  );
  assert.equal(freeShipQuote.subtotal, 1499);
  assert.equal(freeShipQuote.promoDiscount, 200);
  assert.equal(freeShipQuote.shippingFee, 0);
  assert.equal(freeShipQuote.total, 1299);
});

test('validateNewProduct rejects invalid inputs and normalizes valid listings', () => {
  assert.throws(() => validateNewProduct({ title: 'Hi', category: 'Men', price: 500 }), /3 characters/);
  assert.throws(
    () => validateNewProduct({ title: 'Oxford Shirt', category: 'Men', price: 1500, mrp: 1200 }),
    /MRP/,
  );

  const created = validateNewProduct({
    title: 'Handspun Khadi Shirt',
    brand: 'Gramin Loom',
    category: 'Men',
    subcategory: 'Shirts',
    price: 1399,
    mrp: 1999,
    stock: 20,
    sizes: 'M, L, XL',
  });
  assert.equal(created.price, 1399);
  assert.deepEqual(created.sizes, ['M', 'L', 'XL']);
  assert.ok(created.id.startsWith('vk-seller-'));
});

test('createStoreRepository supports seller CRUD, reviews, and order stock deduction', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'vk-repo-'));
  const dataFile = path.join(tmpDir, 'store.json');

  try {
    const repo = createStoreRepository({
      dataFile,
      seedProducts: SEED_PRODUCTS,
      seedOrders: SEED_ORDERS,
    });

    const added = repo.addProduct({
      title: 'Festive Banarasi Silk Stole',
      category: 'Ethnic',
      price: 1199,
      mrp: 1899,
      stock: 10,
      sizes: 'One Size',
    });
    assert.equal(repo.getProduct(added.id)?.stock, 10);

    const updated = repo.updateProduct(added.id, { price: 1099, stock: 8 });
    assert.equal(updated.price, 1099);
    assert.equal(updated.stock, 8);

    const revRes = repo.addReview(added.id, {
      author: 'Neha',
      rating: 5,
      comment: 'Soft woven silk and crisp border!',
    });
    assert.equal(revRes.product.reviewCount, 2);

    const order = repo.createOrder({
      items: [{ productId: added.id, quantity: 2, size: 'One Size', color: 'Classic Neutral' }],
      paymentMethod: 'UPI',
      address: {
        fullName: 'Neha Kulkarni',
        phone: '9820123456',
        street: '14 FC Road',
        city: 'Pune',
        pincode: '411004',
      },
    });
    assert.ok(order.id.startsWith('VK-'));
    assert.equal(repo.getProduct(added.id).stock, 6);
    assert.equal(repo.deleteProduct(added.id), true);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('resolveStaticPath prevents directory traversal', () => {
  assert.equal(resolveStaticPath('/srv/public', '/../../etc/passwd'), null);
  assert.ok(resolveStaticPath('/srv/public', '/shop')?.endsWith('/srv/public/shop.html'));
});

test('HTTP server serves all marketplace pages and handles API lifecycle', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'vk-http-'));
  const server = createStoreServer({ dataFile: path.join(tmpDir, 'store.json') });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    for (const route of ['/', '/shop', '/product', '/cart', '/checkout', '/orders', '/wishlist', '/account', '/sell']) {
      const res = await fetch(`${baseUrl}${route}`);
      assert.equal(res.status, 200, `Expected 200 for ${route}`);
    }

    const cssRes = await fetch(`${baseUrl}/styles/marketplace.css`);
    assert.equal(cssRes.status, 200);

    const imgRes = await fetch(`${baseUrl}/images/men-linen-shirt.jpg`);
    assert.equal(imgRes.status, 200);

    const createRes = await fetch(`${baseUrl}/api/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Merino Wool Crewneck Sweater',
        brand: 'NorthLoop',
        category: 'Men',
        subcategory: 'Sweaters',
        price: 2499,
        mrp: 3999,
        stock: 15,
        sizes: 'S,M,L,XL',
      }),
    });
    assert.equal(createRes.status, 201);
    const { item } = await createRes.json();

    const quoteRes = await fetch(`${baseUrl}/api/cart/quote`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        items: [{ productId: item.id, quantity: 1 }],
        promoCode: 'VASTRA10',
      }),
    });
    assert.equal(quoteRes.status, 200);
    const quote = await quoteRes.json();
    assert.equal(quote.total, 2249);

    const notFoundRes = await fetch(`${baseUrl}/no-such-page`);
    assert.equal(notFoundRes.status, 404);
  } finally {
    await new Promise((resolve) => server.close(resolve));
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
