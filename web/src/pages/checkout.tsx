import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useCartStore } from '../lib/store';
import { apiClient } from '../lib/api-client';
import toast from 'react-hot-toast';

export default function Checkout() {
  const router = useRouter();
  const { items, getTotal, clearCart } = useCartStore();
  const [couponCode, setCouponCode] = useState('');
  const [coupon, setCoupon] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    shipping_name: '',
    shipping_address: {
      street: '',
      city: '',
      state: '',
      zip: '',
      country: 'India',
    },
  });

  useEffect(() => {
    if (items.length === 0) {
      router.push('/');
    }
  }, [items, router]);

  useEffect(() => {
    apiClient.trackEvent('checkout_started', {
      itemCount: items.length,
      total_cents: getTotal(),
    });
  }, []);

  const subtotal = getTotal();
  const discount = coupon?.discountAmount || 0;
  const total = subtotal - discount;

  const handleCouponValidate = async () => {
    if (!couponCode) return;

    try {
      const result = await apiClient.validateCoupon(couponCode, subtotal);
      if (result.valid) {
        setCoupon(result.coupon);
        toast.success('Coupon applied!');
      } else {
        toast.error(result.error || 'Invalid coupon');
        setCoupon(null);
      }
    } catch (error: any) {
      toast.error('Failed to validate coupon');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const order = await apiClient.createOrder({
        items: items.map((item) => ({
          productId: item.productId,
          qty: item.qty,
        })),
        shipping_name: formData.shipping_name,
        shipping_address: formData.shipping_address,
        couponCode: coupon?.code,
      });

      clearCart();
      toast.success('Order placed successfully!');
      router.push(`/order/${order.id}`);
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to create order');
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return null;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <form onSubmit={handleSubmit} className="card space-y-6">
            <h2 className="text-2xl font-semibold">Shipping Information</h2>

            <div>
              <label className="block text-sm font-medium mb-2">Full Name</label>
              <input
                type="text"
                required
                value={formData.shipping_name}
                onChange={(e) =>
                  setFormData({ ...formData, shipping_name: e.target.value })
                }
                className="input"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Street Address</label>
              <input
                type="text"
                required
                value={formData.shipping_address.street}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    shipping_address: {
                      ...formData.shipping_address,
                      street: e.target.value,
                    },
                  })
                }
                className="input"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">City</label>
                <input
                  type="text"
                  required
                  value={formData.shipping_address.city}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      shipping_address: {
                        ...formData.shipping_address,
                        city: e.target.value,
                      },
                    })
                  }
                  className="input"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">State</label>
                <input
                  type="text"
                  required
                  value={formData.shipping_address.state}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      shipping_address: {
                        ...formData.shipping_address,
                        state: e.target.value,
                      },
                    })
                  }
                  className="input"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">ZIP Code</label>
                <input
                  type="text"
                  required
                  value={formData.shipping_address.zip}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      shipping_address: {
                        ...formData.shipping_address,
                        zip: e.target.value,
                      },
                    })
                  }
                  className="input"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Country</label>
                <input
                  type="text"
                  required
                  value={formData.shipping_address.country}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      shipping_address: {
                        ...formData.shipping_address,
                        country: e.target.value,
                      },
                    })
                  }
                  className="input"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary w-full"
            >
              {loading ? 'Processing...' : 'Place Order'}
            </button>
          </form>
        </div>

        <div>
          <div className="card">
            <h2 className="text-2xl font-semibold mb-4">Order Summary</h2>

            <div className="space-y-2 mb-4">
              {items.map((item) => (
                <div key={item.productId} className="flex justify-between text-sm">
                  <span>
                    {item.name} x {item.qty}
                  </span>
                  <span>₹{((item.price_cents * item.qty) / 100).toFixed(2)}</span>
                </div>
              ))}
            </div>

            <div className="border-t pt-4 space-y-2">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>₹{(subtotal / 100).toFixed(2)}</span>
              </div>

              {coupon && (
                <div className="flex justify-between text-green-600">
                  <span>Discount ({coupon.code})</span>
                  <span>-₹{(discount / 100).toFixed(2)}</span>
                </div>
              )}

              <div className="flex justify-between font-bold text-lg border-t pt-2">
                <span>Total</span>
                <span>₹{(total / 100).toFixed(2)}</span>
              </div>
            </div>

            <div className="mt-6">
              <label className="block text-sm font-medium mb-2">Coupon Code</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  placeholder="Enter code"
                  className="input flex-1"
                />
                <button
                  type="button"
                  onClick={handleCouponValidate}
                  className="btn btn-secondary"
                >
                  Apply
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

