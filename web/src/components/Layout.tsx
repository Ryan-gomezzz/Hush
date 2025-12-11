import React from 'react';
import Link from 'next/link';
import { useAuthStore } from '../lib/store';
import { useRouter } from 'next/router';

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const { user, setUser } = useAuthStore();
  const router = useRouter();
  const isAdmin = router.pathname.startsWith('/admin');

  const handleLogout = async () => {
    const apiClient = (await import('../lib/api-client')).apiClient;
    await apiClient.logout();
    setUser(null);
    router.push('/');
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-white shadow-sm">
        <nav className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link href={isAdmin ? '/admin' : '/'} className="text-2xl font-bold text-primary-600">
              SOYL Cosmetics
            </Link>
            <div className="flex items-center gap-4">
              {!isAdmin && (
                <>
                  <Link href="/" className="hover:text-primary-600">
                    Products
                  </Link>
                  <Link href="/chat" className="hover:text-primary-600">
                    Chat
                  </Link>
                </>
              )}
              {user ? (
                <>
                  {user.role === 'ADMIN' && !isAdmin && (
                    <Link href="/admin" className="hover:text-primary-600">
                      Admin
                    </Link>
                  )}
                  <span className="text-sm text-gray-600">{user.email}</span>
                  <button
                    onClick={handleLogout}
                    className="btn btn-secondary text-sm"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  {!isAdmin && (
                    <Link href="/admin/login" className="btn btn-secondary text-sm">
                      Login
                    </Link>
                  )}
                </>
              )}
            </div>
          </div>
        </nav>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="bg-gray-800 text-white py-8 mt-auto">
        <div className="container mx-auto px-4 text-center">
          <p>&copy; 2024 SOYL Cosmetics. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

