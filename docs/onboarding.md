# Developer Onboarding Guide

## Welcome!

Welcome to the team! This guide will help you get up to speed with our React Native mobile application codebase, development practices, and workflows.

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Development Environment Setup](#development-environment-setup)
3. [Codebase Structure](#codebase-structure)
4. [Development Workflow](#development-workflow)
5. [Coding Standards](#coding-standards)
6. [Testing Guidelines](#testing-guidelines)
7. [Common Tasks](#common-tasks)
8. [Troubleshooting](#troubleshooting)
9. [Resources](#resources)
10. [Getting Help](#getting-help)

---

## Project Overview

### What We're Building

**Product**: [Brief description of the app and its purpose]

**Target Audience**: [Primary users and use cases]

**Tech Stack**:
- React Native 0.73+
- TypeScript 5.3+
- Redux Toolkit + React Query (state management)
- React Navigation 6+ (navigation)
- Axios (HTTP client)
- Jest + Detox (testing)
- Firebase (analytics, crash reporting)

### Platform Strategy

We're launching iOS first (2-3 weeks ahead), then Android within 1 month. The codebase is structured to support this phased rollout while maintaining ~85% code sharing between platforms.

### Team Structure

**Product**: [Product manager(s)]
**Engineering**: [Tech lead(s), developers]
**Design**: [Designer(s)]
**QA**: [QA engineer(s)]

### Communication Channels

- **Slack**: [Channel names]
- **Stand-ups**: [Time and frequency]
- **Sprint Planning**: [Time and frequency]
- **Retrospectives**: [Time and frequency]

---

## Development Environment Setup

### Prerequisites

#### Install Required Tools

**1. Node.js & npm**
```bash
# Install Node.js 20+ (using nvm recommended)
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
nvm install 20
nvm use 20

# Verify installation
node --version  # Should be v20.x.x
npm --version   # Should be 10.x.x
```

**2. Git**
```bash
# macOS (using Homebrew)
brew install git

# Configure git
git config --global user.name "Your Name"
git config --global user.email "your.email@company.com"
```

**3. VS Code** (recommended)
- Download from [code.visualstudio.com](https://code.visualstudio.com/)
- Install recommended extensions (see `.vscode/extensions.json`)

#### Platform-Specific Setup

**iOS Development (macOS only)**

```bash
# 1. Install Xcode from App Store (15+)

# 2. Install Xcode Command Line Tools
xcode-select --install

# 3. Install CocoaPods
sudo gem install cocoapods

# 4. Install iOS Simulator (if not included with Xcode)
# Xcode > Preferences > Components > iOS Simulators
```

**Android Development**

```bash
# 1. Install Android Studio
# Download from https://developer.android.com/studio

# 2. Install Android SDK (via Android Studio)
# - Android SDK Platform 34
# - Android SDK Build-Tools 34.0.0
# - Android Emulator

# 3. Set environment variables
# Add to ~/.zshrc or ~/.bashrc:
export ANDROID_HOME=$HOME/Library/Android/sdk
export PATH=$PATH:$ANDROID_HOME/emulator
export PATH=$PATH:$ANDROID_HOME/platform-tools

# 4. Create Android Emulator (AVD)
# Android Studio > AVD Manager > Create Virtual Device
# Recommended: Pixel 6, API 31
```

### Project Setup

#### 1. Clone Repository

```bash
# Clone the repo
git clone https://github.com/company/myapp.git
cd myapp

# Create your branch
git checkout -b feature/your-name-setup
```

#### 2. Install Dependencies

```bash
# Install npm packages
npm install

# Install iOS dependencies (macOS only)
cd ios
pod install
cd ..
```

#### 3. Configure Environment

```bash
# Copy environment template
cp .env.example .env

# Update environment variables with development values
# Ask team lead for API keys and credentials
```

#### 4. Verify Setup

```bash
# Run tests
npm test

# Start Metro bundler
npm start

# In separate terminals:

# Run iOS (macOS only)
npm run ios

# Run Android
npm run android
```

### VS Code Setup

#### Install Recommended Extensions

The project includes a `.vscode/extensions.json` file. VS Code will prompt you to install recommended extensions:

- **ESLint**: Linting
- **Prettier**: Code formatting
- **TypeScript**: Type checking
- **React Native Tools**: Debugging
- **Jest**: Test runner
- **GitLens**: Git visualization

#### Configure Settings

The project includes `.vscode/settings.json` with team settings:
- Format on save enabled
- ESLint auto-fix on save
- TypeScript strict mode
- Recommended file associations

---

## Codebase Structure

### High-Level Overview

```
myapp/
├── src/                    # Application source code
│   ├── features/          # Feature modules (feature-first)
│   ├── shared/            # Shared utilities & components
│   ├── platform/          # Platform-specific code
│   ├── navigation/        # App navigation
│   ├── store/             # Global state management
│   └── App.tsx            # Root component
│
├── ios/                   # iOS native code
├── android/               # Android native code
├── __tests__/             # Test files
├── docs/                  # Documentation
└── config/                # Configuration files
```

### Feature-First Organization

Each feature is self-contained:

```
features/auth/
├── components/            # Feature-specific components
├── screens/              # Full screens
├── hooks/                # Custom hooks
├── services/             # Business logic
├── store/                # Feature state
├── types.ts              # TypeScript types
└── index.ts              # Public API
```

**Key Principles**:
- Features are independent and self-contained
- Shared code goes in `src/shared/`
- Platform-specific code goes in `src/platform/`
- Each feature exports a clean public API

### Import Path Aliases

We use TypeScript path aliases for cleaner imports:

```typescript
// ✅ Good - Using aliases
import { Button } from '@shared/components';
import { useAuth } from '@features/auth/hooks';
import { PlatformConfig } from '@platform';

// ❌ Bad - Relative imports
import { Button } from '../../../shared/components';
import { useAuth } from '../../auth/hooks';
```

**Available Aliases**:
- `@/*` → `src/*`
- `@features/*` → `src/features/*`
- `@shared/*` → `src/shared/*`
- `@navigation/*` → `src/navigation/*`
- `@platform/*` → `src/platform/*`
- `@theme/*` → `src/theme/*`

### Key Files to Know

**Configuration**:
- `.env` - Environment variables (gitignored)
- `tsconfig.json` - TypeScript configuration
- `.eslintrc.js` - Linting rules
- `.prettierrc` - Code formatting rules

**Documentation**:
- `docs/architecture.md` - System architecture
- `docs/ios-first-strategy.md` - iOS-first launch strategy
- `docs/api-integration.md` - API integration guide
- `docs/testing-strategy.md` - Testing approach

---

## Development Workflow

### Daily Workflow

```bash
# 1. Start your day - pull latest changes
git checkout develop
git pull origin develop

# 2. Create feature branch
git checkout -b feature/your-feature-name

# 3. Start development server
npm start

# 4. Run app (separate terminal)
npm run ios    # or npm run android

# 5. Make changes, test, commit
git add .
git commit -m "feat: add user profile screen"

# 6. Push and create PR
git push origin feature/your-feature-name
# Create PR on GitHub
```

### Branch Strategy

**Main Branches**:
- `main` - Production code (protected)
- `develop` - Development branch (protected)

**Feature Branches**:
- Format: `feature/description` (e.g., `feature/user-profile`)
- Branch from: `develop`
- Merge to: `develop`

**Hotfix Branches**:
- Format: `hotfix/description` (e.g., `hotfix/login-crash`)
- Branch from: `main`
- Merge to: `main` and `develop`

### Commit Message Format

We follow [Conventional Commits](https://www.conventionalcommits.org/):

```
type(scope): description

[optional body]

[optional footer]
```

**Types**:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Build process or tooling changes

**Examples**:
```bash
feat(auth): add biometric authentication
fix(profile): resolve avatar upload issue
docs(readme): update setup instructions
refactor(api): simplify error handling
test(auth): add login flow tests
```

### Pull Request Process

**1. Create PR**
- Use PR template (auto-filled)
- Write clear description
- Link related issues
- Add screenshots for UI changes

**2. Request Reviews**
- At least 1 approval required
- Tech lead review for architectural changes

**3. Address Feedback**
- Make requested changes
- Re-request review after changes

**4. Merge**
- Squash and merge (preferred)
- Delete branch after merge

### Code Review Guidelines

**As an Author**:
- Keep PRs small and focused (<400 lines)
- Write clear PR description
- Add tests for new code
- Ensure CI passes
- Respond to feedback promptly

**As a Reviewer**:
- Review within 24 hours
- Be constructive and specific
- Approve if no blocking issues
- Use "Request changes" for blocking issues

---

## Coding Standards

### TypeScript

**Use strict types**:
```typescript
// ✅ Good
interface User {
  id: string;
  name: string;
  email: string;
}

function getUser(id: string): Promise<User> {
  return apiClient.get(`/users/${id}`);
}

// ❌ Bad
function getUser(id: any): Promise<any> {
  return apiClient.get(`/users/${id}`);
}
```

**Avoid `any`**:
```typescript
// ✅ Good
interface ApiResponse<T> {
  data: T;
  message: string;
}

// ❌ Bad
function handleResponse(response: any) {
  return response.data;
}
```

### Component Structure

**Functional components with hooks**:
```typescript
// ✅ Good
import React, { useState } from 'react';
import { View, Text } from 'react-native';
import { styles } from './LoginScreen.styles';

interface Props {
  onLogin: (email: string, password: string) => void;
}

export function LoginScreen({ onLogin }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  return (
    <View style={styles.container}>
      <Text>Login</Text>
    </View>
  );
}
```

**Component file structure**:
```
LoginScreen/
├── LoginScreen.tsx         # Component
├── LoginScreen.test.tsx    # Tests
├── LoginScreen.styles.ts   # Styles
└── index.ts                # Exports
```

### Naming Conventions

**Files**:
- Components: `PascalCase.tsx` (e.g., `LoginScreen.tsx`)
- Hooks: `camelCase.ts` (e.g., `useAuth.ts`)
- Utils: `camelCase.ts` (e.g., `validation.ts`)
- Types: `PascalCase.ts` or `types.ts`

**Variables**:
- `camelCase` for variables and functions
- `PascalCase` for components and types
- `UPPER_CASE` for constants

**Components**:
```typescript
// ✅ Good
function UserProfile() {}
const Button = () => {};

// ❌ Bad
function userProfile() {}
const button = () => {};
```

### Styling

**Use StyleSheet.create**:
```typescript
// LoginScreen.styles.ts
import { StyleSheet } from 'react-native';
import { colors, spacing } from '@theme';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: spacing.md,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
  },
});
```

**Use theme values**:
```typescript
// ✅ Good - Use theme
backgroundColor: colors.primary,
padding: spacing.md,

// ❌ Bad - Hard-coded values
backgroundColor: '#007AFF',
padding: 16,
```

### Error Handling

**Always handle errors**:
```typescript
// ✅ Good
async function login(credentials: LoginCredentials) {
  try {
    const response = await authService.login(credentials);
    return response;
  } catch (error) {
    console.error('Login failed:', error);
    throw error;
  }
}

// ❌ Bad
async function login(credentials: LoginCredentials) {
  const response = await authService.login(credentials);
  return response;
}
```

---

## Testing Guidelines

### Writing Tests

**Unit tests for business logic**:
```typescript
// __tests__/unit/utils/validation.test.ts
import { validateEmail } from '@shared/utils/validation';

describe('validateEmail', () => {
  it('should validate correct email', () => {
    expect(validateEmail('test@example.com')).toBe(true);
  });

  it('should reject invalid email', () => {
    expect(validateEmail('invalid')).toBe(false);
  });
});
```

**Component tests**:
```typescript
// __tests__/unit/components/Button.test.tsx
import { render, fireEvent } from '@testing-library/react-native';
import { Button } from '@shared/components/Button';

describe('Button', () => {
  it('calls onPress when pressed', () => {
    const onPress = jest.fn();
    const { getByText } = render(
      <Button title="Click" onPress={onPress} />
    );

    fireEvent.press(getByText('Click'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
```

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm test -- --watch

# Run tests with coverage
npm test -- --coverage

# Run specific test file
npm test -- Button.test.tsx

# Run E2E tests (iOS)
npm run test:ios:e2e

# Run E2E tests (Android)
npm run test:android:e2e
```

---

## Common Tasks

### Adding a New Feature

```bash
# 1. Create feature folder
mkdir -p src/features/my-feature/{components,screens,hooks,services,store}

# 2. Create index.ts
touch src/features/my-feature/index.ts

# 3. Add feature.config.ts
touch src/features/my-feature/feature.config.ts

# 4. Implement feature
# ...

# 5. Add tests
mkdir -p __tests__/unit/features/my-feature

# 6. Update navigation
# Add routes to navigation/types.ts and navigators

# 7. Create PR
```

### Adding a New Component

```bash
# 1. Create component folder
mkdir -p src/shared/components/MyComponent

# 2. Create files
cd src/shared/components/MyComponent
touch MyComponent.tsx
touch MyComponent.test.tsx
touch MyComponent.styles.ts
touch index.ts

# 3. Implement component
# ...

# 4. Export from shared/components/index.ts
```

### Adding a New Screen

```bash
# 1. Create screen in feature
touch src/features/my-feature/screens/MyScreen.tsx

# 2. Add screen to navigation types
# navigation/types.ts

# 3. Add screen to navigator
# navigation/AppNavigator.tsx

# 4. Add tests
touch __tests__/e2e/ios/my-feature.e2e.ts
```

### Debugging

**React Native Debugger**:
```bash
# 1. Install React Native Debugger
brew install --cask react-native-debugger

# 2. Start debugger
open "rndebugger://set-debugger-loc?host=localhost&port=8081"

# 3. In app, shake device/press Cmd+D
# Select "Debug" or "Debug with Chrome"
```

**Flipper** (built-in):
```bash
# Flipper launches automatically with debug builds
# iOS: Cmd+D > "Open Debugger"
# Android: Cmd+M > "Open Debugger"
```

**Console Logs**:
```bash
# View all logs
npm run log

# iOS logs only
npm run log:ios

# Android logs only
npm run log:android
```

---

## Troubleshooting

### Metro Bundler Issues

```bash
# Clear cache and restart
npm start -- --reset-cache

# Or
rm -rf node_modules
npm install
npm start
```

### iOS Build Issues

```bash
# Clean and rebuild
cd ios
rm -rf Pods
pod install
xcodebuild clean
cd ..
npm run ios
```

### Android Build Issues

```bash
# Clean and rebuild
cd android
./gradlew clean
cd ..
npm run android
```

### Type Errors

```bash
# Check TypeScript errors
npx tsc --noEmit

# Generate types
npm run generate-types
```

---

## Resources

### Documentation

- [Architecture](./architecture.md) - System architecture overview
- [iOS-First Strategy](./ios-first-strategy.md) - iOS launch strategy
- [API Integration](./api-integration.md) - API integration guide
- [Testing Strategy](./testing-strategy.md) - Testing approach
- [Deployment Guide](./deployment-guide.md) - Deployment procedures

### External Resources

**React Native**:
- [React Native Docs](https://reactnavigation.org/)
- [React Navigation](https://reactnavigation.org/)
- [React Native Directory](https://reactnative.directory/)

**TypeScript**:
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [React TypeScript Cheatsheet](https://react-typescript-cheatsheet.netlify.app/)

**Testing**:
- [Testing Library](https://testing-library.com/docs/react-native-testing-library/intro/)
- [Jest](https://jestjs.io/docs/getting-started)
- [Detox](https://wix.github.io/Detox/)

**State Management**:
- [Redux Toolkit](https://redux-toolkit.js.org/)
- [React Query](https://tanstack.com/query/latest)

---

## Getting Help

### Where to Ask Questions

1. **Slack**: Post in `#engineering` or `#mobile-dev`
2. **Stand-ups**: Bring up blockers
3. **1-on-1s**: Schedule with team lead
4. **Documentation**: Check docs first

### Code Review Help

- Ask reviewer for clarification
- Request pair programming session
- Check similar PRs for examples

### Debugging Help

- Post error messages in Slack with context
- Share reproducible steps
- Include relevant code snippets

---

## Your First Week

### Day 1: Setup
- [ ] Complete development environment setup
- [ ] Clone repository and run app
- [ ] Meet the team
- [ ] Join Slack channels
- [ ] Review project documentation

### Day 2-3: Exploration
- [ ] Read architecture documentation
- [ ] Explore codebase structure
- [ ] Run tests locally
- [ ] Make a small fix (typo, style update)
- [ ] Create your first PR

### Day 4-5: First Feature
- [ ] Pick a starter task (labeled "good first issue")
- [ ] Implement feature with tests
- [ ] Submit PR for review
- [ ] Address feedback

### Week 2+
- [ ] Take on regular feature work
- [ ] Participate in code reviews
- [ ] Contribute to documentation
- [ ] Share knowledge with team

---

## Tips for Success

**1. Ask Questions**
- No question is too simple
- Ask early to avoid going down wrong path
- Document answers for future reference

**2. Write Tests**
- Write tests as you code
- Aim for >80% coverage
- Test edge cases

**3. Keep PRs Small**
- Easier to review
- Faster to merge
- Reduced merge conflicts

**4. Document Your Work**
- Add comments for complex logic
- Update docs when needed
- Write clear commit messages

**5. Learn from Others**
- Review others' PRs
- Pair program when possible
- Attend team meetings

---

**Welcome to the team! We're excited to have you here. Don't hesitate to reach out if you need help!**

---

**Last Updated**: 2025-11-22
**Version**: 1.0.0
**Maintained By**: Engineering Team
