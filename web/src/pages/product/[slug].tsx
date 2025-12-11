import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useQuery } from 'react-query';
import Image from 'next/image';
import { apiClient } from '../lib/api-client';
import { useCartStore } from '../lib/store';
import toast from 'react-hot-toast';

export default function ProductDetail() {
  const router = useRouter();
  const { slug } = router.query;
  const { addItem } = useCartStore();
  const [quantity, setQuantity] = useState(1);

  const { data: product, isLoading } = useQuery(
    ['product', slug],
    () => apiClient.getProduct(slug as string),
    { enabled: !!slug }
  );

  useEffect(() => {
    if (product) {
      apiClient.trackEvent('product_view', {
        productId: product.id,
        productName: product.name,
        slug: product.slug,
      });
    }
  }, [product]);

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">Loading...</div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">Product not found</div>
      </div>
    );
  }

  const available = (product.inventory?.qty || 0) - (product.inventory?.reserved || 0);
  const price = (product.price_cents / 100).toFixed(2);

  const handleAddToCart = async () => {
    if (available <= 0) {
      toast.error('Product out of stock');
      return;
    }

    if (quantity > available) {
      toast.error(`Only ${available} available`);
      return;
    }

    addItem({
      productId: product.id,
      name: product.name,
      slug: product.slug,
      price_cents: product.price_cents,
      image: product.images?.[0]?.url,
      qty: quantity,
    });

    try {
      await apiClient.trackEvent('add_to_cart', {
        productId: product.id,
        productName: product.name,
        price_cents: product.price_cents,
        qty: quantity,
      });
    } catch (error) {
      // Ignore analytics errors
    }

    toast.success('Added to cart');
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          {product.images?.[0] ? (
            <div className="relative h-96 bg-gray-100 rounded-lg overflow-hidden">
              <Image
                src={product.images[0].url}
                alt={product.images[0].alt || product.name}
                fill
                className="object-cover"
              />
            </div>
          ) : (
            <div className="h-96 bg-gray-100 rounded-lg flex items-center justify-center">
              No Image
            </div>
          )}
        </div>

        <div>
          <h1 className="text-4xl font-bold mb-4">{product.name}</h1>
          <p className="text-3xl font-bold text-primary-600 mb-6">₹{price}</p>

          {product.description && (
            <div className="mb-6">
              <h2 className="text-xl font-semibold mb-2">Description</h2>
              <p className="text-gray-700">{product.description}</p>
            </div>
          )}

          {product.attributes && (
            <div className="mb-6">
              <h2 className="text-xl font-semibold mb-2">Details</h2>
              <ul className="list-disc list-inside text-gray-700">
                {Object.entries(product.attributes).map(([key, value]) => (
                  <li key={key}>
                    <strong>{key}:</strong> {String(value)}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mb-6">
            <p className="text-sm text-gray-600 mb-2">
              Availability: {available > 0 ? `${available} in stock` : 'Out of stock'}
            </p>
          </div>

          {available > 0 && (
            <div className="mb-6">
              <label className="block text-sm font-medium mb-2">Quantity</label>
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="btn btn-secondary"
                >
                  -
                </button>
                <span className="text-lg font-semibold">{quantity}</span>
                <button
                  onClick={() => setQuantity((q) => Math.min(available, q + 1))}
                  className="btn btn-secondary"
                >
                  +
                </button>
              </div>
            </div>
          )}

          <button
            onClick={handleAddToCart}
            disabled={available <= 0}
            className={`btn btn-primary w-full text-lg py-3 ${
              available <= 0 ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          >
            {available > 0 ? 'Add to Cart' : 'Out of Stock'}
          </button>
        </div>
      </div>
    </div>
  );
}

