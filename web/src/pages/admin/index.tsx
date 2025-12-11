import React, { useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useAuthStore } from '../../lib/store';

export default function AdminDashboard() {
  const router = useRouter();
  const { user, isAdmin } = useAuthStore();

  useEffect(() => {
    if (!user || !isAdmin()) {
      router.push('/admin/login');
    }
  }, [user, isAdmin, router]);

  if (!user || !isAdmin()) {
    return null;
  }

  const menuItems = [
    { href: '/admin/products', title: 'Products', description: 'Manage product catalog' },
    { href: '/admin/inventory', title: 'Inventory', description: 'Manage stock levels' },
    { href: '/admin/coupons', title: 'Coupons', description: 'Create and manage coupons' },
    { href: '/admin/orders', title: 'Orders', description: 'View and fulfill orders' },
    { href: '/admin/analytics', title: 'Analytics', description: 'View business metrics' },
    { href: '/admin/chatbot', title: 'Chatbot', description: 'Manage chatbot documents' },
  ];

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold mb-8">Admin Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {menuItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="card hover:shadow-lg transition-shadow"
          >
            <h2 className="text-2xl font-semibold mb-2">{item.title}</h2>
            <p className="text-gray-600">{item.description}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}

