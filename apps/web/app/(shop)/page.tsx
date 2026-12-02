import Link from 'next/link';
import { MOCK_CATEGORIES, MOCK_COUPONS, MOCK_PRODUCTS } from '@vastrakart/shared';
import { BRAND, COPY, ROUTES } from '@/constants';
import { calcDiscountPercent, formatINR } from '@/lib/format';
import { createPageMetadata } from '@/lib/seo';

export const metadata = createPageMetadata({
  title: 'Indian Apparel Foundation & Catalog Showcase',
  description:
    'VastraKart foundation workspace displaying design tokens, 24 Indian fashion products, 8 categories, and live API readiness.',
  path: '/',
});

export default function HomePage() {
  const seenImages = new Set<string>();
  const featuredProducts = MOCK_PRODUCTS.filter((product) => {
    const imgUrl = product.images[0]?.url;
    if (!imgUrl || seenImages.has(imgUrl)) {
      return false;
    }
    seenImages.add(imgUrl);
    return true;
  }).slice(0, 8);

  return (
    <main className="min-h-screen bg-bg text-text">
      {/* Announcement Strip Preview */}
      <div className="bg-text px-4 py-2 text-center text-xs font-medium text-bg">
        {COPY.announcement[0]} &middot; {COPY.announcement[2]}
      </div>

      {/* Header Foundation Bar */}
      <header className="sticky top-0 z-header border-b border-border bg-bg">
        <div className="container flex h-16 items-center justify-between gap-4">
          <Link
            href={ROUTES.home}
            className="font-serif text-h3 font-semibold text-text"
          >
            {BRAND.name}
          </Link>
          <nav aria-label="Foundation navigation" className="hidden items-center gap-6 md:flex">
            <Link href={ROUTES.home} className="text-sm font-medium text-text hover:text-muted">
              Shop
            </Link>
            <Link href={ROUTES.login} className="text-sm font-medium text-text hover:text-muted">
              Account Sign In
            </Link>
            <Link href={ROUTES.checkout} className="text-sm font-medium text-text hover:text-muted">
              Checkout
            </Link>
            <Link href={ROUTES.admin} className="text-sm font-medium text-text hover:text-muted">
              Admin
            </Link>
          </nav>
          <span className="inline-flex rounded-pill bg-surface px-3 py-1 text-xs font-semibold text-text">
            Block 1: Foundation Ready
          </span>
        </div>
      </header>

      {/* Hero Editorial Overview */}
      <section className="container py-8 lg:py-12">
        <div className="grid items-center gap-8 rounded-card border border-border bg-surface p-6 lg:grid-cols-2 lg:p-12">
          <div>
            <span className="inline-flex rounded-pill bg-accent px-3 py-1 text-xs font-semibold uppercase tracking-cta text-on-accent">
              {BRAND.tagline}
            </span>
            <h1 className="mt-4 font-serif text-h1-mobile text-text lg:text-display">
              Crafted Indian Wardrobe Staples
            </h1>
            <p className="mt-4 text-body text-muted">
              Foundation verified: Playfair Display &amp; Inter typography, 60-30-10 surface palette with Gold{' '}
              <span className="font-semibold text-text">{BRAND.accentColor}</span> accent, {MOCK_PRODUCTS.length} realistic products, {MOCK_CATEGORIES.length} categories, and {MOCK_COUPONS.length} coupons.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="#foundation-catalog"
                className="inline-flex h-12 items-center justify-center rounded-button bg-accent px-6 text-sm font-semibold uppercase tracking-cta text-on-accent transition-colors duration-hover ease-brand hover:bg-accent-hover"
              >
                Explore 24 Seeded Styles
              </Link>
              <Link
                href="/api/v1/health"
                className="inline-flex h-12 items-center justify-center rounded-button border border-border bg-bg px-6 text-sm font-semibold text-text transition-colors duration-hover ease-brand hover:bg-surface"
              >
                API Health Check
              </Link>
            </div>
          </div>
          <div className="aspect-hero-mobile overflow-hidden rounded-card bg-bg shadow-md lg:aspect-hero-desktop">
            <img
              src="/images/hero-wardrobe.jpg"
              alt="VastraKart curated linen and festive wardrobe showcase"
              className="h-full w-full object-cover"
              loading="eager"
            />
          </div>
        </div>
      </section>

      {/* Tokenized Grid Preview of Seeded Products */}
      <section id="foundation-catalog" className="container pb-16">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-serif text-h2 text-text">Seeded Wardrobe Catalog</h2>
            <p className="mt-1 text-sm text-muted">
              Responsive 2 / 3 / 4 / 5 column token grid &middot; 3:4 fixed image boxes &middot; Indian INR grouping
            </p>
          </div>
          <span className="text-sm font-medium text-muted">
            Showing {featuredProducts.length} of {MOCK_PRODUCTS.length} products
          </span>
        </div>

        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-6 2xl:grid-cols-5">
          {featuredProducts.map((product) => {
            const discount = calcDiscountPercent(product.mrp, product.price);
            return (
              <article
                key={product.id}
                className="group overflow-hidden rounded-card border border-border bg-bg transition-shadow duration-hover ease-brand hover:shadow-md"
              >
                <div className="relative aspect-product overflow-hidden bg-surface">
                  <img
                    src={product.images[0]?.url}
                    alt={product.images[0]?.alt || product.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-drawer ease-brand group-hover:scale-105"
                  />
                  {discount > 0 && (
                    <span className="absolute left-3 top-3 rounded-pill bg-sale px-3 py-1 text-xs font-semibold text-bg">
                      {discount}% OFF
                    </span>
                  )}
                </div>
                <div className="p-4">
                  <p className="text-xs font-medium text-muted">{product.categoryName}</p>
                  <h3 className="mt-1 line-clamp-2 font-sans text-sm font-semibold text-text">
                    {product.name}
                  </h3>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="text-body font-semibold text-text">
                      {formatINR(product.price)}
                    </span>
                    {product.mrp > product.price && (
                      <span className="text-xs text-muted line-through">
                        {formatINR(product.mrp)}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-muted">
                    {product.colors.length} colours &middot; {product.sizes.length} sizes
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </main>
  );
}
