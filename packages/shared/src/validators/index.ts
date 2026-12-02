import { z } from 'zod';
import { COPY, PHONE_REGEX, PINCODE_REGEX } from '../constants';

export const indianPincodeSchema = z
  .string()
  .trim()
  .regex(PINCODE_REGEX, COPY.delivery.invalidPincode);

export const indianPhoneSchema = z
  .string()
  .trim()
  .transform((val) => {
    const digits = val.replace(/\D/g, '');
    if (digits.length === 12 && digits.startsWith('91')) {
      return digits.slice(2);
    }
    if (digits.length === 11 && digits.startsWith('0')) {
      return digits.slice(1);
    }
    return digits;
  })
  .pipe(z.string().regex(PHONE_REGEX, COPY.delivery.invalidPhone));

export const emailSchema = z
  .string()
  .trim()
  .email('Enter a valid email address');

export const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(64, 'Password cannot exceed 64 characters');

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Password is required'),
});

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(80, 'Name cannot exceed 80 characters'),
  email: emailSchema,
  phone: indianPhoneSchema,
  password: passwordSchema,
});

export const addressSchema = z.object({
  label: z.enum(['Home', 'Work', 'Other']).default('Home'),
  fullName: z.string().trim().min(2, 'Recipient name is required').max(80),
  phone: indianPhoneSchema,
  pincode: indianPincodeSchema,
  line1: z.string().trim().min(5, 'House / Flat / Street address is required').max(160),
  line2: z.string().trim().max(120).optional().or(z.literal('')),
  landmark: z.string().trim().max(80).optional().or(z.literal('')),
  city: z.string().trim().min(2, 'City is required').max(60),
  state: z.string().trim().min(2, 'State is required').max(60),
  isDefault: z.boolean().optional(),
});

export const addToCartSchema = z.object({
  productId: z.string().min(1, 'Product ID is required'),
  sku: z.string().min(1, 'Variant SKU is required'),
  quantity: z.number().int().min(1).max(10).default(1),
});

export const applyCouponSchema = z.object({
  code: z
    .string()
    .trim()
    .toUpperCase()
    .min(3, 'Coupon code must be at least 3 characters')
    .max(20, 'Coupon code cannot exceed 20 characters'),
});

export const newsletterSchema = z.object({
  email: emailSchema,
});

export const pincodeCheckSchema = z.object({
  pincode: indianPincodeSchema,
});

export const reviewInputSchema = z.object({
  productId: z.string().min(1),
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().min(3, 'Summary title is too short').max(80),
  comment: z.string().trim().min(10, 'Share a few more words about fit and feel').max(600),
  sizePurchased: z.string().trim().min(1),
  fitFeedback: z.enum(['Runs Small', 'True to Size', 'Runs Large']),
});

export const productQuerySchema = z.object({
  category: z.string().trim().optional(),
  section: z.enum(['men', 'women', 'kids', 'unisex']).optional(),
  search: z.string().trim().max(100).optional(),
  sort: z
    .enum(['featured', 'newest', 'bestsellers', 'price_asc', 'price_desc', 'discount'])
    .default('featured'),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  minDiscount: z.coerce.number().min(0).max(95).optional(),
  size: z.string().trim().optional(),
  color: z.string().trim().optional(),
  inStockOnly: z.coerce.boolean().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(48).default(24),
});
