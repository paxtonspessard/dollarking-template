/**
 * Supabase Type Definitions
 *
 * Define your database schema types here.
 * These types should match your Supabase database schema.
 */

// Example: User table type
export interface User {
  id: string;
  email: string;
  created_at: string;
  updated_at: string;
  // Add other user fields as needed
}

// Example: Profile table type
export interface Profile {
  id: string;
  user_id: string;
  display_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  created_at: string;
  updated_at: string;
}

// Database schema type (update as you define tables)
export interface Database {
  public: {
    Tables: {
      users: {
        Row: User;
        Insert: Omit<User, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<User, 'id' | 'created_at' | 'updated_at'>>;
      };
      profiles: {
        Row: Profile;
        Insert: Omit<Profile, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<Profile, 'id' | 'created_at' | 'updated_at'>>;
      };
      // Add more tables here as you create them
    };
    Views: {
      // Define views here if you have any
    };
    Functions: {
      // Define database functions here if you have any
    };
  };
}

// Helper types for working with Supabase queries
export type Tables<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Row'];

export type Insertable<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Insert'];

export type Updatable<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Update'];
