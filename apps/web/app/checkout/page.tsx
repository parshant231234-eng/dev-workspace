import Link from 'next/link';
import { BRAND, ROUTES } from '@/constants';
import { createPageMetadata } from '@/lib/seo';

export const metadata = createPageMetadata({
  title: 'Checkout',
  description: 'Secure Indian UPI, Card, and Cash on Delivery checkout for VastraKart.',
  path: '/checkout',
  noIndex: true,
});

export default function CheckoutPage() {
  return (
    <main className="container flex min-h-screen items-center justify-center py-12">
      <section className="w-full max-w-lg rounded-card border border-border bg-surface p-8 shadow-sm">
        <span className="text-xs font-semibold uppercase tracking-cta text-muted">
          {BRAND.name} Secure Checkout
        </span>
        <h1 className="mt-2 font-serif text-h2 text-text">Express Checkout Ready</h1>
        <p className="mt-2 text-sm text-muted">
          Pincode serviceability, COD/UPI gateway selection, and GST order summary activate in Block P6 &amp; Block B4.
        </p>
        <Link
          href={ROUTES.home}
          className="mt-6 inline-flex h-12 items-center justify-center rounded-button bg-accent px-6 text-sm font-semibold uppercase tracking-cta text-on-accent transition-colors duration-hover ease-brand hover:bg-accent-hover"
        >
          Return to Catalog
        </Link>
      </section>
    </main>
  );
}
