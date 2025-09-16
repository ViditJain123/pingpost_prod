'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

// User interface based on what we get from LinkedIn OAuth and database
export interface User {
  id: string; // LinkedIn ID
  firstName: string;
  lastName: string;
  email: string;
  provider: 'linkedin';
  _id?: string; // MongoDB ID (optional for backward compatibility)
}

// Authentication states
export type AuthState = 'idle' | 'loading' | 'authenticated' | 'unauthenticated' | 'error';

interface UserState {
  // User data
  user: User | null;
  
  // Authentication state
  authState: AuthState;
  error: string | null;
  
  // Actions
  setUser: (user: User) => void;
  clearUser: () => void;
  setAuthState: (state: AuthState) => void;
  setError: (error: string | null) => void;
  
  // Helper actions
  login: (user: User) => void;
  logout: () => void;
  
  // Session management
  initializeFromSession: () => Promise<void>;
  checkSession: () => Promise<boolean>;
  refreshUserData: () => Promise<void>;
}

export const useUserStore = create<UserState>()(
  persist(
    (set, get) => ({
      // Initial state
      user: null,
      authState: 'idle',
      error: null,
      
      // Basic setters
      setUser: (user: User) => set({ user }),
      clearUser: () => set({ user: null }),
      setAuthState: (authState: AuthState) => set({ authState }),
      setError: (error: string | null) => set({ error }),
      
      // Combined actions
      login: (user: User) => set({ 
        user, 
        authState: 'authenticated', 
        error: null 
      }),
      
      logout: () => {
        // Clear the session cookie by making a request to logout endpoint
        fetch('/api/auth/logout', { method: 'POST' }).catch(() => {
          // If logout endpoint doesn't exist, just clear local state
        });
        
        set({ 
          user: null, 
          authState: 'unauthenticated', 
          error: null 
        });
      },
      
      // Initialize user state from session
      initializeFromSession: async () => {
        const { authState } = get();
        
        // Don't re-initialize if already authenticated
        if (authState === 'authenticated') return;
        
        set({ authState: 'loading' });
        
        try {
          const response = await fetch('/api/auth/session');
          
          if (response.ok) {
            const sessionData = await response.json();
            if (sessionData.user) {
              set({ 
                user: sessionData.user, 
                authState: 'authenticated',
                error: null
              });
            } else {
              set({ 
                user: null, 
                authState: 'unauthenticated',
                error: null
              });
            }
          } else {
            set({ 
              user: null, 
              authState: 'unauthenticated',
              error: null
            });
          }
        } catch (error) {
          console.error('Failed to initialize session:', error);
          set({ 
            user: null, 
            authState: 'error',
            error: 'Failed to load session'
          });
        }
      },
      
      // Check if user is still authenticated
      checkSession: async (): Promise<boolean> => {
        try {
          const response = await fetch('/api/auth/session');
          if (response.ok) {
            const sessionData = await response.json();
            if (sessionData.user) {
              const { user: currentUser } = get();
              // Update user data if it has changed
              if (!currentUser || currentUser.id !== sessionData.user.id) {
                set({ 
                  user: sessionData.user, 
                  authState: 'authenticated',
                  error: null
                });
              }
              return true;
            }
          }
          // Session is invalid
          set({ 
            user: null, 
            authState: 'unauthenticated',
            error: null
          });
          return false;
        } catch (error) {
          console.error('Session check failed:', error);
          set({ 
            authState: 'error',
            error: 'Session check failed'
          });
          return false;
        }
      },

      // Refresh user data from database
      refreshUserData: async (): Promise<void> => {
        try {
          const response = await fetch('/api/auth/session?refresh=true');
          if (response.ok) {
            const sessionData = await response.json();
            if (sessionData.user) {
              set({ 
                user: sessionData.user, 
                authState: 'authenticated',
                error: null
              });
            }
          }
        } catch (error) {
          console.error('Failed to refresh user data:', error);
          set({ 
            error: 'Failed to refresh user data'
          });
        }
      }
    }),
    {
      name: 'user-storage',
      storage: createJSONStorage(() => localStorage),
      // Only persist user data and auth state, not loading states
      partialize: (state) => ({ 
        user: state.user,
        authState: state.authState === 'loading' ? 'idle' : state.authState
      }),
    }
  )
);

// Selector hooks for common use cases
export const useUser = () => useUserStore((state) => state.user);
export const useAuthState = () => useUserStore((state) => state.authState);
export const useIsAuthenticated = () => useUserStore((state) => state.authState === 'authenticated');
export const useIsLoading = () => useUserStore((state) => state.authState === 'loading');