'use client';

import { useUserStore, useIsAuthenticated, useIsLoading, useUser } from '@/store/userStore';

export function LinkedInSignIn() {
  const isAuthenticated = useIsAuthenticated();
  const isLoading = useIsLoading();
  const user = useUser();
  const logout = useUserStore((state) => state.logout);

  const handleSignIn = () => {
    window.location.href = '/api/auth/linkedin/start';
  };

  const handleLogout = () => {
    logout();
  };

  if (isLoading) {
    return (
      <button 
        disabled
        className="bg-gray-400 text-white font-medium py-2 px-4 rounded-lg flex items-center gap-2 cursor-not-allowed"
      >
        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
        Loading...
      </button>
    );
  }

  if (isAuthenticated && user) {
    return (
      <div className="flex items-center gap-3">
        <span className="text-gray-700">
          Welcome, {user.firstName} {user.lastName}
        </span>
        <button
          onClick={handleLogout}
          className="bg-red-600 hover:bg-red-700 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200"
        >
          Sign Out
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={handleSignIn}
      className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200 flex items-center gap-2"
    >
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
      </svg>
      Sign in with LinkedIn
    </button>
  );
}