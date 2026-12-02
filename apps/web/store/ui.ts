'use client';

import { create } from 'zustand';
import type { Locale } from '@/types';

export interface ToastNotice {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  message: string;
}

export interface UIState {
  locale: Locale;
  isMobileMenuOpen: boolean;
  isSearchOpen: boolean;
  isCartDrawerOpen: boolean;
  quickViewProductSlug: string | null;
  toast: ToastNotice | null;
  setLocale: (locale: Locale) => void;
  openMobileMenu: () => void;
  closeMobileMenu: () => void;
  openSearch: () => void;
  closeSearch: () => void;
  openCartDrawer: () => void;
  closeCartDrawer: () => void;
  openQuickView: (slug: string) => void;
  closeQuickView: () => void;
  closeAllOverlays: () => void;
  showToast: (toast: Omit<ToastNotice, 'id'>) => void;
  dismissToast: () => void;
}

export const useUIStore = create<UIState>()((set) => ({
  locale: 'en',
  isMobileMenuOpen: false,
  isSearchOpen: false,
  isCartDrawerOpen: false,
  quickViewProductSlug: null,
  toast: null,
  setLocale: (locale) => set({ locale }),
  openMobileMenu: () => set({ isMobileMenuOpen: true, isSearchOpen: false, isCartDrawerOpen: false }),
  closeMobileMenu: () => set({ isMobileMenuOpen: false }),
  openSearch: () => set({ isSearchOpen: true, isMobileMenuOpen: false, isCartDrawerOpen: false }),
  closeSearch: () => set({ isSearchOpen: false }),
  openCartDrawer: () => set({ isCartDrawerOpen: true, isMobileMenuOpen: false, isSearchOpen: false }),
  closeCartDrawer: () => set({ isCartDrawerOpen: false }),
  openQuickView: (slug) => set({ quickViewProductSlug: slug }),
  closeQuickView: () => set({ quickViewProductSlug: null }),
  closeAllOverlays: () =>
    set({
      isMobileMenuOpen: false,
      isSearchOpen: false,
      isCartDrawerOpen: false,
      quickViewProductSlug: null,
    }),
  showToast: (toast) =>
    set({
      toast: {
        ...toast,
        id: `${Date.now()}`,
      },
    }),
  dismissToast: () => set({ toast: null }),
}));
