# React Native + Expo Mobile App Template

Production-ready template for building iOS/Android/Web apps with React Native, Expo, TypeScript, and Supabase.

## 🚀 Features

### Architecture
- ✅ **Feature-first organization** - Scalable folder structure
- ✅ **Platform abstraction layer** - iOS/Android separation
- ✅ **Feature flags system** - Control features by platform/rollout
- ✅ **Dependency injection** - Clean service management
- ✅ **Path aliases** - Clean imports (@features, @core, etc.)

### Tech Stack
- **Expo SDK 54** - Latest Expo with React Native 0.81
- **TypeScript** - Full type safety
- **Supabase** - Backend (auth, database, storage)
- **State Management** - Redux Toolkit + React Query + Zustand
- **Navigation** - React Navigation v6
- **Testing** - Jest + Testing Library

### Infrastructure
- API client with interceptors
- Error handling & logging
- Monitoring setup (Sentry placeholders)
- Environment configuration
- Platform-specific code organization

## 📱 Quick Start

### 1. Clone and Setup
```bash
# Use this template on GitHub or clone it
git clone https://github.com/your-username/your-repo-name.git
cd your-repo-name

# Install dependencies
npm install
```

### 2. Configure Your App
Update these files with your app details:
- `app.json` - App name, bundle IDs
- `package.json` - Package name, description  
- `.env.example` → `.env.development` - Add your Supabase keys
- `src/App.tsx` - Update welcome message

### 3. Run
```bash
# Start Expo
npx expo start

# Then:
# - Press 'i' for iOS simulator
# - Press 'a' for Android emulator  
# - Press 'w' for web
# - Scan QR code on phone with Expo Go app
```

## 📂 Project Structure

```
├── src/
│   ├── features/          # Feature modules (auth, home, etc.)
│   ├── core/             # Core services (API, DI, logging)
│   ├── platform/         # Platform-specific code (iOS/Android)
│   ├── shared/           # Shared components, hooks, utils
│   ├── navigation/       # Navigation configuration
│   ├── store/           # Redux store
│   └── theme/           # Design tokens, styles
├── config/
│   ├── environments/    # Environment configs
│   └── features/       # Feature flags
├── docs/               # Architecture & development docs
└── .claude/           # Claude Code AI configuration

```

## 🔧 Configuration

### Supabase Setup
1. Create project at [supabase.com](https://supabase.com)
2. Copy project URL and anon key
3. Update `.env.development`:
```env
SUPABASE_URL=your-project-url
SUPABASE_ANON_KEY=your-anon-key
```

### Bundle IDs
Update in `app.json`:
```json
{
  "ios": {
    "bundleIdentifier": "com.yourcompany.yourapp"
  },
  "android": {
    "package": "com.yourcompany.yourapp"
  }
}
```

## 📚 Documentation

Comprehensive docs in `docs/`:
- **architecture.md** - System architecture & patterns  
- **api-integration.md** - API client usage
- **testing-strategy.md** - Testing approach
- **deployment-guide.md** - iOS/Android deployment
- **onboarding.md** - Developer setup

## 🛠️ Available Scripts

```bash
npm start          # Start Expo dev server
npm run ios        # Run on iOS
npm run android    # Run on Android  
npm run web        # Run on web
npm test           # Run tests
npm run lint       # Lint code
npm run type-check # TypeScript check
```

## 🎯 What to Change for Your App

**Required:**
1. App name in `app.json` and `package.json`
2. Bundle IDs in `app.json`
3. Supabase credentials in `.env.development`
4. Welcome screen in `src/App.tsx`

**Optional:**
5. Feature flags in `config/features/`
6. Theme/colors in `src/theme/`
7. Documentation in `docs/`

## 📖 Next Steps

After setup:
1. Design your database schema in Supabase
2. Build your first feature (see `src/features/auth` example)
3. Set up navigation between screens
4. Add your branding/design system

## 🤝 Built With

This template includes patterns and infrastructure from production React Native apps. It's designed to scale from MVP to enterprise.

## 📄 License

MIT - Feel free to use for personal or commercial projects

---

**Happy building!** 🚀
