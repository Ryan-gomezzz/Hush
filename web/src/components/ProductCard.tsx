import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useCartStore } from '../lib/store';
import { apiClient } from '../lib/api-client';
import toast from 'react-hot-toast';

interface ProductCardProps {
  product: {
    id: string;
    name: string;
    slug: string;
    price_cents: number;
    images?: Array<{ url: string; alt?: string }>;
    inventory?: { qty: number; reserved: number };
  };
}

export default function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCartStore();
  const available = (product.inventory?.qty || 0) - (product.inventory?.reserved || 0);

  const handleAddToCart = async () => {
    if (available <= 0) {
      toast.error('Product out of stock');
      return;
    }

    addItem({
      productId: product.id,
      name: product.name,
      slug: product.slug,
      price_cents: product.price_cents,
      image: product.images?.[0]?.url,
      qty: 1,
    });

    // Track analytics event
    try {
      await apiClient.trackEvent('add_to_cart', {
        productId: product.id,
        productName: product.name,
        price_cents: product.price_cents,
      });
    } catch (error) {
      // Ignore analytics errors
    }

    toast.success('Added to cart');
  };

  const price = (product.price_cents / 100).toFixed(2);

  return (
    <div className="card hover:shadow-lg transition-shadow">
      <Link href={`/product/${product.slug}`}>
        <div className="relative h-64 mb-4 bg-gray-100 rounded-lg overflow-hidden">
          {product.images?.[0] ? (
            <Image
              src={product.images[0].url}
              alt={product.images[0].alt || product.name}
              fill
              className="object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-400">
              No Image
            </div>
          )}
        </div>
      </Link>
      <Link href={`/product/${product.slug}`}>
        <h3 className="text-lg font-semibold mb-2 hover:text-primary-600">
          {product.name}
        </h3>
      </Link>
      <div className="flex items-center justify-between">
        <span className="text-2xl font-bold text-primary-600">₹{price}</span>
        <button
          onClick={handleAddToCart}
          disabled={available <= 0}
          className={`btn btn-primary ${available <= 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          {available > 0 ? 'Add to Cart' : 'Out of Stock'}
        </button>
      </div>
      {available <= 5 && available > 0 && (
        <p className="text-sm text-orange-600 mt-2">Only {available} left!</p>
      )}
    </div>
  );
}

