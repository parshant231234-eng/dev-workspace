import Link from 'next/link';
import { ADMIN_MODULES } from '@/components/admin';
import { BRAND, ROUTES } from '@/constants';
import { createPageMetadata } from '@/lib/seo';

export const metadata = createPageMetadata({
  title: 'Admin Console',
  description: 'VastraKart operations and catalog management workspace.',
  path: '/admin',
  noIndex: true,
});

export default function AdminPage() {
  return (
    <main className="container py-12">
      <section className="rounded-card border border-border bg-surface p-8 shadow-sm">
        <span className="text-xs font-semibold uppercase tracking-cta text-muted">
          {BRAND.name} Operations
        </span>
        <h1 className="mt-2 font-serif text-h2 text-text">Merchandising &amp; Admin Shell</h1>
        <p className="mt-2 text-sm text-muted">
          Role-guarded catalog, inventory, coupon, and order fulfilment dashboards will populate cleanly in Block B6.
        </p>
        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {ADMIN_MODULES.map((mod) => (
            <div
              key={mod.key}
              className="rounded-sm border border-border bg-bg p-4 text-sm font-medium text-text"
            >
              {mod.label}
            </div>
          ))}
        </div>
        <Link
          href={ROUTES.home}
          className="mt-6 inline-flex h-12 items-center justify-center rounded-button bg-accent px-6 text-sm font-semibold uppercase tracking-cta text-on-accent transition-colors duration-hover ease-brand hover:bg-accent-hover"
        >
          View Storefront
        </Link>
      </section>
    </main>
  );
}
