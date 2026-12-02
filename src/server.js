import fs from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SEED_ORDERS, SEED_PRODUCTS } from './seed-catalog.js';
import { calculateOrderTotals, createStoreRepository } from './store.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_PUBLIC_DIR = path.resolve(__dirname, '..', 'public');
const DEFAULT_DATA_FILE = path.resolve(__dirname, '..', 'data', 'store.json');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
};

const PAGE_ROUTES = new Map([
  ['/', 'index.html'],
  ['/shop', 'shop.html'],
  ['/product', 'product.html'],
  ['/cart', 'cart.html'],
  ['/checkout', 'checkout.html'],
  ['/orders', 'orders.html'],
  ['/wishlist', 'wishlist.html'],
  ['/account', 'account.html'],
  ['/sell', 'sell.html'],
]);

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(JSON.stringify(payload));
}

async function readJsonBody(req, maxBytes = 1024 * 1024) {
  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    total += chunk.length;
    if (total > maxBytes) {
      throw new Error('Request payload too large');
    }
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) return {};
  return JSON.parse(raw);
}

/**
 * Resolve a static file path inside publicDir while preventing traversal.
 * @param {string} publicDir
 * @param {string} pathname
 */
export function resolveStaticPath(publicDir, pathname) {
  const mappedPage = PAGE_ROUTES.get(pathname);
  const relative = mappedPage || pathname.replace(/^\/+/, '');
  const base = path.resolve(publicDir);
  const target = path.resolve(base, relative);
  if (target !== base && !target.startsWith(`${base}${path.sep}`)) {
    return null;
  }
  return target;
}

/**
 * Create the VastraKart e-commerce storefront & seller API HTTP server.
 * @param {{ publicDir?: string, dataFile?: string }} options
 */
export function createStoreServer({
  publicDir = DEFAULT_PUBLIC_DIR,
  dataFile = DEFAULT_DATA_FILE,
} = {}) {
  const repo = createStoreRepository({
    dataFile,
    seedProducts: SEED_PRODUCTS,
    seedOrders: SEED_ORDERS,
  });

  return http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url || '/', 'http://localhost');
      const { pathname } = url;

      if (req.method === 'GET' && pathname === '/api/health') {
        sendJson(res, 200, {
          status: 'ok',
          store: 'VastraKart',
          timestamp: new Date().toISOString(),
        });
        return;
      }

      if (req.method === 'GET' && pathname === '/api/products') {
        const minPrice = url.searchParams.has('minPrice')
          ? Number(url.searchParams.get('minPrice'))
          : NaN;
        const maxPrice = url.searchParams.has('maxPrice')
          ? Number(url.searchParams.get('maxPrice'))
          : NaN;
        const minRating = url.searchParams.has('minRating')
          ? Number(url.searchParams.get('minRating'))
          : NaN;

        const items = repo.listProducts({
          q: url.searchParams.get('q') || '',
          category: url.searchParams.get('category') || 'all',
          size: url.searchParams.get('size') || '',
          minPrice: Number.isFinite(minPrice) ? minPrice : undefined,
          maxPrice: Number.isFinite(maxPrice) ? maxPrice : undefined,
          minRating: Number.isFinite(minRating) ? minRating : undefined,
          inStock: url.searchParams.get('inStock') === '1',
          dealsOnly: url.searchParams.get('dealsOnly') === '1',
          sort: url.searchParams.get('sort') || 'featured',
        });
        sendJson(res, 200, { items, total: items.length });
        return;
      }

      if (req.method === 'POST' && pathname === '/api/products') {
        const body = await readJsonBody(req);
        const created = repo.addProduct(body);
        sendJson(res, 201, { item: created });
        return;
      }

      const productMatch = /^\/api\/products\/([^/]+)$/.exec(pathname);
      if (productMatch) {
        const productId = decodeURIComponent(productMatch[1]);
        if (req.method === 'GET') {
          const item = repo.getProduct(productId);
          if (!item) {
            sendJson(res, 404, { error: 'Product not found' });
            return;
          }
          sendJson(res, 200, { item });
          return;
        }
        if (req.method === 'PATCH') {
          const body = await readJsonBody(req);
          const updated = repo.updateProduct(productId, body);
          if (!updated) {
            sendJson(res, 404, { error: 'Product not found' });
            return;
          }
          sendJson(res, 200, { item: updated });
          return;
        }
        if (req.method === 'DELETE') {
          const removed = repo.deleteProduct(productId);
          if (!removed) {
            sendJson(res, 404, { error: 'Product not found' });
            return;
          }
          sendJson(res, 200, { deleted: true });
          return;
        }
      }

      const reviewMatch = /^\/api\/products\/([^/]+)\/reviews$/.exec(pathname);
      if (reviewMatch && req.method === 'POST') {
        const productId = decodeURIComponent(reviewMatch[1]);
        const body = await readJsonBody(req);
        const result = repo.addReview(productId, body);
        if (!result) {
          sendJson(res, 404, { error: 'Product not found' });
          return;
        }
        sendJson(res, 201, result);
        return;
      }

      if (req.method === 'POST' && pathname === '/api/cart/quote') {
        const body = await readJsonBody(req);
        const items = Array.isArray(body.items) ? body.items : [];
        if (items.length === 0) {
          sendJson(res, 200, {
            lineItems: [],
            mrpTotal: 0,
            subtotal: 0,
            bagSavings: 0,
            promoDiscount: 0,
            appliedPromo: null,
            shippingFee: 0,
            total: 0,
          });
          return;
        }
        const quote = calculateOrderTotals(items, repo.listProducts(), body.promoCode || '');
        sendJson(res, 200, quote);
        return;
      }

      if (req.method === 'GET' && pathname === '/api/orders') {
        sendJson(res, 200, { orders: repo.listOrders() });
        return;
      }

      if (req.method === 'POST' && pathname === '/api/orders') {
        const body = await readJsonBody(req);
        const order = repo.createOrder(body);
        sendJson(res, 201, { order });
        return;
      }

      if (req.method === 'GET' && pathname === '/api/seller/summary') {
        sendJson(res, 200, repo.getSummary());
        return;
      }

      if (req.method === 'POST' && pathname === '/api/upload-image') {
        const body = await readJsonBody(req, 3 * 1024 * 1024);
        const dataUrl = String(body.dataUrl || '');
        const match = /^data:image\/(png|jpeg|jpg|webp);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
        if (!match) {
          sendJson(res, 400, { error: 'Provide a valid PNG, JPEG, or WebP image.' });
          return;
        }
        const ext = match[1] === 'jpeg' ? 'jpg' : match[1];
        const buffer = Buffer.from(match[2], 'base64');
        if (buffer.length > 2 * 1024 * 1024) {
          sendJson(res, 400, { error: 'Image size must be under 2 MB.' });
          return;
        }
        const uploadDir = path.join(publicDir, 'images', 'uploads');
        await fs.mkdir(uploadDir, { recursive: true });
        const filename = `seller-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
        await fs.writeFile(path.join(uploadDir, filename), buffer);
        sendJson(res, 201, { imagePath: `/images/uploads/${filename}` });
        return;
      }

      if (req.method !== 'GET') {
        sendJson(res, 405, { error: 'Method not allowed' });
        return;
      }

      const filePath = resolveStaticPath(publicDir, pathname);
      if (!filePath) {
        sendJson(res, 403, { error: 'Forbidden' });
        return;
      }

      try {
        const content = await fs.readFile(filePath);
        const ext = path.extname(filePath).toLowerCase();
        res.writeHead(200, {
          'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
          'Cache-Control': ext === '.jpg' || ext === '.webp' ? 'public, max-age=3600' : 'no-cache',
        });
        res.end(content);
      } catch (err) {
        if (err.code === 'ENOENT' || err.code === 'EISDIR') {
          res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
          const notFound = await fs.readFile(path.join(publicDir, '404.html')).catch(() => 'Not Found');
          res.end(notFound);
          return;
        }
        throw err;
      }
    } catch (error) {
      const status =
        error.message?.includes('not found')
          ? 404
          : error.message?.includes('too large')
            ? 413
            : 400;
      sendJson(res, status, { error: error.message || 'Bad request' });
    }
  });
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const port = Number.parseInt(process.env.PORT || '3000', 10);
  const host = process.env.HOST || '0.0.0.0';
  const server = createStoreServer();

  server.listen(port, host, () => {
    console.log(`VastraKart storefront running at http://${host}:${port}`);
  });

  const shutdown = () => {
    server.close(() => process.exit(0));
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}
