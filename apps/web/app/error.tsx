'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { COPY, ROUTES } from '@/constants';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('[vastrakart-error-boundary]', error);
  }, [error]);

  return (
    <main className="container flex min-h-screen flex-col items-center justify-center py-16 text-center">
      <div className="w-full max-w-lg rounded-card border border-border bg-surface p-8 shadow-sm">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-pill bg-bg text-error shadow-sm">
          <AlertTriangle className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="font-serif text-h2 text-text">
          {COPY.errors.genericTitle}
        </h1>
        <p className="mt-3 text-body text-muted">
          {COPY.errors.genericBody}
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-button bg-accent px-6 text-sm font-semibold uppercase tracking-cta text-on-accent transition-colors duration-hover ease-brand hover:bg-accent-hover"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            {COPY.errors.retry}
          </button>
          <Link
            href={ROUTES.home}
            className="inline-flex h-12 items-center justify-center rounded-button border border-border bg-bg px-6 text-sm font-semibold text-text transition-colors duration-hover ease-brand hover:bg-surface"
          >
            {COPY.errors.backHome}
          </Link>
        </div>
      </div>
    </main>
  );
}
