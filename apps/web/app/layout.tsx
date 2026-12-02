import type { Metadata, Viewport } from 'next';
import { Inter, Playfair_Display } from 'next/font/google';
import type { ReactNode } from 'react';
import { AppProviders } from '@/components/common';
import { DEFAULT_METADATA } from '@/lib/seo';
import '@/styles/globals.css';

const playfairDisplay = Playfair_Display({
  subsets: ['latin'],
  weight: ['600'],
  display: 'swap',
  preload: true,
  variable: '--font-serif',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  display: 'swap',
  preload: true,
  variable: '--font-sans',
});

export const metadata: Metadata = DEFAULT_METADATA;

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#FFFFFF',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${playfairDisplay.variable} ${inter.variable}`}>
      <body className="min-h-screen bg-bg font-sans text-text antialiased selection:bg-accent selection:text-on-accent">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
