import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Filter and sort products based on marketplace query parameters.
 * @param {Array<object>} products
 * @param {{
 *   q?: string,
 *   category?: string,
 *   size?: string,
 *   minPrice?: number,
 *   maxPrice?: number,
 *   minRating?: number,
 *   inStock?: boolean,
 *   dealsOnly?: boolean,
 *   sort?: string,
 * }} filters
 */
export function queryCatalog(products, filters = {}) {
  const q = (filters.q || '').trim().toLowerCase();
  const category = (filters.category || 'all').trim().toLowerCase();
  const size = (filters.size || '').trim().toUpperCase();
  const minPrice = Number.isFinite(filters.minPrice) ? filters.minPrice : 0;
  const maxPrice = Number.isFinite(filters.maxPrice) ? filters.maxPrice : Infinity;
  const minRating = Number.isFinite(filters.minRating) ? filters.minRating : 0;

  const filtered = products.filter((item) => {
    if (category && category !== 'all') {
      const catMatch =
        item.category.toLowerCase() === category ||
        item.subcategory.toLowerCase() === category ||
        (item.tags || []).some((tag) => tag.toLowerCase() === category);
      if (!catMatch) return false;
    }

    if (q) {
      const haystack = [
        item.title,
        item.brand,
        item.category,
        item.subcategory,
        item.fabric,
        item.description,
        ...(item.tags || []),
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }

    if (size && !(item.sizes || []).some((s) => s.toUpperCase() === size)) {
      return false;
    }

    if (item.price < minPrice || item.price > maxPrice) return false;
    if ((item.rating ?? 0) < minRating) return false;
    if (filters.inStock && item.stock <= 0) return false;
    if (filters.dealsOnly && computeDiscountPercent(item.mrp, item.price) < 35) {
      return false;
    }
    return true;
  });

  const sorted = [...filtered];
  switch (filters.sort) {
    case 'price-asc':
      sorted.sort((a, b) => a.price - b.price);
      break;
    case 'price-desc':
      sorted.sort((a, b) => b.price - a.price);
      break;
    case 'rating':
      sorted.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
      break;
    case 'discount':
      sorted.sort(
        (a, b) =>
          computeDiscountPercent(b.mrp, b.price) - computeDiscountPercent(a.mrp, a.price),
      );
      break;
    case 'newest':
      sorted.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
      break;
    default:
      sorted.sort((a, b) => (b.reviewCount ?? 0) - (a.reviewCount ?? 0));
      break;
  }
  return sorted;
}

/**
 * Compute percentage discount cleanly.
 * @param {number} mrp
 * @param {number} price
 */
export function computeDiscountPercent(mrp, price) {
  if (!mrp || mrp <= price || price <= 0) return 0;
  return Math.round(((mrp - price) / mrp) * 100);
}

/**
 * Calculate cart subtotal, promo savings, shipping, and total in INR.
 * @param {Array<{ productId: string, quantity: number }>} items
 * @param {Array<object>} products
 * @param {string} promoCode
 */
export function calculateOrderTotals(items, products, promoCode = '') {
  const byId = new Map(products.map((p) => [p.id, p]));
  let subtotal = 0;
  let mrpTotal = 0;
  const lineItems = [];

  for (const item of items) {
    const product = byId.get(item.productId);
    if (!product) {
      throw new Error(`Product not found: ${item.productId}`);
    }
    const qty = Math.max(1, Math.min(20, Number.parseInt(item.quantity, 10) || 1));
    if (product.stock < qty) {
      throw new Error(`Only ${product.stock} left for "${product.title}"`);
    }
    subtotal += product.price * qty;
    mrpTotal += Math.max(product.mrp || product.price, product.price) * qty;
    lineItems.push({
      productId: product.id,
      title: product.title,
      brand: product.brand,
      image: product.image,
      size: item.size || product.sizes?.[0] || 'M',
      color: item.color || product.colors?.[0]?.name || 'Default',
      unitPrice: product.price,
      quantity: qty,
      lineTotal: product.price * qty,
    });
  }

  const normalizedPromo = promoCode.trim().toUpperCase();
  let promoDiscount = 0;
  let appliedPromo = null;
  if (normalizedPromo === 'VASTRA10' && subtotal >= 999) {
    promoDiscount = Math.round(subtotal * 0.1);
    appliedPromo = 'VASTRA10 (10% off)';
  } else if (normalizedPromo === 'FIRST200' && subtotal >= 1499) {
    promoDiscount = 200;
    appliedPromo = 'FIRST200 (₹200 flat off)';
  }

  const discountedSubtotal = Math.max(0, subtotal - promoDiscount);
  const shippingFee = discountedSubtotal >= 999 || discountedSubtotal === 0 ? 0 : 79;
  const total = discountedSubtotal + shippingFee;

  return {
    lineItems,
    mrpTotal,
    subtotal,
    bagSavings: Math.max(0, mrpTotal - subtotal),
    promoDiscount,
    appliedPromo,
    shippingFee,
    total,
  };
}

/**
 * Validate and normalize a new seller product submission.
 * @param {object} payload
 */
export function validateNewProduct(payload) {
  const title = String(payload?.title || '').trim();
  const brand = String(payload?.brand || 'VastraKart Seller').trim();
  const category = String(payload?.category || '').trim();
  const subcategory = String(payload?.subcategory || category).trim();
  const price = Number(payload?.price);
  const mrp = Number(payload?.mrp || price);
  const stock = Number.parseInt(payload?.stock ?? 15, 10);
  const fabric = String(payload?.fabric || '100% Cotton').trim();
  const description = String(payload?.description || '').trim();
  const image = String(payload?.image || '').trim();

  if (title.length < 3) throw new Error('Product title must be at least 3 characters.');
  if (!category) throw new Error('Category is required.');
  if (!Number.isFinite(price) || price <= 0) throw new Error('Price must be greater than ₹0.');
  if (!Number.isFinite(mrp) || mrp < price) {
    throw new Error('MRP must be equal to or greater than selling price.');
  }
  if (!Number.isInteger(stock) || stock < 0) {
    throw new Error('Stock must be a non-negative whole number.');
  }

  const rawSizes = Array.isArray(payload?.sizes)
    ? payload.sizes
    : String(payload?.sizes || 'S,M,L,XL')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
  if (rawSizes.length === 0) throw new Error('Provide at least one available size.');

  const colorName = String(payload?.colorName || 'Classic Neutral').trim();
  const colorHex = /^#[0-9a-fA-F]{6}$/.test(String(payload?.colorHex || ''))
    ? payload.colorHex
    : '#374151';

  const safeImage =
    image.startsWith('/images/') || /^https?:\/\//i.test(image)
      ? image
      : '/images/men-linen-shirt.jpg';

  return {
    id: `vk-seller-${crypto.randomBytes(3).toString('hex')}`,
    title,
    brand,
    category,
    subcategory,
    price: Math.round(price),
    mrp: Math.round(mrp),
    stock,
    rating: 4.5,
    reviewCount: 1,
    fabric,
    fit: String(payload?.fit || 'Regular Fit').trim(),
    care: String(payload?.care || 'Machine wash cold, tumble dry low').trim(),
    deliveryDays: Number.parseInt(payload?.deliveryDays ?? 3, 10) || 3,
    seller: String(payload?.seller || 'Your Seller Studio').trim(),
    image: safeImage,
    sizes: rawSizes,
    colors: [{ name: colorName, hex: colorHex }],
    tags: [category.toLowerCase(), subcategory.toLowerCase(), 'new-arrival', 'seller-added'],
    description:
      description ||
      `${title} crafted from ${fabric}. Listed directly via VastraKart Seller Studio.`,
    reviews: [],
    createdAt: new Date().toISOString(),
  };
}

/**
 * Create a file-backed store repository for VastraKart catalog, orders, and reviews.
 * @param {{ dataFile?: string, seedProducts: Array<object>, seedOrders?: Array<object> }} options
 */
export function createStoreRepository({ dataFile, seedProducts, seedOrders = [] }) {
  let state = {
    products: structuredClone(seedProducts),
    orders: structuredClone(seedOrders),
  };

  if (dataFile) {
    try {
      if (fs.existsSync(dataFile)) {
        const parsed = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
        if (Array.isArray(parsed.products) && parsed.products.length > 0) {
          state = {
            products: parsed.products,
            orders: Array.isArray(parsed.orders) ? parsed.orders : [],
          };
        }
      } else {
        fs.mkdirSync(path.dirname(dataFile), { recursive: true });
        fs.writeFileSync(dataFile, JSON.stringify(state, null, 2));
      }
    } catch {
      // Fallback to in-memory seed if data directory is read-only
    }
  }

  function persist() {
    if (!dataFile) return;
    fs.mkdirSync(path.dirname(dataFile), { recursive: true });
    fs.writeFileSync(dataFile, JSON.stringify(state, null, 2));
  }

  return {
    listProducts(filters = {}) {
      return queryCatalog(state.products, filters);
    },
    getProduct(id) {
      return state.products.find((p) => p.id === id) || null;
    },
    addProduct(payload) {
      const product = validateNewProduct(payload);
      state.products.unshift(product);
      persist();
      return product;
    },
    updateProduct(id, patch = {}) {
      const product = state.products.find((p) => p.id === id);
      if (!product) return null;
      if (patch.price !== undefined) {
        const p = Number(patch.price);
        if (!Number.isFinite(p) || p <= 0) throw new Error('Invalid price.');
        product.price = Math.round(p);
        if (product.mrp < product.price) product.mrp = product.price;
      }
      if (patch.stock !== undefined) {
        const s = Number.parseInt(patch.stock, 10);
        if (!Number.isInteger(s) || s < 0) throw new Error('Invalid stock.');
        product.stock = s;
      }
      persist();
      return product;
    },
    deleteProduct(id) {
      const index = state.products.findIndex((p) => p.id === id);
      if (index === -1) return false;
      state.products.splice(index, 1);
      persist();
      return true;
    },
    addReview(productId, payload) {
      const product = state.products.find((p) => p.id === productId);
      if (!product) return null;
      const author = String(payload?.author || 'Verified Shopper').trim() || 'Verified Shopper';
      const rating = Math.max(1, Math.min(5, Number.parseInt(payload?.rating ?? 5, 10) || 5));
      const comment = String(payload?.comment || '').trim();
      if (comment.length < 4) throw new Error('Review comment must be at least 4 characters.');

      const review = {
        id: `rev-${crypto.randomBytes(3).toString('hex')}`,
        author,
        rating,
        comment,
        date: new Date().toISOString().slice(0, 10),
        verified: true,
      };
      product.reviews = [review, ...(product.reviews || [])];
      const totalScore = (product.rating || 4.5) * (product.reviewCount || 0) + rating;
      product.reviewCount = (product.reviewCount || 0) + 1;
      product.rating = Number((totalScore / product.reviewCount).toFixed(1));
      persist();
      return { product, review };
    },
    listOrders() {
      return [...state.orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    },
    getOrder(orderId) {
      return state.orders.find((o) => o.id === orderId) || null;
    },
    createOrder(payload) {
      const items = Array.isArray(payload?.items) ? payload.items : [];
      if (items.length === 0) throw new Error('Your shopping bag is empty.');

      const address = payload?.address || {};
      const fullName = String(address.fullName || '').trim();
      const phone = String(address.phone || '').trim();
      const street = String(address.street || '').trim();
      const city = String(address.city || '').trim();
      const pincode = String(address.pincode || '').trim();

      if (fullName.length < 2) throw new Error('Recipient full name is required.');
      if (!/^\d{10}$/.test(phone)) throw new Error('Enter a valid 10-digit mobile number.');
      if (street.length < 5 || !city) throw new Error('Complete delivery address is required.');
      if (!/^\d{6}$/.test(pincode)) throw new Error('Enter a valid 6-digit Indian PIN code.');

      const paymentMethod = String(payload?.paymentMethod || 'UPI').trim();
      const totals = calculateOrderTotals(items, state.products, payload?.promoCode || '');

      for (const line of totals.lineItems) {
        const product = state.products.find((p) => p.id === line.productId);
        if (product) product.stock = Math.max(0, product.stock - line.quantity);
      }

      const order = {
        id: `VK-${Date.now().toString().slice(-6)}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`,
        createdAt: new Date().toISOString(),
        status: 'Confirmed',
        timeline: ['Order Placed', 'Confirmed', 'Packing at Warehouse'],
        paymentMethod,
        address: { fullName, phone, street, city, pincode },
        ...totals,
      };

      state.orders.unshift(order);
      persist();
      return order;
    },
    getSummary() {
      const totalProducts = state.products.length;
      const totalStock = state.products.reduce((acc, p) => acc + p.stock, 0);
      const totalOrders = state.orders.length;
      const gmv = state.orders.reduce((acc, o) => acc + o.total, 0);
      const categories = {};
      for (const p of state.products) {
        categories[p.category] = (categories[p.category] || 0) + 1;
      }
      return { totalProducts, totalStock, totalOrders, gmv, categories };
    },
  };
}
