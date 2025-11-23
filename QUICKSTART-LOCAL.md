# 🚀 Quick Start: Local Supabase Development

Get up and running with local Supabase in 5 minutes!

## One-Time Setup (5 minutes)

### 1. Install Docker Desktop

Download and install: https://www.docker.com/products/docker-desktop

Verify:
```bash
docker --version
```

### 2. Start Local Supabase

```bash
supabase start
```

⏱️ First run: 2-3 minutes (downloads images)
⏱️ Future runs: ~10 seconds

## Daily Usage (30 seconds)

### Morning: Start Everything

```bash
# Terminal 1: Start Supabase
supabase start

# Terminal 2: Start app in local mode
npm run start:local
```

### Access Local Dashboard

Open: **http://localhost:54323**

View users, tables, run SQL, test APIs.

### Evening: Stop

```bash
supabase stop
```

Data persists! Starts fresh next time.

## Common Commands

```bash
# Start local Supabase
supabase start

# Start app (connects to local Supabase)
npm run start:local

# iPhone with local Supabase
npm run ios:local

# Android with local Supabase
npm run android:local

# View status
supabase status

# Reset database (wipe all data)
supabase db reset

# Stop (keeps data)
supabase stop
```

## Environment Quick Reference

| Command | Connects To |
|---------|------------|
| `npm run start:local` | 🏠 Local Supabase (localhost:54321) |
| `npm run start:dev` | ☁️ Cloud Supabase (dev/staging) |
| `npm run start:prod` | 🚀 Production Supabase (real users!) |

## Test Auth Flows

```bash
# 1. Start everything
supabase start
npm run ios:local

# 2. In app: Sign up with test@example.com

# 3. In Studio (http://localhost:54323):
# → Authentication → Users
# → See test@example.com!
```

## Need Help?

Full guide: `docs/local-supabase-setup.md`

**Common Issues:**
- Docker not running? Launch Docker Desktop
- Port conflict? Run `supabase stop`
- Still connects to production? Use `npm run start:local` (not `npm start`)

---

**Ready!** Run `supabase start && npm run start:local` and start building! 🎉
