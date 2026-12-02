'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  type ReactNode,
} from 'react';
import type { AnalyticsPayload } from '@/types';
import { trackEvent } from '@/lib/analytics';

interface AnalyticsContextValue {
  track: (payload: AnalyticsPayload) => void;
}

const AnalyticsContext = createContext<AnalyticsContextValue>({
  track: trackEvent,
});

export function AnalyticsProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.dataLayer = window.dataLayer || [];
    }
  }, []);

  const track = useCallback((payload: AnalyticsPayload) => {
    trackEvent(payload);
  }, []);

  const value = useMemo(() => ({ track }), [track]);

  return (
    <AnalyticsContext.Provider value={value}>
      {children}
    </AnalyticsContext.Provider>
  );
}

export function useAnalytics(): AnalyticsContextValue {
  return useContext(AnalyticsContext);
}
