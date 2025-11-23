import { createClient, SupabaseClient } from '@supabase/supabase-js';
import Config from 'react-native-config';
import { logger } from '../logger/Logger';

/**
 * Supabase Client Configuration
 *
 * Provides a singleton Supabase client instance configured with
 * environment-specific credentials and custom options.
 */

class SupabaseClientWrapper {
  private static instance: SupabaseClient | null = null;

  /**
   * Get the Supabase client instance (singleton pattern)
   */
  public static getInstance(): SupabaseClient {
    if (!this.instance) {
      this.instance = this.createClient();
    }
    return this.instance;
  }

  /**
   * Create a new Supabase client instance
   */
  private static createClient(): SupabaseClient {
    const supabaseUrl = Config.SUPABASE_URL || process.env.SUPABASE_URL;
    const supabaseKey = Config.SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseKey) {
      const error = 'Supabase credentials are missing. Please check your .env file.';
      logger.error(error);
      throw new Error(error);
    }

    logger.info('Initializing Supabase client', {
      url: supabaseUrl,
      // Don't log the full key for security
      keyPrefix: supabaseKey.substring(0, 10) + '...',
    });

    const client = createClient(supabaseUrl, supabaseKey, {
      auth: {
        // Auto refresh tokens
        autoRefreshToken: true,
        // Persist auth state in storage
        persistSession: true,
        // Detect session from URL (useful for deep links)
        detectSessionInUrl: false,
      },
      // Global fetch options
      global: {
        headers: {
          'X-Client-Info': 'dollarking-mobile-app',
        },
      },
    });

    logger.info('Supabase client initialized successfully');
    return client;
  }

  /**
   * Reset the client instance (useful for testing or re-initialization)
   */
  public static resetInstance(): void {
    this.instance = null;
  }
}

// Export the singleton instance
export const supabase = SupabaseClientWrapper.getInstance();

// Export the wrapper class for testing
export { SupabaseClientWrapper };

// Re-export Supabase types for convenience
export type { SupabaseClient } from '@supabase/supabase-js';
