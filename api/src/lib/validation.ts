import { z } from 'zod';

export const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  name: z.string().optional(),
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const createProductSchema = z.object({
  sku: z.string().min(1, 'SKU is required'),
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional(),
  slug: z.string().min(1, 'Slug is required'),
  price_cents: z.number().int().positive('Price must be positive'),
  currency: z.string().default('INR'),
  attributes: z.record(z.any()).optional(),
});

export const updateProductSchema = createProductSchema.partial();

export const createCouponSchema = z.object({
  code: z.string().min(1, 'Code is required'),
  description: z.string().optional(),
  discountType: z.enum(['PERCENT', 'FIXED']),
  discountPct: z.number().int().min(0).max(100).optional(),
  discountCents: z.number().int().min(0).optional(),
  active: z.boolean().default(true),
  appliesToAll: z.boolean().default(true),
  startsAt: z.string().datetime().optional(),
  endsAt: z.string().datetime().optional(),
  usageLimit: z.number().int().positive().optional(),
  metadata: z.record(z.any()).optional(),
});

export const validateCouponSchema = z.object({
  code: z.string().min(1, 'Code is required'),
  cartTotal: z.number().int().min(0),
});

export const checkoutSchema = z.object({
  shipping_name: z.string().min(1, 'Shipping name is required'),
  shipping_address: z.object({
    street: z.string().min(1),
    city: z.string().min(1),
    state: z.string().min(1),
    zip: z.string().min(1),
    country: z.string().min(1),
  }),
  couponCode: z.string().optional(),
  items: z.array(
    z.object({
      productId: z.string().uuid(),
      qty: z.number().int().positive(),
    })
  ),
});

export const chatbotQuerySchema = z.object({
  sessionId: z.string().optional(),
  userMessage: z.string().min(1, 'Message is required'),
});

export const analyticsEventSchema = z.object({
  eventType: z.enum(['page_view', 'product_view', 'add_to_cart', 'checkout_started', 'order_completed']),
  payload: z.record(z.any()),
  userId: z.string().uuid().optional(),
  sessionId: z.string().optional(),
});

