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
    a.style.color = '#f5d0a9';
    a.style.fontWeight = '700';
    toast.appendChild(a);
  }
  toast.classList.add('open');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove('open'), 3000);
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
    const browse = makeEl('a', 'btn btn-primary btn-sm', 'Explore New Drops');
    browse.href = '/shop';
    empty.appendChild(browse);
    body.appendChild(empty);
    return;
  }

  const shipNote = makeEl('div');
  shipNote.style.padding = '9px 12px';
  shipNote.style.borderRadius = '8px';
  shipNote.style.background = '#ecfdf5';
  shipNote.style.color = '#059669';
  shipNote.style.fontSize = '0.8rem';
  shipNote.style.fontWeight = '600';
  shipNote.style.marginBottom = '12px';
  shipNote.textContent =
    quote.shippingFee === 0
      ? '✓ Free express shipping unlocked'
      : `Add ${formatINR(999 - quote.subtotal)} more for Free shipping`;
  body.appendChild(shipNote);

  items.forEach((line, idx) => {
    const row = makeEl('div');
    row.style.display = 'grid';
    row.style.gridTemplateColumns = '68px minmax(0, 1fr)';
    row.style.gap = '12px';
    row.style.padding = '12px 0';
    row.style.borderBottom = '1px solid #e6e3dc';

    const img = document.createElement('img');
    img.src = line.image;
    img.alt = line.title;
    img.style.width = '68px';
    img.style.height = '88px';
    img.style.objectFit = 'cover';
    img.style.borderRadius = '8px';
    img.style.background = '#f4f3ef';

    const info = makeEl('div');
    const title = makeEl('a', '', line.title);
    title.href = `/product?id=${encodeURIComponent(line.productId)}`;
    title.style.fontWeight = '600';
    title.style.fontSize = '0.86rem';
    title.style.display = 'block';
    info.appendChild(title);

    const meta = makeEl('div', '', `${line.size} • ${line.color}`);
    meta.style.fontSize = '0.78rem';
    meta.style.color = '#76746e';
    meta.style.margin = '2px 0 8px';
    info.appendChild(meta);

    const bottom = makeEl('div');
    bottom.style.display = 'flex';
    bottom.style.justifyContent = 'space-between';
    bottom.style.alignItems = 'center';

    const qtyControls = makeEl('div');
    qtyControls.style.display = 'inline-flex';
    qtyControls.style.alignItems = 'center';
    qtyControls.style.border = '1px solid #e6e3dc';
    qtyControls.style.borderRadius = '999px';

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
    qtyVal.style.fontSize = '0.8rem';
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

  const bagBtn = makeEl('a', 'btn btn-sm', 'View Bag');
  bagBtn.href = '/cart';
  const checkBtn = makeEl('a', 'btn btn-primary btn-sm', 'Checkout →');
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

export function renderProductCard(product) {
  const card = makeEl('article', 'product-card');
  const pct = discountPercent(product.mrp, product.price);
  const wished = getWishlist().includes(product.id);

  const media = makeEl('div', 'product-media');
  const link = document.createElement('a');
  link.href = `/product?id=${encodeURIComponent(product.id)}`;
  const img = document.createElement('img');
  img.src = product.image;
  img.alt = product.title;
  img.loading = 'lazy';
  link.appendChild(img);
  media.appendChild(link);

  if (pct >= 30) {
    media.appendChild(makeEl('span', 'deal-tag', `-${pct}%`));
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

  // Quick size selector bar on hover
  if (product.stock > 0 && product.sizes?.length) {
    const quickBar = makeEl('div', 'quick-size-bar');
    quickBar.appendChild(makeEl('div', 'quick-size-label', 'Quick Add Size'));
    const pills = makeEl('div', 'quick-size-pills');
    for (const sz of product.sizes.slice(0, 5)) {
      const szBtn = makeEl('button', 'quick-size-btn', sz);
      szBtn.type = 'button';
      szBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        addToCart({
          productId: product.id,
          size: sz,
          color: product.colors?.[0]?.name || 'Default',
          quantity: 1,
        });
      });
      pills.appendChild(szBtn);
    }
    quickBar.appendChild(pills);
    media.appendChild(quickBar);
  }

  const body = makeEl('div', 'product-body');
  const topInfo = makeEl('div');

  const topMeta = makeEl('div', 'product-top-meta');
  topMeta.appendChild(makeEl('span', 'product-brand', product.brand));
  const ratingPill = makeEl('span', 'rating-pill');
  ratingPill.appendChild(makeEl('span', '', Number(product.rating || 4.5).toFixed(1)));
  ratingPill.appendChild(makeEl('span', 'star', '★'));
  topMeta.appendChild(ratingPill);
  topInfo.appendChild(topMeta);

  const titleLink = makeEl('a', 'product-title', product.title);
  titleLink.href = `/product?id=${encodeURIComponent(product.id)}`;
  topInfo.appendChild(titleLink);

  const priceRow = makeEl('div', 'price-row');
  priceRow.style.marginTop = '8px';
  priceRow.appendChild(makeEl('span', 'price-now', formatINR(product.price)));
  if (product.mrp > product.price) {
    priceRow.appendChild(makeEl('span', 'price-mrp', formatINR(product.mrp)));
    priceRow.appendChild(makeEl('span', 'price-off', `${pct}% OFF`));
  }
  topInfo.appendChild(priceRow);

  const foot = makeEl('div', 'card-foot');
  const swatches = makeEl('div', 'swatch-row');
  for (const c of (product.colors || []).slice(0, 4)) {
    const dot = makeEl('span', 'swatch-dot');
    dot.style.background = c.hex;
    dot.title = c.name;
    swatches.appendChild(dot);
  }
  foot.appendChild(swatches);

  const addBtn = makeEl(
    'button',
    'mobile-add-btn',
    product.stock > 0 ? '+ Bag' : 'Sold Out',
  );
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
  foot.appendChild(addBtn);

  body.appendChild(topInfo);
  body.appendChild(foot);

  card.appendChild(media);
  card.appendChild(body);
  return card;
}

export function initMarketplaceShell(activeCategory = '') {
  const pin = getPinInfo();
  const params = new URLSearchParams(window.location.search);
  const qVal = params.get('q') || '';
  const pathname = window.location.pathname;

  const announce = makeEl(
    'div',
    'vk-announce',
    'Free Express Shipping Above ₹999 • Use Code VASTRA10 for 10% Off • 14-Day Easy Returns',
  );

  const header = document.createElement('header');
  header.className = 'vk-header';
  header.innerHTML = `
    <div class="vk-topbar">
      <div class="vk-brand-wrap">
        <a class="vk-logo" href="/">
          <span class="vk-logo-mark">V</span>
          <span>VASTRAKART</span>
        </a>
        <nav class="vk-nav-links" aria-label="Primary departments">
          <div class="vk-nav-item">
            <a href="/shop" class="vk-nav-trigger ${pathname === '/shop' && !activeCategory ? 'active' : ''}">
              <span>Shop</span><span class="vk-caret">▾</span>
            </a>
            <div class="vk-dropdown mega">
              <div class="vk-drop-col">
                <h5>Departments</h5>
                <a href="/shop">All Clothing</a>
                <a href="/shop?category=Men">Men</a>
                <a href="/shop?category=Women">Women</a>
                <a href="/shop?category=Kids">Kids (2–12Y)</a>
                <a href="/shop?deals=1">Deals (35%+ Off)</a>
              </div>
              <div class="vk-drop-col">
                <h5>Styles</h5>
                <a href="/shop?q=Linen">Linen &amp; Shirts</a>
                <a href="/shop?q=Jeans">Denim &amp; Jeans</a>
                <a href="/shop?category=Ethnic">Kurtas &amp; Ethnic</a>
                <a href="/shop?q=Dress">Dresses &amp; Blazers</a>
                <a href="/shop?q=Hoodie">Fleece Hoodies</a>
              </div>
              <div class="vk-drop-col">
                <h5>Lifestyle</h5>
                <a href="/shop?category=Activewear">Activewear</a>
                <a href="/shop?category=Footwear">Sneakers</a>
                <a href="/shop?category=Accessories">Canvas Totes</a>
                <a href="/shop?sort=newest">New Arrivals</a>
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
                <a href="/shop?category=Men&q=Jeans">Selvedge Denim</a>
                <a href="/shop?category=Men&q=Hoodie">420 GSM Hoodies</a>
                <a href="/shop?category=Ethnic&q=Jacquard">Festive Kurtas</a>
                <a href="/shop?category=Men">View All Men →</a>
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
                <a href="/shop?category=Women&q=Dress">Midi &amp; Wrap Dresses</a>
                <a href="/shop?category=Women&q=Blazer">Tailored Blazers</a>
                <a href="/shop?category=Women&q=Jeans">High-Rise Jeans</a>
                <a href="/shop?category=Ethnic&q=Block-Print">Kurta &amp; Dupatta Sets</a>
                <a href="/shop?category=Women">View All Women →</a>
              </div>
            </div>
          </div>

          <div class="vk-nav-item">
            <button type="button" class="vk-nav-trigger ${['Ethnic', 'Kids', 'Activewear', 'Footwear', 'Accessories'].includes(activeCategory) ? 'active' : ''}">
              <span>Collections</span><span class="vk-caret">▾</span>
            </button>
            <div class="vk-dropdown">
              <div class="vk-drop-col">
                <h5>More Categories</h5>
                <a href="/shop?category=Ethnic">Ethnic &amp; Festive</a>
                <a href="/shop?category=Kids">Kids Co-ord Sets</a>
                <a href="/shop?category=Activewear">Running &amp; Activewear</a>
                <a href="/shop?category=Footwear">Everyday Sneakers</a>
                <a href="/shop?category=Accessories">Canvas Totes &amp; Bags</a>
              </div>
            </div>
          </div>

          <a href="/sell" class="sell-cta ${pathname === '/sell' ? 'active' : ''}">+ Sell Studio</a>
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
              placeholder="Search linen, kurtas, denim, sneakers…"
              autocomplete="off"
            />
            <button class="vk-search-btn" type="submit" aria-label="Search">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                <circle cx="11" cy="11" r="7"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
            </button>
          </form>
          <div class="vk-search-suggest" id="vk-search-suggest"></div>
        </div>

        <div class="vk-icon-actions">
          <button type="button" class="vk-pill-btn" id="vk-pin-btn" title="Delivery PIN">
            <span>⌖</span>
            <span id="vk-pin-label">${pin.city}</span>
          </button>
          <a class="vk-pill-btn" href="/orders" title="Orders">Orders</a>
          <a class="vk-pill-btn" href="/wishlist" title="Wishlist">
            ♡ <span class="vk-count-dot" id="vk-wish-count">0</span>
          </a>
          <button type="button" class="vk-pill-btn dark" id="vk-bag-open-btn">
            Bag <span class="vk-count-dot" id="vk-cart-count">0</span>
          </button>
        </div>
      </div>
    </div>
  `;

  document.body.prepend(header);
  document.body.prepend(announce);

  // Slide-over Bag Drawer
  const backdrop = makeEl('div', 'drawer-backdrop');
  backdrop.id = 'vk-drawer-backdrop';
  const drawer = makeEl('aside', 'bag-drawer');
  drawer.id = 'vk-bag-drawer';
  drawer.innerHTML = `
    <div class="drawer-head">
      <strong style="font-size:1.05rem;">Your Shopping Bag</strong>
      <button type="button" class="btn btn-sm" id="vk-drawer-close">✕</button>
    </div>
    <div class="drawer-body" id="vk-drawer-body"></div>
    <div class="drawer-foot" id="vk-drawer-foot"></div>
  `;
  document.body.appendChild(backdrop);
  document.body.appendChild(drawer);

  document.getElementById('vk-bag-open-btn').addEventListener('click', openBagDrawer);
  document.getElementById('vk-drawer-close').addEventListener('click', closeBagDrawer);
  backdrop.addEventListener('click', closeBagDrawer);

  // Live search suggestions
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
          sub.style.color = '#76746e';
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

  header.querySelectorAll('button.vk-nav-trigger').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const parent = btn.closest('.vk-nav-item');
      const wasOpen = parent.classList.contains('open');
      header.querySelectorAll('.vk-nav-item.open').forEach((n) => n.classList.remove('open'));
      if (!wasOpen) parent.classList.add('open');
    });
  });

  document.addEventListener('click', (e) => {
    if (!header.contains(e.target)) {
      suggestBox.classList.remove('open');
      header.querySelectorAll('.vk-nav-item.open').forEach((n) => n.classList.remove('open'));
    }
  });

  // PIN code modal
  const pinModal = makeEl('div', 'modal-backdrop');
  pinModal.id = 'vk-pin-modal';
  pinModal.innerHTML = `
    <div class="modal-card">
      <div class="modal-head">
        <span>Delivery PIN Code</span>
        <button type="button" class="btn btn-sm" id="vk-pin-close">✕</button>
      </div>
      <div class="modal-body">
        <p style="margin-top:0;font-size:0.86rem;color:#76746e;">
          Enter your Indian PIN code to check express courier arrival dates.
        </p>
        <form id="vk-pin-form" style="display:flex;gap:8px;margin-bottom:12px;">
          <input id="vk-pin-input" type="text" maxlength="6" placeholder="e.g. 110001" style="flex:1;padding:9px 12px;border:1px solid #cfcbc2;border-radius:10px;" />
          <button type="submit" class="btn btn-primary btn-sm">Apply</button>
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
    document.getElementById('vk-pin-label').textContent = updated.city;
    pinModal.classList.remove('open');
    showToast(`Delivery set to ${updated.city} (${updated.pincode})`);
  });
  pinModal.querySelectorAll('[data-pin]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const updated = setPinInfo(btn.dataset.pin, btn.dataset.city);
      document.getElementById('vk-pin-label').textContent = updated.city;
      pinModal.classList.remove('open');
      showToast(`Delivery set to ${updated.city} (${updated.pincode})`);
    });
  });

  // Modern Minimal Footer
  const footer = makeEl('footer', 'vk-footer');
  footer.innerHTML = `
    <div class="vk-footer-grid">
      <div>
        <div class="vk-logo" style="color:#fff;margin-bottom:10px;">
          <span class="vk-logo-mark" style="background:var(--brand-accent);color:#fff;">V</span>
          <span>VASTRAKART</span>
        </div>
        <p style="font-size:0.84rem;color:#9ca3af;max-width:300px;margin:0;">
          Modern Indian fashion marketplace for everyday linen, handloom ethnic wear, streetwear,
          and independent clothing brands.
        </p>
      </div>
      <div>
        <h4>Collections</h4>
        <a href="/shop?category=Men">Men's Essentials</a>
        <a href="/shop?category=Women">Women's Studio</a>
        <a href="/shop?category=Ethnic">Ethnic &amp; Festive</a>
        <a href="/shop?category=Kids">Kids &amp; Activewear</a>
      </div>
      <div>
        <h4>Sell Clothes</h4>
        <a href="/sell">Open Seller Studio</a>
        <a href="/sell#inventory">Manage Listings &amp; Stock</a>
        <a href="/shop?deals=1">Featured Deals</a>
      </div>
      <div>
        <h4>Customer Care</h4>
        <a href="/orders">Track Orders</a>
        <a href="/wishlist">Saved Wishlist</a>
        <a href="/account">Account &amp; Addresses</a>
        <a href="/cart">Shopping Bag</a>
      </div>
    </div>
    <div class="vk-footer-bottom">
      <span>© 2026 VastraKart Studio India</span>
      <span>UPI • Cards • Cash on Delivery • 14-Day Easy Returns</span>
    </div>
  `;
  document.body.appendChild(footer);

  updateHeaderBadges();
}
