import React, { useState } from 'react';
import { useQuery } from 'react-query';
import { apiClient } from '../../lib/api-client';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

export default function AdminAnalytics() {
  const [startDate, setStartDate] = useState(
    new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  );
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);

  const { data, isLoading } = useQuery(
    ['admin-metrics', startDate, endDate],
    () => apiClient.getAdminMetrics(startDate, endDate),
    { keepPreviousData: true }
  );

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-8">Loading analytics...</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold mb-8">Analytics</h1>

      <div className="mb-6 flex gap-4">
        <div>
          <label className="block text-sm font-medium mb-2">Start Date</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="input"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">End Date</label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="input"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="card">
          <h2 className="text-2xl font-semibold mb-4">Daily Metrics</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data?.dailyMetrics || []}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="page_views" stroke="#8884d8" name="Page Views" />
              <Line type="monotone" dataKey="orders_completed" stroke="#82ca9d" name="Orders" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h2 className="text-2xl font-semibold mb-4">Revenue</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data?.dailyMetrics || []}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="revenue_inr" fill="#8884d8" name="Revenue (₹)" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="text-2xl font-semibold mb-4">Top Products</h2>
          <div className="space-y-2">
            {data?.topProducts?.slice(0, 10).map((product: any, index: number) => (
              <div key={index} className="flex justify-between">
                <span>{product.product_name || product.product_id}</span>
                <span className="font-semibold">{product.views} views</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h2 className="text-2xl font-semibold mb-4">Coupon Usage</h2>
          <div className="space-y-2">
            {data?.couponUsage?.map((coupon: any, index: number) => (
              <div key={index} className="flex justify-between">
                <span className="font-mono">{coupon.coupon_code}</span>
                <span className="font-semibold">
                  {coupon.usage_count} uses (₹{coupon.total_discount_inr?.toFixed(2) || 0})
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

