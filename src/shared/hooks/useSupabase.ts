import { useState, useCallback } from 'react';
import { supabase } from '@core';
import type { PostgrestError } from '@supabase/supabase-js';

/**
 * useSupabase Hook
 *
 * Provides a simple interface for performing Supabase queries with loading/error states
 */

interface UseSupabaseReturn<T> {
  data: T | null;
  loading: boolean;
  error: PostgrestError | null;
  execute: () => Promise<void>;
  reset: () => void;
}

interface UseSupabaseOptions<T> {
  queryFn: () => Promise<{ data: T | null; error: PostgrestError | null }>;
  onSuccess?: (data: T) => void;
  onError?: (error: PostgrestError) => void;
}

/**
 * Generic hook for Supabase queries
 *
 * Example usage:
 * ```tsx
 * const { data, loading, error, execute } = useSupabase({
 *   queryFn: async () => {
 *     return await supabase
 *       .from('users')
 *       .select('*')
 *       .eq('id', userId);
 *   },
 *   onSuccess: (users) => console.log('Fetched users:', users),
 * });
 * ```
 */
export const useSupabase = <T>({
  queryFn,
  onSuccess,
  onError,
}: UseSupabaseOptions<T>): UseSupabaseReturn<T> => {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<PostgrestError | null>(null);

  const execute = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const result = await queryFn();

      if (result.error) {
        setError(result.error);
        onError?.(result.error);
      } else if (result.data) {
        setData(result.data);
        onSuccess?.(result.data);
      }
    } catch (err) {
      const postgrestError: PostgrestError = {
        message: err instanceof Error ? err.message : 'Unknown error',
        details: '',
        hint: '',
        code: 'UNKNOWN',
      };
      setError(postgrestError);
      onError?.(postgrestError);
    } finally {
      setLoading(false);
    }
  }, [queryFn, onSuccess, onError]);

  const reset = useCallback(() => {
    setData(null);
    setError(null);
    setLoading(false);
  }, []);

  return {
    data,
    loading,
    error,
    execute,
    reset,
  };
};

/**
 * Example: Query hook for fetching a user profile
 */
export const useUserProfile = (userId: string) => {
  return useSupabase({
    queryFn: async () => {
      return await supabase.from('profiles').select('*').eq('user_id', userId).single();
    },
  });
};
