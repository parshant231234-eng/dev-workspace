'use client';

import { useEffect, useState, type RefObject } from 'react';

export interface UseIntersectionOptions {
  rootMargin?: string;
  threshold?: number | number[];
  triggerOnce?: boolean;
}

/**
 * Observes viewport intersection for lazy carousels, analytics impressions, and scroll reveals.
 */
export function useIntersectionObserver(
  ref: RefObject<HTMLElement | null>,
  options: UseIntersectionOptions = {},
): boolean {
  const { rootMargin = '0px', threshold = 0.1, triggerOnce = true } = options;
  const [isIntersecting, setIsIntersecting] = useState<boolean>(false);

  useEffect(() => {
    const element = ref.current;
    if (!element || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) {
          return;
        }
        setIsIntersecting(entry.isIntersecting);
        if (entry.isIntersecting && triggerOnce) {
          observer.disconnect();
        }
      },
      { rootMargin, threshold },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [ref, rootMargin, threshold, triggerOnce]);

  return isIntersecting;
}
