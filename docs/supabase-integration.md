# Supabase Integration Guide

This guide explains how to use Supabase in your DollarKing mobile app.

## Overview

Supabase has been integrated into the DollarKing project with:
- ✅ Supabase client configured with environment variables
- ✅ Authentication service with sign in/up/out methods
- ✅ React hooks for easy component integration
- ✅ TypeScript types for your database schema
- ✅ DI container registration for dependency injection

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Using Authentication

```tsx
import { useAuth } from '@shared/hooks/useAuth';

function LoginScreen() {
  const { user, loading, signIn, signOut } = useAuth();

  const handleLogin = async () => {
    const { error } = await signIn({
      email: 'user@example.com',
      password: 'password123',
    });

    if (error) {
      console.error('Login failed:', error);
    }
  };

  if (loading) return <Text>Loading...</Text>;

  return (
    <View>
      {user ? (
        <Button title="Sign Out" onPress={signOut} />
      ) : (
        <Button title="Sign In" onPress={handleLogin} />
      )}
    </View>
  );
}
```

### 3. Using Supabase Queries

```tsx
import { useSupabase } from '@shared/hooks/useSupabase';
import { supabase } from '@core';

function UserListScreen() {
  const { data, loading, error, execute } = useSupabase({
    queryFn: async () => {
      return await supabase
        .from('users')
        .select('*')
        .order('created_at', { ascending: false });
    },
    onSuccess: (users) => {
      console.log('Fetched users:', users);
    },
  });

  useEffect(() => {
    execute(); // Fetch on mount
  }, []);

  if (loading) return <Text>Loading...</Text>;
  if (error) return <Text>Error: {error.message}</Text>;

  return (
    <FlatList
      data={data}
      renderItem={({ item }) => <Text>{item.email}</Text>}
    />
  );
}
```

### 4. Direct Supabase Client Usage

```tsx
import { supabase } from '@core';

// Insert data
const { data, error } = await supabase
  .from('profiles')
  .insert({
    user_id: user.id,
    display_name: 'John Doe',
  });

// Update data
const { data, error } = await supabase
  .from('profiles')
  .update({ display_name: 'Jane Doe' })
  .eq('user_id', user.id);

// Delete data
const { error } = await supabase
  .from('profiles')
  .delete()
  .eq('user_id', user.id);

// Realtime subscriptions
const channel = supabase
  .channel('profiles')
  .on('postgres_changes', {
    event: '*',
    schema: 'public',
    table: 'profiles',
  }, (payload) => {
    console.log('Change received!', payload);
  })
  .subscribe();
```

## Authentication Methods

### Sign Up
```tsx
const { error } = await signUp({
  email: 'user@example.com',
  password: 'password123',
});
```

### Sign In
```tsx
const { error } = await signIn({
  email: 'user@example.com',
  password: 'password123',
});
```

### Sign Out
```tsx
const { error } = await signOut();
```

### Reset Password
```tsx
const { error } = await resetPassword('user@example.com');
```

### Get Current User
```tsx
const user = await authService.getCurrentUser();
```

### Listen to Auth Changes
```tsx
const { data: { subscription } } = authService.onAuthStateChange((user) => {
  console.log('User changed:', user);
});

// Cleanup
subscription.unsubscribe();
```

## Database Types

Update your database types in `src/core/supabase/types.ts`:

```tsx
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
      // Add more tables here
    };
  };
}
```

## Environment Variables

Supabase credentials are configured in `.env.development`:

```env
SUPABASE_URL=https://bkajdoymbfafuahqcwpv.supabase.co
SUPABASE_ANON_KEY=sb_publishable_vK2usRQhCA8q2NiF_KjRgA_00HoUNK2
```

## File Structure

```
src/
├── core/
│   ├── supabase/
│   │   ├── client.ts        # Supabase client singleton
│   │   ├── auth.ts          # Authentication service
│   │   ├── types.ts         # Database type definitions
│   │   └── index.ts         # Exports
├── shared/
│   ├── hooks/
│   │   ├── useAuth.ts       # Auth hook
│   │   └── useSupabase.ts   # Generic query hook
```

## Next Steps

1. **Define your database schema** in Supabase dashboard
2. **Update types** in `src/core/supabase/types.ts`
3. **Create feature-specific queries** in your feature modules
4. **Set up Row Level Security (RLS)** policies in Supabase
5. **Configure email templates** for auth emails

## Resources

- [Supabase Documentation](https://supabase.com/docs)
- [Supabase Auth](https://supabase.com/docs/guides/auth)
- [Supabase Realtime](https://supabase.com/docs/guides/realtime)
- [React Native Guide](https://supabase.com/docs/guides/getting-started/tutorials/with-react-native)
