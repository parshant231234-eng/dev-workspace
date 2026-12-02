const CART_KEY = 'vastrakart_cart_v1';
const WISHLIST_KEY = 'vastrakart_wishlist_v1';
const RECENT_KEY = 'vastrakart_recent_v1';
const PIN_KEY = 'vastrakart_pincode_v1';
const PROFILE_KEY = 'vastrakart_profile_v1';

const HOVER_PAIR_IMAGES = {
  'vk-men-linen-01': '/images/men-denim-jeans.jpg',
  'vk-women-kurta-01': '/images/women-midi-dress.jpg',
  'vk-men-jeans-01': '/images/men-linen-shirt.jpg',
  'vk-women-dress-01': '/images/women-blazer.jpg',
  'vk-men-hoodie-01': '/images/active-windbreaker.jpg',
  'vk-women-blazer-01': '/images/women-jeans.jpg',
  'vk-men-festive-01': '/images/men-linen-shirt.jpg',
  'vk-women-jeans-01': '/images/women-kurta.jpg',
  'vk-kids-set-01': '/images/men-hoodie.jpg',
  'vk-active-wind-01': '/images/footwear-sneakers.jpg',
  'vk-foot-sneaker-01': '/images/accessories-tote.jpg',
  'vk-acc-tote-01': '/images/women-blazer.jpg',
};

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

export function getRecentlyViewed() {
  try {
    const raw = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
    if (Array.isArray(raw) && raw.length > 0) return raw;
  } catch {
    // ignore
  }
  return ['vk-men-linen-01', 'vk-women-kurta-01', 'vk-men-jeans-01', 'vk-foot-sneaker-01'];
}

export function trackRecentlyViewed(productId) {
  if (!productId) return;
  const current = getRecentlyViewed().filter((id) => id !== productId);
  current.unshift(productId);
  localStorage.setItem(RECENT_KEY, JSON.stringify(current.slice(0, 8)));
}

export function addToCart(item, openDrawer = true) {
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
  trackRecentlyViewed(item.productId);
  saveCart(cart);
  if (openDrawer) {
    openBagDrawer();
  } else {
    showToast('Added to Bag', '/cart', 'View Bag');
  }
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
    showToast('Saved to Wishlist', '/wishlist', 'View Saved');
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
    a.style.color = '#FF5A5F';
    a.style.fontWeight = '700';
    toast.appendChild(a);
  }
  toast.classList.add('open');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove('open'), 2800);
}

export function updateHeaderBadges() {
  const cartCount = getCart().reduce((sum, item) => sum + (item.quantity || 1), 0);
  const wishCount = getWishlist().length;
  const cartEl = document.getElementById('vk-cart-count');
  const wishEl = document.getElementById('vk-wish-count');
  if (cartEl) cartEl.textContent = String(cartCount);
  if (wishEl) wishEl.textContent = String(wishCount);
}

export async function renderBagDrawer() {
  const body = document.getElementById('vk-drawer-body');
  const foot = document.getElementById('vk-drawer-foot');
  if (!body || !foot) return;

  const cart = getCart();
  const res = await fetch('/api/cart/quote', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ items: cart }),
  });
  const quote = await res.json();
  const items = quote.lineItems || [];

  body.replaceChildren();
  foot.replaceChildren();

  if (items.length === 0) {
    const empty = makeEl('div');
    empty.style.padding = '32px 0';
    empty.style.textAlign = 'center';
    empty.appendChild(makeEl('p', '', 'Your bag is currently empty.'));
    const browse = makeEl('a', 'btn btn-accent btn-sm', 'Shop New Arrivals');
    browse.href = '/shop';
    empty.appendChild(browse);
    body.appendChild(empty);
    return;
  }

  const shipNote = makeEl('div');
  shipNote.style.padding = '9px 12px';
  shipNote.style.borderRadius = '8px';
  shipNote.style.background = '#F7F5F2';
  shipNote.style.border = '1px solid rgba(17,17,17,0.1)';
  shipNote.style.fontSize = '0.84rem';
  shipNote.style.fontWeight = '600';
  shipNote.style.marginBottom = '12px';
  shipNote.textContent =
    quote.shippingFee === 0
      ? '✓ Free Shipping unlocked on your order'
      : `Add ${formatINR(999 - quote.subtotal)} more for Free Shipping`;
  body.appendChild(shipNote);

  items.forEach((line, idx) => {
    const row = makeEl('div');
    row.style.display = 'grid';
    row.style.gridTemplateColumns = '68px minmax(0, 1fr)';
    row.style.gap = '12px';
    row.style.padding = '12px 0';
    row.style.borderBottom = '1px solid rgba(17,17,17,0.1)';

    const img = document.createElement('img');
    img.src = line.image;
    img.alt = line.title;
    img.style.width = '68px';
    img.style.height = '88px';
    img.style.objectFit = 'cover';
    img.style.borderRadius = '8px';
    img.style.background = '#F7F5F2';

    const info = makeEl('div');
    const title = makeEl('a', '', line.title);
    title.href = `/product?id=${encodeURIComponent(line.productId)}`;
    title.style.fontWeight = '600';
    title.style.fontSize = '0.9rem';
    title.style.display = 'block';
    info.appendChild(title);

    const meta = makeEl('div', '', `Size ${line.size} • ${line.color}`);
    meta.style.fontSize = '0.8rem';
    meta.style.color = '#6B6B6B';
    meta.style.margin = '2px 0 8px';
    info.appendChild(meta);

    const bottom = makeEl('div');
    bottom.style.display = 'flex';
    bottom.style.justifyContent = 'space-between';
    bottom.style.alignItems = 'center';

    const qtyControls = makeEl('div');
    qtyControls.style.display = 'inline-flex';
    qtyControls.style.alignItems = 'center';
    qtyControls.style.border = '1px solid rgba(17,17,17,0.15)';
    qtyControls.style.borderRadius = '6px';

    const decBtn = makeEl('button', '', '−');
    decBtn.type = 'button';
    decBtn.style.border = 'none';
    decBtn.style.background = 'transparent';
    decBtn.style.padding = '2px 9px';
    decBtn.style.cursor = 'pointer';
    decBtn.addEventListener('click', () => {
      const next = getCart();
      if (next[idx].quantity > 1) {
        next[idx].quantity -= 1;
      } else {
        next.splice(idx, 1);
      }
      saveCart(next);
      renderBagDrawer();
    });

    const qtyVal = makeEl('span', '', String(line.quantity));
    qtyVal.style.fontSize = '0.82rem';
    qtyVal.style.fontWeight = '700';

    const incBtn = makeEl('button', '', '+');
    incBtn.type = 'button';
    incBtn.style.border = 'none';
    incBtn.style.background = 'transparent';
    incBtn.style.padding = '2px 9px';
    incBtn.style.cursor = 'pointer';
    incBtn.addEventListener('click', () => {
      const next = getCart();
      next[idx].quantity = Math.min(20, next[idx].quantity + 1);
      saveCart(next);
      renderBagDrawer();
    });

    qtyControls.appendChild(decBtn);
    qtyControls.appendChild(qtyVal);
    qtyControls.appendChild(incBtn);

    bottom.appendChild(qtyControls);
    bottom.appendChild(makeEl('strong', '', formatINR(line.lineTotal)));
    info.appendChild(bottom);

    row.appendChild(img);
    row.appendChild(info);
    body.appendChild(row);
  });

  const subRow = makeEl('div', 'summary-line');
  subRow.appendChild(makeEl('span', '', 'Subtotal'));
  subRow.appendChild(makeEl('strong', '', formatINR(quote.subtotal)));
  foot.appendChild(subRow);

  const btnRow = makeEl('div');
  btnRow.style.display = 'grid';
  btnRow.style.gridTemplateColumns = '1fr 1fr';
  btnRow.style.gap = '8px';
  btnRow.style.marginTop = '10px';

  const bagBtn = makeEl('a', 'btn btn-sm', 'View Cart');
  bagBtn.href = '/cart';
  const checkBtn = makeEl('a', 'btn btn-accent btn-sm', 'Checkout →');
  checkBtn.href = '/checkout';

  btnRow.appendChild(bagBtn);
  btnRow.appendChild(checkBtn);
  foot.appendChild(btnRow);
}

export function openBagDrawer() {
  const backdrop = document.getElementById('vk-drawer-backdrop');
  const drawer = document.getElementById('vk-bag-drawer');
  if (!backdrop || !drawer) return;
  backdrop.classList.add('open');
  drawer.classList.add('open');
  renderBagDrawer();
}

export function closeBagDrawer() {
  document.getElementById('vk-drawer-backdrop')?.classList.remove('open');
  document.getElementById('vk-bag-drawer')?.classList.remove('open');
}

export function renderProductCard(product, { isCarousel = false } = {}) {
  const card = makeEl('article', isCarousel ? 'product-card carousel-item' : 'product-card');
  const pct = discountPercent(product.mrp, product.price);
  const wished = getWishlist().includes(product.id);
  let selectedSize = product.sizes?.[0] || 'M';
  const hoverImage = HOVER_PAIR_IMAGES[product.id] || product.image;

  const media = makeEl('div', 'product-media');
  const link = document.createElement('a');
  link.href = `/product?id=${encodeURIComponent(product.id)}`;
  link.addEventListener('click', () => trackRecentlyViewed(product.id));

  const img1 = document.createElement('img');
  img1.src = product.image;
  img1.alt = product.title;
  img1.loading = 'lazy';
  link.appendChild(img1);

  if (hoverImage && hoverImage !== product.image) {
    const img2 = document.createElement('img');
    img2.className = 'img-hover';
    img2.src = hoverImage;
    img2.alt = `${product.title} alternate view`;
    img2.loading = 'lazy';
    link.appendChild(img2);
  }
  media.appendChild(link);

  if (isCarousel) {
    media.appendChild(makeEl('span', 'bestseller-tag', 'Bestseller'));
  } else if (pct > 0) {
    media.appendChild(makeEl('span', 'deal-tag', `-${pct}%`));
  }

  if (product.stock > 0 && product.stock <= 32) {
    media.appendChild(makeEl('span', 'urgency-tag', 'Only 3 left'));
  }

  const wishBtn = makeEl('button', `wish-btn ${wished ? 'active' : ''}`);
  wishBtn.type = 'button';
  wishBtn.setAttribute('aria-label', 'Toggle wishlist');
  wishBtn.textContent = wished ? '♥' : '♡';
  wishBtn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    const nowActive = toggleWishlist(product.id);
    wishBtn.classList.toggle('active', nowActive);
    wishBtn.textContent = nowActive ? '♥' : '♡';
  });
  media.appendChild(wishBtn);

  const quickBtn = makeEl(
    'button',
    'quick-add-btn',
    product.stock > 0 ? 'Quick Add' : 'Sold Out',
  );
  quickBtn.type = 'button';
  quickBtn.disabled = product.stock <= 0;
  quickBtn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart({
      productId: product.id,
      size: selectedSize,
      color: product.colors?.[0]?.name || 'Default',
      quantity: 1,
    });
  });
  media.appendChild(quickBtn);

  const body = makeEl('div', 'product-body');
  const topInfo = makeEl('div');
  topInfo.appendChild(makeEl('div', 'product-brand', product.brand));

  const titleLink = makeEl('a', 'product-title', product.title);
  titleLink.href = `/product?id=${encodeURIComponent(product.id)}`;
  titleLink.addEventListener('click', () => trackRecentlyViewed(product.id));
  topInfo.appendChild(titleLink);

  if (isCarousel) {
    const ratingEl = makeEl('div', 'star-rating', starText(product.rating));
    ratingEl.appendChild(
      makeEl('span', '', `${Number(product.rating || 4.5).toFixed(1)} (${product.reviewCount || 0})`),
    );
    topInfo.appendChild(ratingEl);
  }

  const priceRow = makeEl('div', 'price-row');
  priceRow.appendChild(makeEl('span', 'price-now', formatINR(product.price)));
  if (product.mrp > product.price) {
    priceRow.appendChild(makeEl('span', 'price-mrp', formatINR(product.mrp)));
    priceRow.appendChild(makeEl('span', 'price-off', `${pct}% OFF`));
  }
  topInfo.appendChild(priceRow);

  const sizeRow = makeEl('div', 'size-row');
  (product.sizes || ['M']).slice(0, 5).forEach((sz, idx) => {
    const pill = makeEl('button', `size-pill ${idx === 0 ? 'active' : ''}`, sz);
    pill.type = 'button';
    pill.addEventListener('click', () => {
      selectedSize = sz;
      sizeRow.querySelectorAll('.size-pill').forEach((b) => b.classList.remove('active'));
      pill.classList.add('active');
    });
    sizeRow.appendChild(pill);
  });

  body.appendChild(topInfo);
  body.appendChild(sizeRow);

  card.appendChild(media);
  card.appendChild(body);
  return card;
}

export function initMarketplaceShell(activeCategory = '') {
  const params = new URLSearchParams(window.location.search);
  const qVal = params.get('q') || '';
  const pathname = window.location.pathname;

  const announce = makeEl(
    'div',
    'vk-announce',
    'Free Shipping above ₹999 | COD Available | Extra 10% off on first order',
  );

  const header = document.createElement('header');
  header.className = 'vk-header';
  header.innerHTML = `
    <div class="vk-topbar">
      <div class="vk-brand-wrap">
        <button type="button" class="vk-hamburger" id="vk-hamburger-btn" aria-label="Toggle menu" aria-expanded="false">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="3" y1="6" x2="21" y2="6"></line>
            <line x1="3" y1="12" x2="21" y2="12"></line>
            <line x1="3" y1="18" x2="21" y2="18"></line>
          </svg>
        </button>

        <a class="vk-logo" href="/">
          <span class="vk-logo-mark">V</span>
          <span>VastraKart</span>
        </a>

        <nav class="vk-nav-links" aria-label="Main navigation">
          <div class="vk-nav-item">
            <a href="/shop?sort=newest" class="vk-nav-trigger ${pathname === '/shop' && !activeCategory ? 'active' : ''}">
              <span>New Arrivals</span><span class="vk-caret">▾</span>
            </a>
            <div class="vk-dropdown mega">
              <div class="vk-drop-col">
                <h5>Shop by Department</h5>
                <a href="/shop">All Clothing</a>
                <a href="/shop?category=Men">Men</a>
                <a href="/shop?category=Women">Women</a>
                <a href="/shop?category=Kids">Kids</a>
                <a href="/shop?category=Ethnic">Ethnic &amp; Festive</a>
              </div>
              <div class="vk-drop-col">
                <h5>Apparel Staples</h5>
                <a href="/shop?q=Shirt">Shirts &amp; Linen</a>
                <a href="/shop?q=Jeans">Denim &amp; Jeans</a>
                <a href="/shop?q=Kurta">Kurtas &amp; Sets</a>
                <a href="/shop?q=Dress">Dresses &amp; Blazers</a>
                <a href="/shop?q=Hoodie">Hoodies &amp; Fleece</a>
              </div>
              <div class="vk-drop-col">
                <h5>Gear &amp; More</h5>
                <a href="/shop?category=Activewear">Activewear</a>
                <a href="/shop?category=Footwear">Sneakers</a>
                <a href="/shop?category=Accessories">Canvas Totes</a>
                <a href="/sell">Sell on VastraKart →</a>
              </div>
            </div>
          </div>

          <div class="vk-nav-item">
            <a href="/shop?category=Men" class="vk-nav-trigger ${activeCategory === 'Men' ? 'active' : ''}">
              <span>Men</span><span class="vk-caret">▾</span>
            </a>
            <div class="vk-dropdown">
              <div class="vk-drop-col">
                <h5>Men's Clothing</h5>
                <a href="/shop?category=Men&q=Linen">Linen Shirts</a>
                <a href="/shop?category=Men&q=Jeans">Selvedge Jeans</a>
                <a href="/shop?category=Men&q=Hoodie">420 GSM Hoodies</a>
                <a href="/shop?category=Ethnic&q=Jacquard">Festive Kurtas</a>
                <a href="/shop?category=Men">All Men's Wear →</a>
              </div>
            </div>
          </div>

          <div class="vk-nav-item">
            <a href="/shop?category=Women" class="vk-nav-trigger ${activeCategory === 'Women' ? 'active' : ''}">
              <span>Women</span><span class="vk-caret">▾</span>
            </a>
            <div class="vk-dropdown">
              <div class="vk-drop-col">
                <h5>Women's Clothing</h5>
                <a href="/shop?category=Women&q=Dress">Midi Dresses</a>
                <a href="/shop?category=Women&q=Blazer">Tailored Blazers</a>
                <a href="/shop?category=Women&q=Jeans">High-Rise Jeans</a>
                <a href="/shop?category=Ethnic&q=Block-Print">Kurta Sets</a>
                <a href="/shop?category=Women">All Women's Wear →</a>
              </div>
            </div>
          </div>

          <a href="/shop?category=Kids" class="vk-nav-trigger ${activeCategory === 'Kids' ? 'active' : ''}">Kids</a>
          <a href="/shop?deals=1" class="vk-nav-trigger vk-nav-sale">Sale</a>
        </nav>
      </div>

      <div class="vk-header-right">
        <div class="vk-search-wrap">
          <form class="vk-search-form" id="vk-search-form" action="/shop" method="GET">
            <input
              class="vk-search-input"
              type="search"
              name="q"
              id="vk-search-input"
              placeholder="Search shirts, kurtas, denim…"
              autocomplete="off"
              aria-label="Search clothing"
            />
            <button class="vk-search-btn" type="submit" aria-label="Search">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                <circle cx="11" cy="11" r="7"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
            </button>
          </form>
          <div class="vk-search-suggest" id="vk-search-suggest"></div>
        </div>

        <div class="vk-icon-actions">
          <a class="vk-pill-btn sell-pill" href="/sell">Sell</a>
          <a class="vk-pill-btn" href="/wishlist" aria-label="Wishlist">
            ♡ <span class="vk-count-dot" id="vk-wish-count">0</span>
          </a>
          <button type="button" class="vk-pill-btn" id="vk-bag-open-btn" aria-label="Open cart">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
              <line x1="3" y1="6" x2="21" y2="6"></line>
              <path d="M16 10a4 4 0 0 1-8 0"></path>
            </svg>
            <span class="vk-count-dot" id="vk-cart-count">0</span>
          </button>
        </div>
      </div>
    </div>

    <nav class="vk-mobile-nav" id="vk-mobile-nav" aria-label="Mobile navigation">
      <form action="/shop" method="GET" style="display:flex;gap:8px;margin-bottom:8px;">
        <input name="q" type="search" placeholder="Search clothes…" style="flex:1;padding:8px 10px;border:1px solid rgba(17,17,17,0.2);border-radius:8px;" />
        <button type="submit" class="btn btn-accent btn-sm">Go</button>
      </form>
      <a href="/shop?sort=newest">New Arrivals</a>
      <a href="/shop?category=Men">Men</a>
      <a href="/shop?category=Women">Women</a>
      <a href="/shop?category=Kids">Kids</a>
      <a href="/shop?deals=1" style="color:var(--color-accent);font-weight:700;">Sale</a>
      <a href="/orders">Orders</a>
      <a href="/sell">Seller Studio</a>
    </nav>
  `;

  document.body.prepend(header);
  document.body.prepend(announce);

  // Mobile Hamburger
  const hamBtn = document.getElementById('vk-hamburger-btn');
  const mobNav = document.getElementById('vk-mobile-nav');
  hamBtn.addEventListener('click', () => {
    const isOpen = mobNav.classList.toggle('open');
    hamBtn.setAttribute('aria-expanded', String(isOpen));
  });

  // Mini Cart Drawer
  const backdrop = makeEl('div', 'drawer-backdrop');
  backdrop.id = 'vk-drawer-backdrop';
  const drawer = makeEl('aside', 'bag-drawer');
  drawer.id = 'vk-bag-drawer';
  drawer.setAttribute('aria-label', 'Mini shopping cart');
  drawer.innerHTML = `
    <div class="drawer-head">
      <strong style="font-size:1.05rem;">Shopping Bag</strong>
      <button type="button" class="btn btn-sm" id="vk-drawer-close" aria-label="Close cart">✕</button>
    </div>
    <div class="drawer-body" id="vk-drawer-body"></div>
    <div class="drawer-foot" id="vk-drawer-foot"></div>
  `;
  document.body.appendChild(backdrop);
  document.body.appendChild(drawer);

  document.getElementById('vk-bag-open-btn').addEventListener('click', openBagDrawer);
  document.getElementById('vk-drawer-close').addEventListener('click', closeBagDrawer);
  backdrop.addEventListener('click', closeBagDrawer);

  // Live Search Suggestions
  const searchInput = document.getElementById('vk-search-input');
  const suggestBox = document.getElementById('vk-search-suggest');
  searchInput.value = qVal;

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
        const res = await fetch(`/api/products?q=${encodeURIComponent(term)}`);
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
          sub.style.color = '#6B6B6B';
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

  // Size Guide Modal (linked from Footer & Product Pages)
  const sizeModal = makeEl('div', 'modal-backdrop');
  sizeModal.id = 'vk-size-guide-modal';
  sizeModal.innerHTML = `
    <div class="modal-card">
      <div class="modal-head">
        <span>Indian Apparel Size Guide (Inches)</span>
        <button type="button" class="btn btn-sm" id="vk-close-size-guide">✕</button>
      </div>
      <div class="modal-body">
        <table class="inv-table">
          <thead>
            <tr><th>Size</th><th>Chest</th><th>Waist</th><th>Shoulder</th></tr>
          </thead>
          <tbody>
            <tr><td>XS</td><td>34–36"</td><td>28–29"</td><td>16.0"</td></tr>
            <tr><td>S</td><td>36–38"</td><td>30–31"</td><td>16.8"</td></tr>
            <tr><td>M</td><td>38–40"</td><td>32–33"</td><td>17.5"</td></tr>
            <tr><td>L</td><td>40–42"</td><td>34–35"</td><td>18.3"</td></tr>
            <tr><td>XL</td><td>42–44"</td><td>36–37"</td><td>19.0"</td></tr>
            <tr><td>XXL</td><td>44–46"</td><td>38–40"</td><td>19.8"</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  `;
  document.body.appendChild(sizeModal);
  document.getElementById('vk-close-size-guide').addEventListener('click', () => {
    sizeModal.classList.remove('open');
  });
  sizeModal.addEventListener('click', (e) => {
    if (e.target === sizeModal) sizeModal.classList.remove('open');
  });

  // 13. Footer
  const footer = makeEl('footer', 'vk-footer');
  footer.innerHTML = `
    <div class="vk-footer-grid">
      <div>
        <h4>About VastraKart</h4>
        <p style="color:rgba(255,255,255,0.78); font-size:0.94rem; max-width:300px; margin-top:0;">
          Breathable everyday linen, handloom kurtas, and streetwear built for 18–35 India.
        </p>
        <div class="social-row" aria-label="Social links">
          <a href="/#instagram">Instagram</a>
          <a href="/#newsletter">YouTube</a>
          <a href="/#newsletter">Pinterest</a>
        </div>
      </div>
      <div>
        <h4>Shop</h4>
        <a href="/shop?sort=newest">New Arrivals</a>
        <a href="/shop?category=Men">Men's Wear</a>
        <a href="/shop?category=Women">Women's Wear</a>
        <a href="/shop?category=Kids">Kids &amp; Ethnic</a>
        <a href="/shop?deals=1">Flash Sale</a>
      </div>
      <div>
        <h4>Customer Care</h4>
        <a href="#" id="vk-open-size-guide">Size Guide</a>
        <a href="/orders">Returns &amp; Track Order</a>
        <a href="/account">Account &amp; Addresses</a>
        <a href="/sell">Sell Your Clothes</a>
      </div>
      <div>
        <h4>Payments Accepted</h4>
        <div class="payment-row">
          <span class="pay-badge">UPI</span>
          <span class="pay-badge">VISA</span>
          <span class="pay-badge">Mastercard</span>
          <span class="pay-badge">RuPay</span>
          <span class="pay-badge">COD</span>
        </div>
      </div>
    </div>
    <div class="vk-footer-bottom">
      <span>© 2026 VastraKart Apparel Pvt. Ltd. All rights reserved.</span>
      <span>7-Day Easy Returns • Free Shipping above ₹999</span>
    </div>
  `;
  document.body.appendChild(footer);

  document.getElementById('vk-open-size-guide').addEventListener('click', (e) => {
    e.preventDefault();
    sizeModal.classList.add('open');
  });

  // Scroll to Top Button
  const scrollBtn = makeEl('button', 'scroll-top-btn', '↑');
  scrollBtn.type = 'button';
  scrollBtn.setAttribute('aria-label', 'Scroll to top');
  document.body.appendChild(scrollBtn);
  window.addEventListener('scroll', () => scrollBtn.classList.toggle('show', window.scrollY > 400));
  scrollBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeBagDrawer();
      sizeModal.classList.remove('open');
    }
  });

  updateHeaderBadges();
}
