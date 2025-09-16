'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUserStore, useIsAuthenticated, useIsLoading, useUser } from '@/store/userStore';

export function DashboardClient() {
  const router = useRouter();
  const isAuthenticated = useIsAuthenticated();
  const isLoading = useIsLoading();
  const user = useUser();
  const { logout, checkSession } = useUserStore();

  useEffect(() => {
    // Check session on mount
    checkSession().then((isValid) => {
      if (!isValid) {
        router.push('/');
      }
    });
  }, [checkSession, router]);

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <div>
        Loading
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <h1 className="text-xl font-semibold text-gray-900">Dashboard</h1>
            <div className="flex items-center gap-4">
              <span className="text-gray-700">
                {user.firstName} {user.lastName}
              </span>
              <button
                onClick={handleLogout}
                className="bg-red-600 hover:bg-red-700 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </header>
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Welcome, {user.firstName} {user.lastName}!
          </h2>
          <div className="space-y-4">
            <div>
              <h3 className="font-medium text-gray-900">Profile Information</h3>
              <div className="mt-2 space-y-2 text-sm text-gray-600">
                <p><strong>Name:</strong> {user.firstName} {user.lastName}</p>
                <p><strong>Email:</strong> {user.email}</p>
                <p><strong>Provider:</strong> {user.provider}</p>
                <p><strong>User ID:</strong> {user.id}</p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}