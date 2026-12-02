'use client';

import type { ReactNode } from 'react';
import { AnalyticsProvider } from './AnalyticsProvider';
import { QueryProvider } from './QueryProvider';

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <QueryProvider>
      <AnalyticsProvider>{children}</AnalyticsProvider>
    </QueryProvider>
  );
}
