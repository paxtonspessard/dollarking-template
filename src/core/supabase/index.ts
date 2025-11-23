/**
 * Supabase Module
 *
 * Central export point for all Supabase-related functionality
 */

export { supabase, SupabaseClientWrapper } from './client';
export type { SupabaseClient } from './client';

export { authService, AuthService } from './auth';
export type { AuthCredentials, AuthResponse } from './auth';

export type { Database, User, Profile, Tables, Insertable, Updatable } from './types';
