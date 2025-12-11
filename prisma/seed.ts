import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@soylcosmetics.com' },
    update: {},
    create: {
      email: 'admin@soylcosmetics.com',
      password_hash: adminPassword,
      name: 'Admin User',
      role: 'ADMIN',
    },
  });
  console.log('Created admin user:', admin.email);

  // Create sample customer
  const customerPassword = await bcrypt.hash('customer123', 10);
  const customer = await prisma.user.upsert({
    where: { email: 'customer@example.com' },
    update: {},
    create: {
      email: 'customer@example.com',
      password_hash: customerPassword,
      name: 'Test Customer',
      role: 'CUSTOMER',
    },
  });
  console.log('Created customer user:', customer.email);

  // Sample cosmetics products
  const products = [
    {
      sku: 'LIP-001',
      name: 'Velvet Matte Lipstick - Ruby Red',
      description: 'Long-lasting matte lipstick with intense color payoff. Enriched with vitamin E for smooth application.',
      slug: 'velvet-matte-lipstick-ruby-red',
      price_cents: 129900, // ₹1,299
      currency: 'INR',
      attributes: {
        color: 'Ruby Red',
        finish: 'Matte',
        weight: '3.5g',
        ingredients: ['Beeswax', 'Vitamin E', 'Jojoba Oil'],
      },
      images: [
        {
          url: 'https://storage.googleapis.com/soyl-cosmetics-media/products/lipstick-ruby-red.jpg',
          alt: 'Velvet Matte Lipstick Ruby Red',
          position: 0,
        },
      ],
      inventory: { qty: 50, reserved: 0 },
    },
    {
      sku: 'FOUND-001',
      name: 'Natural Finish Foundation - Medium',
      description: 'Buildable coverage foundation that blends seamlessly. Suitable for all skin types.',
      slug: 'natural-finish-foundation-medium',
      price_cents: 199900, // ₹1,999
      currency: 'INR',
      attributes: {
        shade: 'Medium',
        coverage: 'Buildable',
        finish: 'Natural',
        spf: 15,
        volume: '30ml',
      },
      images: [
        {
          url: 'https://storage.googleapis.com/soyl-cosmetics-media/products/foundation-medium.jpg',
          alt: 'Natural Finish Foundation Medium',
          position: 0,
        },
      ],
      inventory: { qty: 30, reserved: 0 },
    },
    {
      sku: 'MASC-001',
      name: 'Volume Boost Mascara - Black',
      description: 'Lengthening and volumizing mascara that adds dramatic volume without clumping.',
      slug: 'volume-boost-mascara-black',
      price_cents: 89900, // ₹899
      currency: 'INR',
      attributes: {
        color: 'Black',
        brush: 'Curved',
        waterproof: false,
        volume: '10ml',
      },
      images: [
        {
          url: 'https://storage.googleapis.com/soyl-cosmetics-media/products/mascara-black.jpg',
          alt: 'Volume Boost Mascara Black',
          position: 0,
        },
      ],
      inventory: { qty: 75, reserved: 0 },
    },
    {
      sku: 'EYE-001',
      name: 'Eyeshadow Palette - Sunset Dreams',
      description: '12-shade eyeshadow palette with matte and shimmer finishes. Highly pigmented and blendable.',
      slug: 'eyeshadow-palette-sunset-dreams',
      price_cents: 249900, // ₹2,499
      currency: 'INR',
      attributes: {
        shades: 12,
        finishes: ['Matte', 'Shimmer'],
        weight: '15g',
      },
      images: [
        {
          url: 'https://storage.googleapis.com/soyl-cosmetics-media/products/eyeshadow-palette.jpg',
          alt: 'Eyeshadow Palette Sunset Dreams',
          position: 0,
        },
      ],
      inventory: { qty: 25, reserved: 0 },
    },
    {
      sku: 'BLUSH-001',
      name: 'Soft Blush - Peach Glow',
      description: 'Natural-looking blush that gives a healthy flush. Buildable and long-wearing.',
      slug: 'soft-blush-peach-glow',
      price_cents: 99900, // ₹999
      currency: 'INR',
      attributes: {
        color: 'Peach Glow',
        finish: 'Satin',
        weight: '4g',
      },
      images: [
        {
          url: 'https://storage.googleapis.com/soyl-cosmetics-media/products/blush-peach.jpg',
          alt: 'Soft Blush Peach Glow',
          position: 0,
        },
      ],
      inventory: { qty: 40, reserved: 0 },
    },
    {
      sku: 'CONC-001',
      name: 'Brightening Concealer - Light',
      description: 'Full-coverage concealer that brightens and covers imperfections. Non-comedogenic formula.',
      slug: 'brightening-concealer-light',
      price_cents: 119900, // ₹1,199
      currency: 'INR',
      attributes: {
        shade: 'Light',
        coverage: 'Full',
        volume: '6ml',
      },
      images: [
        {
          url: 'https://storage.googleapis.com/soyl-cosmetics-media/products/concealer-light.jpg',
          alt: 'Brightening Concealer Light',
          position: 0,
        },
      ],
      inventory: { qty: 35, reserved: 0 },
    },
    {
      sku: 'HIGHL-001',
      name: 'Luminous Highlighter - Golden',
      description: 'Radiant highlighter that gives a natural glow. Can be used on face and body.',
      slug: 'luminous-highlighter-golden',
      price_cents: 149900, // ₹1,499
      currency: 'INR',
      attributes: {
        color: 'Golden',
        finish: 'Luminous',
        weight: '8g',
      },
      images: [
        {
          url: 'https://storage.googleapis.com/soyl-cosmetics-media/products/highlighter-golden.jpg',
          alt: 'Luminous Highlighter Golden',
          position: 0,
        },
      ],
      inventory: { qty: 20, reserved: 0 },
    },
    {
      sku: 'BROW-001',
      name: 'Precision Brow Pencil - Dark Brown',
      description: 'Fine-tip brow pencil for natural-looking brows. Waterproof and smudge-proof.',
      slug: 'precision-brow-pencil-dark-brown',
      price_cents: 79900, // ₹799
      currency: 'INR',
      attributes: {
        color: 'Dark Brown',
        tip: 'Fine',
        waterproof: true,
      },
      images: [
        {
          url: 'https://storage.googleapis.com/soyl-cosmetics-media/products/brow-pencil.jpg',
          alt: 'Precision Brow Pencil Dark Brown',
          position: 0,
        },
      ],
      inventory: { qty: 60, reserved: 0 },
    },
    {
      sku: 'LIP-002',
      name: 'Hydrating Lip Gloss - Clear',
      description: 'Non-sticky lip gloss with hydrating formula. Adds shine and moisture.',
      slug: 'hydrating-lip-gloss-clear',
      price_cents: 69900, // ₹699
      currency: 'INR',
      attributes: {
        color: 'Clear',
        finish: 'Glossy',
        volume: '5ml',
      },
      images: [
        {
          url: 'https://storage.googleapis.com/soyl-cosmetics-media/products/lip-gloss-clear.jpg',
          alt: 'Hydrating Lip Gloss Clear',
          position: 0,
        },
      ],
      inventory: { qty: 45, reserved: 0 },
    },
    {
      sku: 'SET-001',
      name: 'Complete Makeup Set - Classic',
      description: 'Curated set including foundation, lipstick, mascara, and blush. Perfect starter kit.',
      slug: 'complete-makeup-set-classic',
      price_cents: 499900, // ₹4,999
      currency: 'INR',
      attributes: {
        items: 4,
        value: 'Save ₹500',
      },
      images: [
        {
          url: 'https://storage.googleapis.com/soyl-cosmetics-media/products/makeup-set.jpg',
          alt: 'Complete Makeup Set Classic',
          position: 0,
        },
      ],
      inventory: { qty: 15, reserved: 0 },
    },
  ];

  for (const productData of products) {
    const { images, inventory, ...productFields } = productData;
    const product = await prisma.product.upsert({
      where: { sku: productData.sku },
      update: {},
      create: {
        ...productFields,
        images: {
          create: images,
        },
        inventory: {
          create: inventory,
        },
      },
    });
    console.log(`Created product: ${product.name}`);
  }

  // Create sample coupon
  const coupon = await prisma.coupon.upsert({
    where: { code: 'WELCOME10' },
    update: {},
    create: {
      code: 'WELCOME10',
      description: '10% off on first order',
      discountType: 'PERCENT',
      discountPct: 10,
      active: true,
      appliesToAll: true,
      usageLimit: 100,
      usageCount: 0,
    },
  });
  console.log('Created coupon:', coupon.code);

  console.log('Seeding completed!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

