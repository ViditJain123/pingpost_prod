'use client';

import { useEffect } from 'react';
import { useUserStore } from '@/store/userStore';

interface UserStoreProviderProps {
  children: React.ReactNode;
}

export function UserStoreProvider({ children }: UserStoreProviderProps) {
  const initializeFromSession = useUserStore((state) => state.initializeFromSession);

  useEffect(() => {
    // Initialize user state from session when the app loads
    initializeFromSession();
  }, [initializeFromSession]);

  return <>{children}</>;
}