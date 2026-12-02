import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { COPY, ROUTES } from '@/constants';

export default function NotFound() {
  return (
    <main className="container flex min-h-screen flex-col items-center justify-center py-16 text-center">
      <div className="w-full max-w-lg rounded-card border border-border bg-surface p-8 shadow-sm">
        <span className="inline-flex rounded-pill bg-bg px-4 py-1 text-xs font-semibold uppercase tracking-cta text-muted">
          404 — Page Not Found
        </span>
        <h1 className="mt-4 font-serif text-h1-mobile text-text lg:text-h1">
          {COPY.errors.notFoundTitle}
        </h1>
        <p className="mt-3 text-body text-muted">
          {COPY.errors.notFoundBody}
        </p>
        <div className="mt-6 flex justify-center">
          <Link
            href={ROUTES.home}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-button bg-accent px-6 text-sm font-semibold uppercase tracking-cta text-on-accent transition-colors duration-hover ease-brand hover:bg-accent-hover"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {COPY.errors.backHome}
          </Link>
        </div>
      </div>
    </main>
  );
}
