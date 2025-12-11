import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { apiClient } from '../../lib/api-client';
import toast from 'react-hot-toast';

export default function AdminCoupons() {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    code: '',
    description: '',
    discountType: 'PERCENT' as 'PERCENT' | 'FIXED',
    discountPct: 0,
    discountCents: 0,
    active: true,
    usageLimit: undefined as number | undefined,
    startsAt: '',
    endsAt: '',
  });
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery('coupons', () => apiClient.getCoupons());

  const createMutation = useMutation(
    (coupon: any) => apiClient.createCoupon(coupon),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('coupons');
        toast.success('Coupon created');
        setShowForm(false);
        setFormData({
          code: '',
          description: '',
          discountType: 'PERCENT',
          discountPct: 0,
          discountCents: 0,
          active: true,
          usageLimit: undefined,
          startsAt: '',
          endsAt: '',
        });
      },
      onError: (error: any) => {
        toast.error(error.response?.data?.error || 'Failed to create coupon');
      },
    }
  );

  const deleteMutation = useMutation(
    (id: string) => apiClient.deleteCoupon(id),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('coupons');
        toast.success('Coupon deleted');
      },
    }
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const coupon: any = {
      code: formData.code,
      description: formData.description,
      discountType: formData.discountType,
      active: formData.active,
    };

    if (formData.discountType === 'PERCENT') {
      coupon.discountPct = formData.discountPct;
    } else {
      coupon.discountCents = formData.discountCents;
    }

    if (formData.usageLimit) {
      coupon.usageLimit = formData.usageLimit;
    }

    if (formData.startsAt) {
      coupon.startsAt = new Date(formData.startsAt).toISOString();
    }

    if (formData.endsAt) {
      coupon.endsAt = new Date(formData.endsAt).toISOString();
    }

    createMutation.mutate(coupon);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-bold">Coupons</h1>
        <button onClick={() => setShowForm(!showForm)} className="btn btn-primary">
          {showForm ? 'Cancel' : 'Create Coupon'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="card mb-8 space-y-4">
          <h2 className="text-2xl font-semibold">Create New Coupon</h2>

          <div>
            <label className="block text-sm font-medium mb-2">Code</label>
            <input
              type="text"
              required
              value={formData.code}
              onChange={(e) =>
                setFormData({ ...formData, code: e.target.value.toUpperCase() })
              }
              className="input"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Description</label>
            <input
              type="text"
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              className="input"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Discount Type</label>
            <select
              value={formData.discountType}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  discountType: e.target.value as 'PERCENT' | 'FIXED',
                })
              }
              className="input"
            >
              <option value="PERCENT">Percentage</option>
              <option value="FIXED">Fixed Amount</option>
            </select>
          </div>

          {formData.discountType === 'PERCENT' ? (
            <div>
              <label className="block text-sm font-medium mb-2">Discount %</label>
              <input
                type="number"
                min="0"
                max="100"
                required
                value={formData.discountPct}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    discountPct: parseInt(e.target.value) || 0,
                  })
                }
                className="input"
              />
            </div>
          ) : (
            <div>
              <label className="block text-sm font-medium mb-2">Discount (₹)</label>
              <input
                type="number"
                min="0"
                required
                value={formData.discountCents / 100}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    discountCents: Math.floor(parseFloat(e.target.value) * 100) || 0,
                  })
                }
                className="input"
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium mb-2">Usage Limit</label>
            <input
              type="number"
              min="1"
              value={formData.usageLimit || ''}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  usageLimit: e.target.value ? parseInt(e.target.value) : undefined,
                })
              }
              className="input"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Start Date</label>
              <input
                type="datetime-local"
                value={formData.startsAt}
                onChange={(e) =>
                  setFormData({ ...formData, startsAt: e.target.value })
                }
                className="input"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">End Date</label>
              <input
                type="datetime-local"
                value={formData.endsAt}
                onChange={(e) =>
                  setFormData({ ...formData, endsAt: e.target.value })
                }
                className="input"
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary">
            Create Coupon
          </button>
        </form>
      )}

      {isLoading ? (
        <div className="text-center py-8">Loading...</div>
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left p-4">Code</th>
                <th className="text-left p-4">Type</th>
                <th className="text-left p-4">Discount</th>
                <th className="text-left p-4">Usage</th>
                <th className="text-left p-4">Status</th>
                <th className="text-left p-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {data?.coupons?.map((coupon: any) => (
                <tr key={coupon.id} className="border-b">
                  <td className="p-4 font-mono">{coupon.code}</td>
                  <td className="p-4">{coupon.discountType}</td>
                  <td className="p-4">
                    {coupon.discountType === 'PERCENT'
                      ? `${coupon.discountPct}%`
                      : `₹${(coupon.discountCents / 100).toFixed(2)}`}
                  </td>
                  <td className="p-4">
                    {coupon.usageCount}
                    {coupon.usageLimit ? ` / ${coupon.usageLimit}` : ''}
                  </td>
                  <td className="p-4">
                    <span
                      className={`px-2 py-1 rounded ${
                        coupon.active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {coupon.active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="p-4">
                    <button
                      onClick={() => deleteMutation.mutate(coupon.id)}
                      className="btn btn-danger text-sm"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

