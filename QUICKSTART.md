# Quick Start Guide

Get DollarKing running in 5 minutes!

## Prerequisites Checklist

- [ ] Node.js 18+ installed (`node --version`)
- [ ] npm 9+ installed (`npm --version`)
- [ ] Xcode installed (for iOS)
- [ ] CocoaPods installed (`pod --version`)
- [ ] Android Studio installed (for Android)

## Setup Steps

### 1. Install Dependencies (2 min)

```bash
npm install
```

### 2. Install iOS Dependencies (1 min)

```bash
cd ios && pod install && cd ..
```

### 3. Run the App (2 min)

**iOS (Recommended for first run):**
```bash
npm run ios
```

**Android:**
```bash
npm run android
```

## Troubleshooting

### iOS Build Fails

```bash
# Clean iOS build
cd ios
rm -rf Pods Podfile.lock build
pod install
cd ..
npm run ios
```

### Android Build Fails

```bash
# Clean Android build
cd android
./gradlew clean
cd ..
npm run android
```

### Metro Bundler Issues

```bash
# Reset Metro cache
npm start -- --reset-cache
```

### Node Modules Issues

```bash
# Clean reinstall
rm -rf node_modules package-lock.json
npm install
```

## Next Steps

1. **Read the docs**: Check `docs/` folder for comprehensive guides
2. **Review architecture**: See `docs/architecture.md`
3. **Start coding**: Add your first feature in `src/features/`
4. **Run tests**: `npm test`

## Project Structure Overview

```
src/
├── features/       # Your app features go here
├── shared/         # Reusable components
├── platform/       # iOS/Android abstractions
├── core/           # API, logging, DI, errors
└── App.tsx         # Root component
```

## Common Commands

```bash
# Development
npm start              # Start Metro bundler
npm run ios            # Run on iOS
npm run android        # Run on Android

# Testing
npm test              # Run tests
npm run lint          # Lint code
npm run type-check    # TypeScript check

# Cleaning
npm run clean         # Clean all build artifacts
npm run clean:ios     # Clean iOS only
npm run clean:android # Clean Android only
```

## Ready to Build?

Your app is now ready for development! Start by:

1. Creating your first feature in `src/features/`
2. Adding screens and components
3. Implementing business logic
4. Writing tests

Happy coding! 🚀
