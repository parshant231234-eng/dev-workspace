import Link from 'next/link';
import { BRAND, ROUTES } from '@/constants';
import { createPageMetadata } from '@/lib/seo';

export const metadata = createPageMetadata({
  title: 'Sign In',
  description: 'Access your VastraKart orders, saved addresses, and wishlist.',
  path: '/login',
  noIndex: true,
});

export default function LoginPage() {
  return (
    <main className="container flex min-h-screen items-center justify-center py-12">
      <section className="w-full max-w-md rounded-card border border-border bg-surface p-8 shadow-sm">
        <span className="text-xs font-semibold uppercase tracking-cta text-muted">
          {BRAND.name} Account
        </span>
        <h1 className="mt-2 font-serif text-h2 text-text">Customer Sign In</h1>
        <p className="mt-2 text-sm text-muted">
          Authentication screens and OTP login activate in Block P8. Use the link below to return to the catalog foundation.
        </p>
        <Link
          href={ROUTES.home}
          className="mt-6 inline-flex h-12 w-full items-center justify-center rounded-button bg-accent px-6 text-sm font-semibold uppercase tracking-cta text-on-accent transition-colors duration-hover ease-brand hover:bg-accent-hover"
        >
          Back to Storefront
        </Link>
      </section>
    </main>
  );
}
