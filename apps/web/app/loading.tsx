import { COPY } from '@/constants';

export default function GlobalLoading() {
  const skeletonCards = Array.from({ length: 8 }, (_, index) => index);

  return (
    <main
      className="container py-8 lg:py-12"
      aria-busy="true"
      aria-label={COPY.errors.loadingLabel}
    >
      <div className="mb-8 space-y-3">
        <div className="skeleton-shimmer h-6 w-24 rounded-pill" />
        <div className="skeleton-shimmer h-10 w-full max-w-sm rounded-sm" />
      </div>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-6 2xl:grid-cols-5">
        {skeletonCards.map((item) => (
          <div
            key={item}
            className="overflow-hidden rounded-card border border-border bg-bg p-3"
          >
            <div className="skeleton-shimmer aspect-product w-full rounded-sm" />
            <div className="mt-3 space-y-2">
              <div className="skeleton-shimmer h-4 w-full rounded-sm" />
              <div className="skeleton-shimmer h-4 w-16 rounded-sm" />
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
