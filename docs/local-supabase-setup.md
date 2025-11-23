# Local Supabase Development Setup

This guide explains how to set up and use local Supabase for development, allowing you to test authentication flows, database operations, and other features without affecting production data.

## Why Local Supabase?

**Benefits:**
- ✅ Complete isolation from production
- ✅ Instant database resets (`supabase db reset`)
- ✅ No API limits, completely free
- ✅ Fast iteration without network latency
- ✅ Test auth flows, migrations, and features safely
- ✅ Same code works on local, dev, and production

**Use Cases:**
- Testing user authentication (sign up, login, password reset)
- Creating dummy users and test data
- Testing onboarding flows
- Developing new features
- Testing database migrations before production

---

## Prerequisites

### 1. Install Docker Desktop

Local Supabase requires Docker to run.

**Download:** https://www.docker.com/products/docker-desktop

**Installation:**
1. Download Docker Desktop for Mac
2. Install and launch Docker Desktop
3. Verify installation:
   ```bash
   docker --version
   ```

### 2. Supabase CLI

Already installed! ✓ (Installed via Homebrew in previous session)

Verify:
```bash
supabase --version
```

---

## Quick Start Guide

### Step 1: Start Local Supabase

From your project root:

```bash
supabase start
```

**First run takes 2-3 minutes** as it downloads Docker images. Subsequent starts are ~10 seconds.

**Expected output:**
```
Started supabase local development setup.

         API URL: http://localhost:54321
          DB URL: postgresql://postgres:postgres@localhost:54322/postgres
      Studio URL: http://localhost:54323
    Inbucket URL: http://localhost:54324
        anon key: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
service_role key: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Step 2: Update Environment Variables (if needed)

The default local credentials are already in `.env.local`:

```bash
SUPABASE_URL=http://localhost:54321
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**If you see different keys**, copy them from the `supabase start` output to `.env.local`.

### Step 3: Run Your App with Local Environment

```bash
npm run start:local
```

**Or for specific platforms:**
```bash
npm run ios:local     # iPhone simulator or device
npm run android:local # Android emulator or device
npm run web:local     # Web browser
```

### Step 4: Access Supabase Studio

Open your browser to: **http://localhost:54323**

This is your local Supabase dashboard where you can:
- View tables and data
- Run SQL queries
- Manage users and auth
- View logs
- Test APIs

### Step 5: Test Authentication

Your app now connects to local Supabase! Try:

1. **Sign up a test user** in your app
2. Go to Studio → Authentication → Users
3. See your test user appear instantly

### Step 6: Reset When Done Testing

```bash
supabase db reset
```

This **completely wipes** your local database and resets to migrations. Perfect for:
- Cleaning up test data
- Starting fresh
- Testing migrations from scratch

---

## Daily Workflow

### Morning: Start Local Supabase

```bash
# Terminal 1: Start Supabase
supabase start

# Terminal 2: Start your app in local mode
npm run start:local
```

### During Development: Quick Commands

```bash
# View database status
supabase status

# Stop Supabase (keeps data)
supabase stop

# Reset database (wipes data)
supabase db reset

# View logs
supabase logs
```

### Evening: Stop Supabase

```bash
supabase stop
```

Data persists! Next `supabase start` will have your data intact.

---

## Environment Switching

The project supports multiple environments:

| Command | Environment | Supabase Instance | Use Case |
|---------|-------------|-------------------|----------|
| `npm run start:local` | Local | http://localhost:54321 | Local dev with Docker |
| `npm run start:dev` | Development | Cloud (bkajdoymbfafuahqcwpv) | Testing on cloud dev project |
| `npm run start:prod` | Production | Cloud (bkajdoymbfafuahqcwpv) | Real users (use carefully!) |

**How it works:**
- Environment is set via `NODE_ENV` in package.json scripts
- `config/environments/index.ts` reads `NODE_ENV` and loads the right Supabase URL/key
- Supabase client automatically connects to the right instance
- **Same code, different data!**

---

## Testing Scenarios

### Scenario 1: Test User Sign Up Flow

```bash
# Start local Supabase
supabase start

# Run app
npm run ios:local

# In app:
# 1. Go to sign up screen
# 2. Enter email: test@example.com, password: testpass123
# 3. Submit

# In Studio (http://localhost:54323):
# → Authentication → Users
# → See test@example.com appear!
```

### Scenario 2: Test with Dummy Data

```bash
# In Studio SQL Editor:
INSERT INTO users (email, name) VALUES
  ('alice@test.com', 'Alice'),
  ('bob@test.com', 'Bob'),
  ('charlie@test.com', 'Charlie');

# Now your app can query this data!
```

### Scenario 3: Test Database Migrations

```bash
# Create migration
supabase migration new add_profiles_table

# Edit migration file in supabase/migrations/

# Apply migration locally
supabase db reset

# Test in app
npm run start:local

# If it works, apply to production later:
# supabase db push
```

### Scenario 4: Clean Slate Testing

```bash
# Reset everything
supabase db reset

# Run app
npm run start:local

# Test fresh user onboarding experience
```

---

## Troubleshooting

### Docker Not Running

**Error:** `Cannot connect to Docker daemon`

**Solution:**
1. Launch Docker Desktop
2. Wait for Docker whale icon to show "running"
3. Try `supabase start` again

### Port Already in Use

**Error:** `Port 54321 already in use`

**Solution:**
```bash
# Stop Supabase
supabase stop

# Or kill the process on that port
lsof -ti:54321 | xargs kill
```

### App Still Connects to Production

**Check:**
1. Are you running `npm run start:local`? (Not just `npm start`)
2. Check console logs for "Environment: local"
3. Check `config.supabase.url` in debugger (should be localhost:54321)

**Force clear cache:**
```bash
# Stop app
# Restart with:
npm run start:local -- --clear
```

### Need to Check Which Supabase I'm Connected To?

Add this to your App.tsx temporarily:

```typescript
import { config, logConfig } from './config/environments';

// In your component:
useEffect(() => {
  logConfig(); // Logs environment config to console
}, []);
```

---

## Advanced: Database Branching

Supabase supports git-like branching (preview feature):

```bash
# Create branch for feature development
supabase branches create my-feature

# Work on feature...

# Merge to main
supabase branches merge my-feature
```

---

## FAQ

**Q: Do I need Docker running all the time?**
A: Only when using local Supabase. You can use `npm run start:dev` to skip Docker and use cloud Supabase.

**Q: Does local Supabase cost money?**
A: No! Completely free. Runs on your machine.

**Q: Can I use both local and cloud at the same time?**
A: Not in the same app instance. But you can run two terminals:
- Terminal 1: `npm run start:local` → connects to local
- Terminal 2: `npm run start:dev` → connects to cloud

**Q: What happens if I run `supabase db reset` on production?**
A: You can't! `supabase db reset` only works on local. Production requires explicit `supabase db push`.

**Q: How do I share my local database with a teammate?**
A: You can't directly. Instead:
1. Create migrations: `supabase migration new`
2. Commit migrations to git
3. Teammate pulls and runs: `supabase db reset`

**Q: Can I import production data to local?**
A: Yes!
```bash
# Dump production data
supabase db dump > dump.sql

# Import to local
psql postgresql://postgres:postgres@localhost:54322/postgres < dump.sql
```

---

## Next Steps

✅ Local Supabase set up
✅ Environment switching configured
✅ Ready to build features!

**Recommended workflow:**
1. Develop locally (`npm run start:local`)
2. Test authentication, onboarding, features
3. When ready, test on cloud dev (`npm run start:dev`)
4. Finally deploy to production (`npm run start:prod`)

**Related Docs:**
- [Supabase Integration Guide](./supabase-integration.md)
- [Testing Strategy](./testing-strategy.md)
- [Deployment Guide](./deployment-guide.md)

---

**Happy coding! 🚀**
