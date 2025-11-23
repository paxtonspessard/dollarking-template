import { useState, useEffect, useCallback } from 'react';
import { authService } from '@core';
import type { User } from '@supabase/supabase-js';
import type { AuthCredentials } from '@core';

/**
 * useAuth Hook
 *
 * Provides authentication state and methods for your components
 */

interface UseAuthReturn {
  user: User | null;
  loading: boolean;
  signIn: (credentials: AuthCredentials) => Promise<{ error: Error | null }>;
  signUp: (credentials: AuthCredentials) => Promise<{ error: Error | null }>;
  signOut: () => Promise<{ error: Error | null }>;
  resetPassword: (email: string) => Promise<{ error: Error | null }>;
}

export const useAuth = (): UseAuthReturn => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Initialize auth state
  useEffect(() => {
    // Get current user on mount
    authService.getCurrentUser().then(currentUser => {
      setUser(currentUser);
      setLoading(false);
    });

    // Listen to auth state changes
    const {
      data: { subscription },
    } = authService.onAuthStateChange(currentUser => {
      setUser(currentUser);
      setLoading(false);
    });

    // Cleanup subscription on unmount
    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const signIn = useCallback(async (credentials: AuthCredentials) => {
    setLoading(true);
    const { user: signedInUser, error } = await authService.signIn(credentials);
    if (!error && signedInUser) {
      setUser(signedInUser);
    }
    setLoading(false);
    return { error };
  }, []);

  const signUp = useCallback(async (credentials: AuthCredentials) => {
    setLoading(true);
    const { user: newUser, error } = await authService.signUp(credentials);
    if (!error && newUser) {
      setUser(newUser);
    }
    setLoading(false);
    return { error };
  }, []);

  const signOut = useCallback(async () => {
    setLoading(true);
    const { error } = await authService.signOut();
    if (!error) {
      setUser(null);
    }
    setLoading(false);
    return { error };
  }, []);

  const resetPassword = useCallback(async (email: string) => {
    return authService.resetPassword(email);
  }, []);

  return {
    user,
    loading,
    signIn,
    signUp,
    signOut,
    resetPassword,
  };
};
