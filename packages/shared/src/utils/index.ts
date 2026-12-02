import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { PINCODE_REGEX, PHONE_REGEX } from '../constants';

const inrWholeFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const inrDecimalFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/**
 * Formats an amount in INR with Indian digit grouping (e.g. ₹1,29,999).
 */
export function formatINR(
  amount: number,
  options?: { decimals?: boolean },
): string {
  if (!Number.isFinite(amount)) {
    return inrWholeFormatter.format(0);
  }
  return options?.decimals
    ? inrDecimalFormatter.format(amount)
    : inrWholeFormatter.format(Math.round(amount));
}

/**
 * Computes the rounded integer discount percentage from MRP and selling price.
 */
export function calcDiscountPercent(mrp: number, price: number): number {
  if (!Number.isFinite(mrp) || !Number.isFinite(price) || mrp <= 0 || price >= mrp) {
    return 0;
  }
  const pct = Math.round(((mrp - price) / mrp) * 100);
  return Math.max(0, Math.min(99, pct));
}

/**
 * Converts text into a URL-safe lowercase hyphenated slug.
 */
export function slugify(input: string): string {
  return input
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export interface DebouncedFunction<TArgs extends unknown[]> {
  (...args: TArgs): void;
  cancel: () => void;
}

/**
 * Delays invoking `fn` until `waitMs` milliseconds have elapsed since the last call.
 */
export function debounce<TArgs extends unknown[]>(
  fn: (...args: TArgs) => void,
  waitMs = 300,
): DebouncedFunction<TArgs> {
  let timer: ReturnType<typeof setTimeout> | undefined;

  const debounced = (...args: TArgs) => {
    if (timer !== undefined) {
      clearTimeout(timer);
    }
    timer = setTimeout(() => {
      timer = undefined;
      fn(...args);
    }, waitMs);
  };

  debounced.cancel = () => {
    if (timer !== undefined) {
      clearTimeout(timer);
      timer = undefined;
    }
  };

  return debounced;
}

/**
 * Merges Tailwind CSS classes safely, resolving conflicting utility tokens.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/**
 * Normalizes a 10-digit Indian mobile number from optional +91 / 0 prefixes.
 */
export function normalizeIndianPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return digits.slice(1);
  }
  return digits;
}

/**
 * Checks whether a normalized input matches a valid 10-digit Indian mobile number.
 */
export function isValidIndianPhone(raw: string): boolean {
  return PHONE_REGEX.test(normalizeIndianPhone(raw));
}

/**
 * Checks whether input matches a valid 6-digit Indian postal pincode.
 */
export function isValidIndianPincode(pincode: string): boolean {
  return PINCODE_REGEX.test(pincode.trim());
}
