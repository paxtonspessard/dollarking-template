import { supabase } from './client';
import { logger } from '../logger/Logger';
import type { User } from '@supabase/supabase-js';

/**
 * Authentication Service
 *
 * Provides methods for user authentication using Supabase Auth.
 */

export interface AuthCredentials {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: User | null;
  error: Error | null;
}

export class AuthService {
  /**
   * Sign up a new user with email and password
   */
  async signUp(credentials: AuthCredentials): Promise<AuthResponse> {
    try {
      logger.info('Attempting to sign up user', { email: credentials.email });

      const { data, error } = await supabase.auth.signUp({
        email: credentials.email,
        password: credentials.password,
      });

      if (error) {
        logger.error('Sign up failed', { error: error.message });
        return { user: null, error };
      }

      logger.info('User signed up successfully', { userId: data.user?.id });
      return { user: data.user, error: null };
    } catch (error) {
      logger.error('Sign up exception', { error });
      return { user: null, error: error as Error };
    }
  }

  /**
   * Sign in a user with email and password
   */
  async signIn(credentials: AuthCredentials): Promise<AuthResponse> {
    try {
      logger.info('Attempting to sign in user', { email: credentials.email });

      const { data, error } = await supabase.auth.signInWithPassword({
        email: credentials.email,
        password: credentials.password,
      });

      if (error) {
        logger.error('Sign in failed', { error: error.message });
        return { user: null, error };
      }

      logger.info('User signed in successfully', { userId: data.user?.id });
      return { user: data.user, error: null };
    } catch (error) {
      logger.error('Sign in exception', { error });
      return { user: null, error: error as Error };
    }
  }

  /**
   * Sign out the current user
   */
  async signOut(): Promise<{ error: Error | null }> {
    try {
      logger.info('Attempting to sign out user');

      const { error } = await supabase.auth.signOut();

      if (error) {
        logger.error('Sign out failed', { error: error.message });
        return { error };
      }

      logger.info('User signed out successfully');
      return { error: null };
    } catch (error) {
      logger.error('Sign out exception', { error });
      return { error: error as Error };
    }
  }

  /**
   * Get the current authenticated user
   */
  async getCurrentUser(): Promise<User | null> {
    try {
      const {
        data: { user },
        error,
      } = await supabase.auth.getUser();

      if (error) {
        logger.error('Failed to get current user', { error: error.message });
        return null;
      }

      return user;
    } catch (error) {
      logger.error('Get current user exception', { error });
      return null;
    }
  }

  /**
   * Get the current session
   */
  async getSession() {
    try {
      const {
        data: { session },
        error,
      } = await supabase.auth.getSession();

      if (error) {
        logger.error('Failed to get session', { error: error.message });
        return null;
      }

      return session;
    } catch (error) {
      logger.error('Get session exception', { error });
      return null;
    }
  }

  /**
   * Reset password for a user
   */
  async resetPassword(email: string): Promise<{ error: Error | null }> {
    try {
      logger.info('Attempting to reset password', { email });

      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: 'dollarking://reset-password',
      });

      if (error) {
        logger.error('Password reset failed', { error: error.message });
        return { error };
      }

      logger.info('Password reset email sent successfully');
      return { error: null };
    } catch (error) {
      logger.error('Password reset exception', { error });
      return { error: error as Error };
    }
  }

  /**
   * Update user password
   */
  async updatePassword(newPassword: string): Promise<{ error: Error | null }> {
    try {
      logger.info('Attempting to update password');

      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) {
        logger.error('Password update failed', { error: error.message });
        return { error };
      }

      logger.info('Password updated successfully');
      return { error: null };
    } catch (error) {
      logger.error('Password update exception', { error });
      return { error: error as Error };
    }
  }

  /**
   * Listen to auth state changes
   */
  onAuthStateChange(callback: (user: User | null) => void) {
    return supabase.auth.onAuthStateChange((event, session) => {
      logger.info('Auth state changed', { event, userId: session?.user?.id });
      callback(session?.user || null);
    });
  }
}

// Export singleton instance
export const authService = new AuthService();
