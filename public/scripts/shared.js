const CART_KEY = 'vastrakart_cart_v1';
const WISHLIST_KEY = 'vastrakart_wishlist_v1';
const PIN_KEY = 'vastrakart_pincode_v1';
const PROFILE_KEY = 'vastrakart_profile_v1';

const PIN_CITIES = {
  '400001': 'Mumbai',
  '400050': 'Mumbai',
  '110001': 'New Delhi',
  '560001': 'Bengaluru',
  '500001': 'Hyderabad',
  '600001': 'Chennai',
  '411001': 'Pune',
  '302001': 'Jaipur',
  '700001': 'Kolkata',
  '380001': 'Ahmedabad',
};

export function formatINR(amount) {
  return `₹${Number(amount || 0).toLocaleString('en-IN')}`;
}

export function discountPercent(mrp, price) {
  if (!mrp || mrp <= price) return 0;
  return Math.round(((mrp - price) / mrp) * 100);
}

export function deliveryDateLabel(days = 3) {
  const target = new Date();
  target.setDate(target.getDate() + (Number(days) || 3));
  return target.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}

export function getPinInfo() {
  try {
    const saved = JSON.parse(localStorage.getItem(PIN_KEY) || 'null');
    if (saved?.pincode) return saved;
  } catch {
    // ignore storage errors
  }
  return { pincode: '400001', city: 'Mumbai' };
}

export function setPinInfo(pincode, city = '') {
  const cleanPin = String(pincode || '').trim();
  const resolvedCity = city.trim() || PIN_CITIES[cleanPin] || `PIN ${cleanPin}`;
  const info = { pincode: cleanPin, city: resolvedCity };
  localStorage.setItem(PIN_KEY, JSON.stringify(info));
  return info;
}

export function getCart() {
  try {
    const raw = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

export function saveCart(items) {
  localStorage.setItem(CART_KEY, JSON.stringify(items));
  updateHeaderBadges();
}

export function addToCart(item) {
  const cart = getCart();
  const existing = cart.find(
    (entry) =>
      entry.productId === item.productId &&
      entry.size === item.size &&
      entry.color === item.color,
  );
  if (existing) {
    existing.quantity = Math.min(20, existing.quantity + (item.quantity || 1));
  } else {
    cart.push({
      productId: item.productId,
      size: item.size || 'M',
      color: item.color || 'Default',
      quantity: item.quantity || 1,
    });
  }
  saveCart(cart);
  showToast('Added to Shopping Bag', '/cart', 'View Bag');
}

export function getWishlist() {
  try {
    const raw = JSON.parse(localStorage.getItem(WISHLIST_KEY) || '[]');
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

export function toggleWishlist(productId) {
  const list = getWishlist();
  const idx = list.indexOf(productId);
  let active;
  if (idx === -1) {
    list.push(productId);
    active = true;
    showToast('Saved to Wishlist', '/wishlist', 'View Wishlist');
  } else {
    list.splice(idx, 1);
    active = false;
    showToast('Removed from Wishlist');
  }
  localStorage.setItem(WISHLIST_KEY, JSON.stringify(list));
  updateHeaderBadges();
  return active;
}

export function getProfile() {
  try {
    const raw = JSON.parse(localStorage.getItem(PROFILE_KEY) || 'null');
    if (raw) return raw;
  } catch {
    // ignore
  }
  return {
    fullName: 'Aarav Sharma',
    phone: '9820112233',
    street: '402 Sea Breeze Apartments, Bandra West',
    city: 'Mumbai',
    pincode: '400050',
  };
}

export function saveProfile(profile) {
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
}

export function makeEl(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

export function starText(rating) {
  const full = Math.round(Number(rating || 4.5));
  return '★'.repeat(Math.min(5, Math.max(0, full))) + '☆'.repeat(Math.max(0, 5 - full));
}

export function showToast(message, linkHref = '', linkText = '') {
  let toast = document.getElementById('vk-toast');
  if (!toast) {
    toast = makeEl('div', 'vk-toast');
    toast.id = 'vk-toast';
    document.body.appendChild(toast);
  }
  toast.replaceChildren(makeEl('span', '', message));
  if (linkHref && linkText) {
    const a = makeEl('a', '', linkText);
    a.href = linkHref;
    a.style.color = '#febd69';
    a.style.fontWeight = '700';
    toast.appendChild(a);
  }
  toast.classList.add('open');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove('open'), 3200);
}

export function updateHeaderBadges() {
  const cartCount = getCart().reduce((sum, item) => sum + (item.quantity || 1), 0);
  const wishCount = getWishlist().length;
  const cartEl = document.getElementById('vk-cart-count');
  const wishEl = document.getElementById('vk-wish-count');
  if (cartEl) cartEl.textContent = String(cartCount);
  if (wishEl) wishEl.textContent = String(wishCount);
}

export function renderProductCard(product) {
  const card = makeEl('article', 'product-card');
  const pct = discountPercent(product.mrp, product.price);
  const wished = getWishlist().includes(product.id);

  const media = makeEl('a', 'product-media');
  media.href = `/product?id=${encodeURIComponent(product.id)}`;
  const img = document.createElement('img');
  img.src = product.image;
  img.alt = product.title;
  img.loading = 'lazy';
  media.appendChild(img);

  if (pct >= 35) {
    media.appendChild(makeEl('span', 'deal-tag', `${pct}% OFF`));
  }

  const wishBtn = makeEl('button', `wish-btn ${wished ? 'active' : ''}`);
  wishBtn.type = 'button';
  wishBtn.title = 'Save to Wishlist';
  wishBtn.textContent = wished ? '♥' : '♡';
  wishBtn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    const nowActive = toggleWishlist(product.id);
    wishBtn.classList.toggle('active', nowActive);
    wishBtn.textContent = nowActive ? '♥' : '♡';
  });
  media.appendChild(wishBtn);

  const info = makeEl('div');
  info.appendChild(makeEl('div', 'product-brand', product.brand));

  const titleLink = makeEl('a', 'product-title', product.title);
  titleLink.href = `/product?id=${encodeURIComponent(product.id)}`;
  info.appendChild(titleLink);

  const ratingRow = makeEl('div', 'rating-row');
  ratingRow.appendChild(makeEl('span', 'stars', starText(product.rating)));
  ratingRow.appendChild(
    makeEl('span', '', `${Number(product.rating || 4.5).toFixed(1)} (${product.reviewCount || 0})`),
  );
  info.appendChild(ratingRow);

  const priceRow = makeEl('div', 'price-row');
  priceRow.appendChild(makeEl('span', 'price-now', formatINR(product.price)));
  if (product.mrp > product.price) {
    priceRow.appendChild(makeEl('span', 'price-mrp', formatINR(product.mrp)));
    priceRow.appendChild(makeEl('span', 'price-off', `(${pct}% off)`));
  }
  info.appendChild(priceRow);

  if (product.colors?.length) {
    const swatches = makeEl('div', 'swatch-row');
    for (const c of product.colors.slice(0, 4)) {
      const dot = makeEl('span', 'swatch-dot');
      dot.style.background = c.hex;
      dot.title = c.name;
      swatches.appendChild(dot);
    }
    info.appendChild(swatches);
  }

  const delivery = makeEl('div', 'delivery-note');
  if (product.stock <= 0) {
    const s = makeEl('strong', '', 'Out of Stock');
    s.style.color = '#cc0c39';
    delivery.appendChild(s);
  } else {
    delivery.appendChild(
      makeEl(
        'span',
        '',
        `${product.price >= 999 ? 'FREE delivery' : 'Delivery'} by ${deliveryDateLabel(product.deliveryDays)}`,
      ),
    );
  }
  info.appendChild(delivery);

  const ctaRow = makeEl('div', 'card-cta-row');
  const addBtn = makeEl('button', 'btn btn-primary btn-sm', product.stock > 0 ? 'Add to Bag' : 'Out of Stock');
  addBtn.type = 'button';
  addBtn.disabled = product.stock <= 0;
  addBtn.addEventListener('click', () => {
    addToCart({
      productId: product.id,
      size: product.sizes?.[0] || 'M',
      color: product.colors?.[0]?.name || 'Default',
      quantity: 1,
    });
  });
  ctaRow.appendChild(addBtn);

  card.appendChild(media);
  card.appendChild(info);
  card.appendChild(ctaRow);
  return card;
}

export function initMarketplaceShell(activeCategory = '') {
  const pin = getPinInfo();
  const params = new URLSearchParams(window.location.search);
  const qVal = params.get('q') || '';
  const catVal = params.get('category') || activeCategory || 'all';

  const header = document.createElement('header');
  header.className = 'vk-header';
  header.innerHTML = `
    <div class="vk-topbar">
      <a class="vk-logo" href="/">VastraKart<span class="vk-logo-in">.in</span></a>

      <button type="button" class="vk-deliver-btn" id="vk-pin-btn">
        <span aria-hidden="true">⌖</span>
        <span>
          <span class="vk-deliver-top">Deliver to</span>
          <span class="vk-deliver-main" id="vk-pin-label">${pin.city} ${pin.pincode}</span>
        </span>
      </button>

      <div class="vk-search-wrap">
        <form class="vk-search-form" id="vk-search-form" action="/shop" method="GET">
          <select class="vk-search-cat" name="category" id="vk-search-cat" aria-label="Search category">
            <option value="all">All Clothes</option>
            <option value="Men">Men</option>
            <option value="Women">Women</option>
            <option value="Kids">Kids</option>
            <option value="Ethnic">Ethnic &amp; Festive</option>
            <option value="Activewear">Activewear</option>
            <option value="Footwear">Footwear</option>
            <option value="Accessories">Accessories</option>
          </select>
          <input
            class="vk-search-input"
            type="search"
            name="q"
            id="vk-search-input"
            placeholder="Search shirts, kurtas, denim, hoodies, dresses…"
            autocomplete="off"
          />
          <button class="vk-search-btn" type="submit" aria-label="Search">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4">
              <circle cx="11" cy="11" r="7"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
          </button>
        </form>
        <div class="vk-search-suggest" id="vk-search-suggest"></div>
      </div>

      <div class="vk-nav-actions">
        <a class="vk-nav-link" href="/account">
          <span class="vk-nav-small">Hello, Shopper</span>
          <span class="vk-nav-bold">Account</span>
        </a>
        <a class="vk-nav-link" href="/orders">
          <span class="vk-nav-small">Returns</span>
          <span class="vk-nav-bold">&amp; Orders</span>
        </a>
        <a class="vk-nav-link" href="/wishlist">
          <span class="vk-nav-small">Saved (<span id="vk-wish-count">0</span>)</span>
          <span class="vk-nav-bold">Wishlist</span>
        </a>
        <a class="vk-nav-link vk-cart-link" href="/cart">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M6 6h15l-1.5 9h-12z"></path>
            <circle cx="9" cy="20" r="1.5"></circle>
            <circle cx="18" cy="20" r="1.5"></circle>
            <path d="M6 6L5 3H2"></path>
          </svg>
          <span class="vk-cart-badge" id="vk-cart-count">0</span>
          <span class="vk-nav-bold">Bag</span>
        </a>
      </div>
    </div>

    <nav class="vk-subnav" aria-label="Clothing categories">
      <div class="vk-subnav-inner">
        <a href="/shop">All Clothing</a>
        <a href="/shop?category=Men">Men</a>
        <a href="/shop?category=Women">Women</a>
        <a href="/shop?category=Kids">Kids</a>
        <a href="/shop?category=Ethnic">Ethnic &amp; Festive</a>
        <a href="/shop?category=Activewear">Activewear</a>
        <a href="/shop?category=Footwear">Footwear</a>
        <a href="/shop?category=Accessories">Bags &amp; Accessories</a>
        <a href="/shop?deals=1">Today's Deals</a>
        <a href="/sell" class="seller-pill">+ Sell Clothes (Seller Hub)</a>
      </div>
    </nav>
  `;

  document.body.prepend(header);

  const searchInput = document.getElementById('vk-search-input');
  const searchCat = document.getElementById('vk-search-cat');
  const suggestBox = document.getElementById('vk-search-suggest');
  searchInput.value = qVal;
  if ([...searchCat.options].some((o) => o.value.toLowerCase() === catVal.toLowerCase())) {
    const matched = [...searchCat.options].find(
      (o) => o.value.toLowerCase() === catVal.toLowerCase(),
    );
    if (matched) searchCat.value = matched.value;
  }

  let suggestTimer = null;
  searchInput.addEventListener('input', () => {
    clearTimeout(suggestTimer);
    const term = searchInput.value.trim();
    if (term.length < 2) {
      suggestBox.classList.remove('open');
      return;
    }
    suggestTimer = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/products?q=${encodeURIComponent(term)}&category=${encodeURIComponent(searchCat.value)}`,
        );
        const data = await res.json();
        suggestBox.replaceChildren();
        const matches = (data.items || []).slice(0, 5);
        if (matches.length === 0) {
          suggestBox.classList.remove('open');
          return;
        }
        for (const item of matches) {
          const row = makeEl('a', 'vk-suggest-item');
          row.href = `/product?id=${encodeURIComponent(item.id)}`;
          const img = document.createElement('img');
          img.src = item.image;
          img.alt = item.title;
          const textWrap = makeEl('div');
          textWrap.appendChild(makeEl('div', '', item.title));
          const sub = makeEl('small', '', `${item.brand} • ${formatINR(item.price)}`);
          sub.style.color = '#565959';
          textWrap.appendChild(sub);
          row.appendChild(img);
          row.appendChild(textWrap);
          suggestBox.appendChild(row);
        }
        suggestBox.classList.add('open');
      } catch {
        suggestBox.classList.remove('open');
      }
    }, 180);
  });

  document.addEventListener('click', (e) => {
    if (!header.contains(e.target)) suggestBox.classList.remove('open');
  });

  // PIN code modal
  const pinModal = makeEl('div', 'modal-backdrop');
  pinModal.id = 'vk-pin-modal';
  pinModal.innerHTML = `
    <div class="modal-card">
      <div class="modal-head">
        <span>Choose your delivery location</span>
        <button type="button" class="btn btn-sm" id="vk-pin-close">✕</button>
      </div>
      <div class="modal-body">
        <p style="margin-top:0;font-size:0.86rem;color:#565959;">
          Delivery speeds and courier availability depend on your Indian PIN code.
        </p>
        <form id="vk-pin-form" style="display:flex;gap:8px;margin-bottom:12px;">
          <input id="vk-pin-input" type="text" maxlength="6" placeholder="Enter 6-digit PIN (e.g. 110001)" style="flex:1;padding:8px 10px;border:1px solid #a6a6a6;border-radius:4px;" />
          <button type="submit" class="btn btn-primary">Apply</button>
        </form>
        <div style="display:flex;flex-wrap:wrap;gap:6px;">
          <button type="button" class="pill-btn" data-pin="400001" data-city="Mumbai">Mumbai 400001</button>
          <button type="button" class="pill-btn" data-pin="110001" data-city="New Delhi">Delhi 110001</button>
          <button type="button" class="pill-btn" data-pin="560001" data-city="Bengaluru">Bengaluru 560001</button>
          <button type="button" class="pill-btn" data-pin="302001" data-city="Jaipur">Jaipur 302001</button>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(pinModal);

  document.getElementById('vk-pin-btn').addEventListener('click', () => {
    document.getElementById('vk-pin-input').value = getPinInfo().pincode;
    pinModal.classList.add('open');
  });
  document.getElementById('vk-pin-close').addEventListener('click', () => {
    pinModal.classList.remove('open');
  });
  pinModal.addEventListener('click', (e) => {
    if (e.target === pinModal) pinModal.classList.remove('open');
  });
  document.getElementById('vk-pin-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const val = document.getElementById('vk-pin-input').value.trim();
    if (!/^\d{6}$/.test(val)) {
      showToast('Enter a valid 6-digit PIN code');
      return;
    }
    const updated = setPinInfo(val);
    document.getElementById('vk-pin-label').textContent = `${updated.city} ${updated.pincode}`;
    pinModal.classList.remove('open');
    showToast(`Delivery set to ${updated.city} (${updated.pincode})`);
  });
  pinModal.querySelectorAll('[data-pin]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const updated = setPinInfo(btn.dataset.pin, btn.dataset.city);
      document.getElementById('vk-pin-label').textContent = `${updated.city} ${updated.pincode}`;
      pinModal.classList.remove('open');
      showToast(`Delivery set to ${updated.city} (${updated.pincode})`);
    });
  });

  // Footer
  const footer = makeEl('footer', 'vk-footer');
  footer.innerHTML = `
    <div class="vk-footer-top" id="vk-back-top">Back to top</div>
    <div class="vk-footer-grid">
      <div>
        <h4>Shop Apparel</h4>
        <a href="/shop?category=Men">Men's Shirts, Jeans &amp; Hoodies</a>
        <a href="/shop?category=Women">Women's Dresses, Blazers &amp; Denim</a>
        <a href="/shop?category=Ethnic">Ethnic Kurtas &amp; Festive Sets</a>
        <a href="/shop?category=Kids">Kids' Everyday Clothing</a>
      </div>
      <div>
        <h4>Sports &amp; Lifestyle</h4>
        <a href="/shop?category=Activewear">Activewear &amp; Running Gear</a>
        <a href="/shop?category=Footwear">Everyday Sneakers</a>
        <a href="/shop?category=Accessories">Canvas Totes &amp; Bags</a>
        <a href="/shop?deals=1">Today's Wardrobe Deals</a>
      </div>
      <div>
        <h4>Sell with VastraKart</h4>
        <a href="/sell">Seller Studio — List New Clothes</a>
        <a href="/sell#inventory">Manage Inventory &amp; Pricing</a>
        <a href="/orders">Order Fulfillment &amp; Tracking</a>
      </div>
      <div>
        <h4>Buyer Protection</h4>
        <a href="/orders">Track Your Order</a>
        <a href="/wishlist">Saved Wishlist</a>
        <a href="/account">Account &amp; Saved Addresses</a>
        <a href="/cart">Free Shipping above ₹999 • 14-Day Returns</a>
      </div>
    </div>
    <div class="vk-footer-bottom">
      VastraKart.in — Apparel &amp; Lifestyle Marketplace • UPI, Cards &amp; Cash on Delivery Accepted • GST Inclusive Pricing
    </div>
  `;
  document.body.appendChild(footer);
  document.getElementById('vk-back-top').addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  updateHeaderBadges();
}
