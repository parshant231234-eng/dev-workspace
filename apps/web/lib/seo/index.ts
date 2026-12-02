import type { Metadata } from 'next';
import { BRAND } from '@/constants';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export const DEFAULT_METADATA: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${BRAND.name} — ${BRAND.tagline}`,
    template: `%s | ${BRAND.name}`,
  },
  description:
    'Discover tailored Indian linens, selvedge denim, Chanderi kurtas, and everyday wardrobe staples starting at ₹499. Free shipping above ₹999 & COD available across India.',
  applicationName: BRAND.name,
  keywords: [
    'Indian clothing',
    'linen shirts India',
    'festive kurtas',
    'women midi dresses',
    'online fashion India',
    'VastraKart',
  ],
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    siteName: BRAND.name,
    title: `${BRAND.name} — ${BRAND.tagline}`,
    description:
      'Affordable premium Indian menswear, womenswear, ethnic kurtas, kids, and everyday essentials.',
    images: [
      {
        url: '/images/hero-wardrobe.jpg',
        width: 1200,
        height: 675,
        alt: 'VastraKart — Everyday & Festive Indian Wardrobe',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${BRAND.name} — ${BRAND.tagline}`,
    description: 'Breathable Indian wardrobe essentials priced ₹499 to ₹3,999.',
    images: ['/images/hero-wardrobe.jpg'],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export interface PageMetadataInput {
  title: string;
  description: string;
  path?: string;
  imageUrl?: string;
  noIndex?: boolean;
}

export function createPageMetadata(input: PageMetadataInput): Metadata {
  const image = input.imageUrl || '/images/hero-wardrobe.jpg';
  return {
    title: input.title,
    description: input.description,
    alternates: input.path ? { canonical: input.path } : undefined,
    openGraph: {
      title: `${input.title} | ${BRAND.name}`,
      description: input.description,
      url: input.path,
      images: [{ url: image, alt: input.title }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${input.title} | ${BRAND.name}`,
      description: input.description,
      images: [image],
    },
    robots: input.noIndex ? { index: false, follow: false } : { index: true, follow: true },
  };
}
