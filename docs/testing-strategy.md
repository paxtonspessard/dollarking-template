# Testing Strategy

## Overview

This document outlines the comprehensive testing strategy for our React Native mobile application. We follow a testing pyramid approach with emphasis on platform-specific testing for our iOS-first launch strategy.

---

## Table of Contents

1. [Testing Philosophy](#testing-philosophy)
2. [Testing Pyramid](#testing-pyramid)
3. [Unit Testing](#unit-testing)
4. [Integration Testing](#integration-testing)
5. [E2E Testing](#e2e-testing)
6. [Platform-Specific Testing](#platform-specific-testing)
7. [Performance Testing](#performance-testing)
8. [Accessibility Testing](#accessibility-testing)
9. [Visual Regression Testing](#visual-regression-testing)
10. [Testing Tools](#testing-tools)
11. [CI/CD Integration](#cicd-integration)
12. [Test Coverage](#test-coverage)
13. [Best Practices](#best-practices)

---

## Testing Philosophy

### Core Principles

**1. Test Behavior, Not Implementation**
- Focus on what the code does, not how it does it
- Tests should survive refactoring
- Test from user's perspective

**2. Fast Feedback Loop**
- Unit tests run in milliseconds
- Integration tests run in seconds
- E2E tests run in minutes

**3. Confidence Over Coverage**
- 100% coverage doesn't guarantee quality
- Focus on critical paths and edge cases
- Prioritize tests that catch real bugs

**4. Platform Awareness**
- Shared code tests run once
- Platform-specific code tested separately
- iOS tests run before Android during iOS-first launch

---

## Testing Pyramid

### Layer Distribution

```
        /\
       /  \      E2E Tests (10%)
      /    \     - Critical user journeys
     /------\    - Platform-specific flows
    /        \
   /  Integ   \  Integration Tests (20%)
  /   Tests    \ - Feature flows
 /--------------\- API integration
/                \
/   Unit Tests    \ Unit Tests (70%)
/                  \- Business logic
/____________________\- Utils, hooks, components
```

### Test Distribution

| Test Type | Percentage | Speed | Confidence | Cost |
|-----------|-----------|-------|------------|------|
| Unit | 70% | Fast (ms) | Medium | Low |
| Integration | 20% | Medium (s) | High | Medium |
| E2E | 10% | Slow (min) | Highest | High |

---

## Unit Testing

### What to Test

**Business Logic**:
- Utility functions
- Data transformations
- Validation logic
- Calculations

**React Hooks**:
- Custom hooks
- State updates
- Side effects
- Edge cases

**Components**:
- Rendering logic
- User interactions
- Props handling
- Conditional rendering

**State Management**:
- Reducers
- Selectors
- Actions
- Middleware

### Setup

```typescript
// __tests__/setup/jest.setup.ts
import '@testing-library/jest-native/extend-expect';
import 'react-native-gesture-handler/jestSetup';

// Mock react-native modules
jest.mock('react-native/Libraries/Animated/NativeAnimatedHelper');
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

// Mock navigation
jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({
    navigate: jest.fn(),
    goBack: jest.fn(),
  }),
  useRoute: () => ({
    params: {},
  }),
}));

// Suppress specific warnings
const originalWarn = console.warn;
console.warn = (message) => {
  if (message.includes('Animated')) return;
  originalWarn(message);
};
```

### Component Testing

```typescript
// __tests__/unit/components/Button.test.tsx
import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { Button } from '@shared/components/Button';

describe('Button Component', () => {
  it('renders correctly with title', () => {
    const { getByText } = render(<Button title="Click Me" onPress={jest.fn()} />);
    expect(getByText('Click Me')).toBeTruthy();
  });

  it('calls onPress when pressed', () => {
    const onPress = jest.fn();
    const { getByText } = render(<Button title="Click Me" onPress={onPress} />);

    fireEvent.press(getByText('Click Me'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('is disabled when loading', () => {
    const onPress = jest.fn();
    const { getByText } = render(
      <Button title="Click Me" onPress={onPress} loading />
    );

    fireEvent.press(getByText('Click Me'));
    expect(onPress).not.toHaveBeenCalled();
  });

  it('shows loading indicator when loading', () => {
    const { getByTestId } = render(
      <Button title="Click Me" onPress={jest.fn()} loading />
    );
    expect(getByTestId('loading-indicator')).toBeTruthy();
  });
});
```

### Hook Testing

```typescript
// __tests__/unit/hooks/useAuth.test.ts
import { renderHook, act } from '@testing-library/react-hooks';
import { useAuth } from '@features/auth/hooks/useAuth';
import { authService } from '@features/auth/services/authService';

jest.mock('@features/auth/services/authService');

describe('useAuth Hook', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns initial state', () => {
    const { result } = renderHook(() => useAuth());

    expect(result.current.user).toBeNull();
    expect(result.current.isAuthenticated).toBe(false);
    expect(result.current.isLoading).toBe(false);
  });

  it('logs in user successfully', async () => {
    const mockUser = { id: '1', email: 'test@test.com', name: 'Test' };
    (authService.login as jest.Mock).mockResolvedValue({
      user: mockUser,
      accessToken: 'token',
    });

    const { result, waitForNextUpdate } = renderHook(() => useAuth());

    act(() => {
      result.current.login('test@test.com', 'password');
    });

    await waitForNextUpdate();

    expect(result.current.user).toEqual(mockUser);
    expect(result.current.isAuthenticated).toBe(true);
    expect(result.current.isLoading).toBe(false);
  });

  it('handles login error', async () => {
    const error = new Error('Invalid credentials');
    (authService.login as jest.Mock).mockRejectedValue(error);

    const { result, waitForNextUpdate } = renderHook(() => useAuth());

    act(() => {
      result.current.login('test@test.com', 'wrong');
    });

    await waitForNextUpdate();

    expect(result.current.user).toBeNull();
    expect(result.current.error).toEqual(error);
    expect(result.current.isLoading).toBe(false);
  });
});
```

### Utility Testing

```typescript
// __tests__/unit/utils/validation.test.ts
import { validateEmail, validatePassword } from '@shared/utils/validation';

describe('Validation Utils', () => {
  describe('validateEmail', () => {
    it('validates correct email addresses', () => {
      expect(validateEmail('test@example.com')).toBe(true);
      expect(validateEmail('user.name@example.co.uk')).toBe(true);
    });

    it('rejects invalid email addresses', () => {
      expect(validateEmail('invalid')).toBe(false);
      expect(validateEmail('test@')).toBe(false);
      expect(validateEmail('@example.com')).toBe(false);
      expect(validateEmail('')).toBe(false);
    });
  });

  describe('validatePassword', () => {
    it('validates strong passwords', () => {
      expect(validatePassword('StrongP@ssw0rd')).toBe(true);
      expect(validatePassword('C0mpl3x!Pass')).toBe(true);
    });

    it('rejects weak passwords', () => {
      expect(validatePassword('weak')).toBe(false);
      expect(validatePassword('12345678')).toBe(false);
      expect(validatePassword('NoNumbers!')).toBe(false);
    });
  });
});
```

### Redux Testing

```typescript
// __tests__/unit/store/authSlice.test.ts
import authReducer, { login, logout } from '@features/auth/store/authSlice';

describe('Auth Slice', () => {
  const initialState = {
    user: null,
    isAuthenticated: false,
    isLoading: false,
    error: null,
  };

  it('returns initial state', () => {
    expect(authReducer(undefined, { type: 'unknown' })).toEqual(initialState);
  });

  it('handles login.pending', () => {
    const state = authReducer(initialState, login.pending);
    expect(state.isLoading).toBe(true);
    expect(state.error).toBeNull();
  });

  it('handles login.fulfilled', () => {
    const user = { id: '1', email: 'test@test.com', name: 'Test' };
    const state = authReducer(
      initialState,
      login.fulfilled({ user, accessToken: 'token' }, '', {} as any)
    );

    expect(state.user).toEqual(user);
    expect(state.isAuthenticated).toBe(true);
    expect(state.isLoading).toBe(false);
  });

  it('handles login.rejected', () => {
    const error = { message: 'Login failed' };
    const state = authReducer(
      initialState,
      login.rejected(error, '', {} as any)
    );

    expect(state.error).toEqual(error);
    expect(state.isLoading).toBe(false);
  });

  it('handles logout', () => {
    const authenticatedState = {
      user: { id: '1', email: 'test@test.com', name: 'Test' },
      isAuthenticated: true,
      isLoading: false,
      error: null,
    };

    const state = authReducer(authenticatedState, logout());
    expect(state).toEqual(initialState);
  });
});
```

---

## Integration Testing

### What to Test

**Feature Flows**:
- Complete user journeys
- Multi-step processes
- Feature interactions

**API Integration**:
- Service layer calls
- Request/response handling
- Error scenarios

**Navigation**:
- Screen transitions
- Deep linking
- Navigation state

### Feature Flow Testing

```typescript
// __tests__/integration/features/auth.test.ts
import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { NavigationContainer } from '@react-navigation/native';
import { AuthNavigator } from '@navigation/AuthNavigator';
import { authService } from '@features/auth/services/authService';

jest.mock('@features/auth/services/authService');

describe('Authentication Flow', () => {
  it('completes login flow successfully', async () => {
    const mockUser = { id: '1', email: 'test@test.com', name: 'Test' };
    (authService.login as jest.Mock).mockResolvedValue({
      user: mockUser,
      accessToken: 'token',
    });

    const { getByPlaceholderText, getByText, findByText } = render(
      <NavigationContainer>
        <AuthNavigator />
      </NavigationContainer>
    );

    // Fill in login form
    fireEvent.changeText(
      getByPlaceholderText('Email'),
      'test@test.com'
    );
    fireEvent.changeText(
      getByPlaceholderText('Password'),
      'password123'
    );

    // Submit form
    fireEvent.press(getByText('Login'));

    // Wait for success
    await waitFor(() => {
      expect(authService.login).toHaveBeenCalledWith({
        email: 'test@test.com',
        password: 'password123',
      });
    });

    // Verify navigation to home
    expect(await findByText('Home Screen')).toBeTruthy();
  });

  it('shows error message on login failure', async () => {
    (authService.login as jest.Mock).mockRejectedValue({
      message: 'Invalid credentials',
    });

    const { getByPlaceholderText, getByText, findByText } = render(
      <NavigationContainer>
        <AuthNavigator />
      </NavigationContainer>
    );

    // Fill in login form
    fireEvent.changeText(
      getByPlaceholderText('Email'),
      'test@test.com'
    );
    fireEvent.changeText(
      getByPlaceholderText('Password'),
      'wrong'
    );

    // Submit form
    fireEvent.press(getByText('Login'));

    // Wait for error message
    expect(await findByText('Invalid credentials')).toBeTruthy();
  });

  it('navigates to signup from login screen', async () => {
    const { getByText, findByText } = render(
      <NavigationContainer>
        <AuthNavigator />
      </NavigationContainer>
    );

    fireEvent.press(getByText('Sign Up'));

    expect(await findByText('Create Account')).toBeTruthy();
  });
});
```

### API Integration Testing

```typescript
// __tests__/integration/services/authService.test.ts
import { authService } from '@features/auth/services/authService';
import { apiClient } from '@shared/services/api/client';
import MockAdapter from 'axios-mock-adapter';

describe('Auth Service Integration', () => {
  let mock: MockAdapter;

  beforeEach(() => {
    mock = new MockAdapter(apiClient);
  });

  afterEach(() => {
    mock.restore();
  });

  it('logs in user and stores tokens', async () => {
    const credentials = { email: 'test@test.com', password: 'password' };
    const response = {
      user: { id: '1', email: 'test@test.com', name: 'Test' },
      accessToken: 'access_token',
      refreshToken: 'refresh_token',
    };

    mock.onPost('/auth/login').reply(200, response);

    const result = await authService.login(credentials);

    expect(result).toEqual(response);
    // Verify tokens are stored
    const storedToken = await SecureStorage.get('auth_token');
    expect(storedToken).toBe('access_token');
  });

  it('refreshes token on 401 error', async () => {
    // First request fails with 401
    mock
      .onGet('/protected')
      .replyOnce(401)
      .onPost('/auth/refresh')
      .reply(200, {
        accessToken: 'new_token',
        refreshToken: 'new_refresh',
      })
      .onGet('/protected')
      .reply(200, { data: 'success' });

    // Set initial refresh token
    await SecureStorage.set('refresh_token', 'old_refresh');

    const result = await apiClient.get('/protected');

    expect(result.data).toEqual({ data: 'success' });
    // Verify new token is stored
    const newToken = await SecureStorage.get('auth_token');
    expect(newToken).toBe('new_token');
  });
});
```

---

## E2E Testing

### Setup (Detox)

```javascript
// .detoxrc.js
module.exports = {
  testRunner: {
    args: {
      $0: 'jest',
      config: 'e2e/jest.config.js',
    },
    jest: {
      setupTimeout: 120000,
    },
  },
  apps: {
    'ios.debug': {
      type: 'ios.app',
      binaryPath: 'ios/build/Build/Products/Debug-iphonesimulator/MyApp.app',
      build: 'xcodebuild -workspace ios/MyApp.xcworkspace -scheme MyApp -configuration Debug -sdk iphonesimulator -derivedDataPath ios/build',
    },
    'ios.release': {
      type: 'ios.app',
      binaryPath: 'ios/build/Build/Products/Release-iphonesimulator/MyApp.app',
      build: 'xcodebuild -workspace ios/MyApp.xcworkspace -scheme MyApp -configuration Release -sdk iphonesimulator -derivedDataPath ios/build',
    },
    'android.debug': {
      type: 'android.apk',
      binaryPath: 'android/app/build/outputs/apk/debug/app-debug.apk',
      build: 'cd android && ./gradlew assembleDebug assembleAndroidTest -DtestBuildType=debug',
    },
    'android.release': {
      type: 'android.apk',
      binaryPath: 'android/app/build/outputs/apk/release/app-release.apk',
      build: 'cd android && ./gradlew assembleRelease assembleAndroidTest -DtestBuildType=release',
    },
  },
  devices: {
    simulator: {
      type: 'ios.simulator',
      device: {
        type: 'iPhone 15',
      },
    },
    emulator: {
      type: 'android.emulator',
      device: {
        avdName: 'Pixel_6_API_31',
      },
    },
  },
  configurations: {
    'ios.sim.debug': {
      device: 'simulator',
      app: 'ios.debug',
    },
    'ios.sim.release': {
      device: 'simulator',
      app: 'ios.release',
    },
    'android.emu.debug': {
      device: 'emulator',
      app: 'android.debug',
    },
    'android.emu.release': {
      device: 'emulator',
      app: 'android.release',
    },
  },
};
```

### E2E Test Examples

```typescript
// __tests__/e2e/ios/auth.e2e.ts
import { device, element, by, expect } from 'detox';

describe('Authentication Flow (iOS)', () => {
  beforeAll(async () => {
    await device.launchApp();
  });

  beforeEach(async () => {
    await device.reloadReactNative();
  });

  it('should display login screen on launch', async () => {
    await expect(element(by.id('login-screen'))).toBeVisible();
    await expect(element(by.text('Welcome Back'))).toBeVisible();
  });

  it('should login successfully with valid credentials', async () => {
    await element(by.id('email-input')).typeText('test@example.com');
    await element(by.id('password-input')).typeText('password123');
    await element(by.id('login-button')).tap();

    await waitFor(element(by.id('home-screen')))
      .toBeVisible()
      .withTimeout(5000);
  });

  it('should show error with invalid credentials', async () => {
    await element(by.id('email-input')).typeText('wrong@example.com');
    await element(by.id('password-input')).typeText('wrong');
    await element(by.id('login-button')).tap();

    await expect(element(by.text('Invalid credentials'))).toBeVisible();
  });

  it('should navigate to signup screen', async () => {
    await element(by.id('signup-link')).tap();
    await expect(element(by.id('signup-screen'))).toBeVisible();
  });

  it('should complete signup flow', async () => {
    await element(by.id('signup-link')).tap();

    await element(by.id('name-input')).typeText('Test User');
    await element(by.id('email-input')).typeText('newuser@example.com');
    await element(by.id('password-input')).typeText('password123');
    await element(by.id('confirm-password-input')).typeText('password123');
    await element(by.id('signup-button')).tap();

    await waitFor(element(by.id('home-screen')))
      .toBeVisible()
      .withTimeout(5000);
  });
});
```

### Critical User Journeys

```typescript
// __tests__/e2e/ios/critical-journeys.e2e.ts
describe('Critical User Journeys (iOS)', () => {
  it('should complete onboarding flow', async () => {
    // Launch app fresh
    await device.launchApp({ newInstance: true });

    // Onboarding screen 1
    await expect(element(by.id('onboarding-1'))).toBeVisible();
    await element(by.id('next-button')).tap();

    // Onboarding screen 2
    await expect(element(by.id('onboarding-2'))).toBeVisible();
    await element(by.id('next-button')).tap();

    // Onboarding screen 3
    await expect(element(by.id('onboarding-3'))).toBeVisible();
    await element(by.id('get-started-button')).tap();

    // Should reach login
    await expect(element(by.id('login-screen'))).toBeVisible();
  });

  it('should handle complete user session', async () => {
    // Login
    await element(by.id('email-input')).typeText('test@example.com');
    await element(by.id('password-input')).typeText('password123');
    await element(by.id('login-button')).tap();

    // Navigate to profile
    await waitFor(element(by.id('home-screen'))).toBeVisible();
    await element(by.id('profile-tab')).tap();

    // Update profile
    await element(by.id('edit-profile-button')).tap();
    await element(by.id('name-input')).clearText();
    await element(by.id('name-input')).typeText('Updated Name');
    await element(by.id('save-button')).tap();

    // Verify update
    await expect(element(by.text('Updated Name'))).toBeVisible();

    // Logout
    await element(by.id('settings-tab')).tap();
    await element(by.id('logout-button')).tap();
    await element(by.text('Confirm')).tap();

    // Should return to login
    await expect(element(by.id('login-screen'))).toBeVisible();
  });
});
```

---

## Platform-Specific Testing

### iOS-Specific Tests

```typescript
// __tests__/e2e/ios/ios-specific.e2e.ts
describe('iOS-Specific Features', () => {
  it('should use Face ID for biometric auth', async () => {
    await device.launchApp();
    await device.setBiometricEnrollment(true);

    await element(by.id('use-biometric-button')).tap();

    if (device.getPlatform() === 'ios') {
      await device.matchFace();
    }

    await waitFor(element(by.id('home-screen')))
      .toBeVisible()
      .withTimeout(5000);
  });

  it('should handle 3D Touch/Haptic feedback', async () => {
    // iOS-specific test
    await element(by.id('button-with-haptic')).longPress(1000);
    // Verify haptic feedback occurred (via analytics or UI response)
  });

  it('should support iOS-specific gestures', async () => {
    // Swipe back gesture
    await element(by.id('detail-screen')).swipe('right', 'fast', 0.8);
    await expect(element(by.id('list-screen'))).toBeVisible();
  });
});
```

### Android-Specific Tests

```typescript
// __tests__/e2e/android/android-specific.e2e.ts
describe('Android-Specific Features', () => {
  it('should use fingerprint for biometric auth', async () => {
    await device.launchApp();
    await device.setBiometricEnrollment(true);

    await element(by.id('use-biometric-button')).tap();

    if (device.getPlatform() === 'android') {
      await device.matchFinger();
    }

    await waitFor(element(by.id('home-screen')))
      .toBeVisible()
      .withTimeout(5000);
  });

  it('should handle Android back button', async () => {
    await element(by.id('detail-screen')).tap();
    await device.pressBack();
    await expect(element(by.id('list-screen'))).toBeVisible();
  });

  it('should support Material Design gestures', async () => {
    // FAB interaction
    await element(by.id('fab-button')).tap();
    await expect(element(by.id('action-sheet'))).toBeVisible();
  });
});
```

---

## Performance Testing

### Metrics to Track

```typescript
// __tests__/performance/metrics.test.ts
describe('Performance Metrics', () => {
  it('should launch app within 2 seconds', async () => {
    const start = Date.now();
    await device.launchApp({ newInstance: true });
    await waitFor(element(by.id('main-screen'))).toBeVisible();
    const duration = Date.now() - start;

    expect(duration).toBeLessThan(2000);
  });

  it('should load screen within 1 second', async () => {
    const start = Date.now();
    await element(by.id('profile-tab')).tap();
    await waitFor(element(by.id('profile-screen'))).toBeVisible();
    const duration = Date.now() - start;

    expect(duration).toBeLessThan(1000);
  });

  it('should handle list scrolling smoothly', async () => {
    await element(by.id('list')).scroll(2000, 'down');
    // Verify no frame drops (requires integration with performance monitoring)
  });
});
```

---

## Accessibility Testing

### A11y Tests

```typescript
// __tests__/a11y/accessibility.test.tsx
import { render } from '@testing-library/react-native';
import { axe, toHaveNoViolations } from 'jest-axe';
import { Button } from '@shared/components/Button';

expect.extend(toHaveNoViolations);

describe('Accessibility', () => {
  it('Button should be accessible', async () => {
    const { container } = render(
      <Button title="Click Me" onPress={jest.fn()} />
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('should have proper accessibility labels', () => {
    const { getByLabelText } = render(
      <Button
        title="Submit"
        onPress={jest.fn()}
        accessibilityLabel="Submit form"
      />
    );
    expect(getByLabelText('Submit form')).toBeTruthy();
  });

  it('should support screen readers', () => {
    const { getByA11yHint } = render(
      <Button
        title="Delete"
        onPress={jest.fn()}
        accessibilityHint="Deletes the selected item"
      />
    );
    expect(getByA11yHint('Deletes the selected item')).toBeTruthy();
  });
});
```

---

## Visual Regression Testing

### Screenshot Testing

```typescript
// __tests__/visual/screenshots.test.tsx
import { render } from '@testing-library/react-native';
import { LoginScreen } from '@features/auth/screens/LoginScreen';

describe('Visual Regression', () => {
  it('LoginScreen should match snapshot', () => {
    const { toJSON } = render(<LoginScreen />);
    expect(toJSON()).toMatchSnapshot();
  });

  it('LoginScreen with error should match snapshot', () => {
    const { toJSON } = render(
      <LoginScreen error="Invalid credentials" />
    );
    expect(toJSON()).toMatchSnapshot();
  });
});
```

---

## Testing Tools

### Tool Stack

```json
{
  "devDependencies": {
    // Unit & Integration Testing
    "@testing-library/react-native": "^12.4.0",
    "@testing-library/jest-native": "^5.4.0",
    "@testing-library/react-hooks": "^8.0.1",
    "jest": "^29.7.0",
    "react-test-renderer": "^18.2.0",

    // E2E Testing
    "detox": "^20.14.0",

    // Mocking
    "axios-mock-adapter": "^1.22.0",
    "@react-native-async-storage/async-storage": "^1.21.0",

    // Code Coverage
    "jest-coverage-badges": "^1.1.2",

    // Performance Testing
    "reassure": "^0.9.0"
  }
}
```

---

## CI/CD Integration

### GitHub Actions Workflow

```yaml
# .github/workflows/test.yml
name: Test Suite

on:
  pull_request:
    branches: [main, develop]
  push:
    branches: [main, develop]

jobs:
  unit-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '20'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Run unit tests
        run: npm run test:unit -- --coverage

      - name: Upload coverage
        uses: codecov/codecov-action@v3
        with:
          files: ./coverage/lcov.info

  integration-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3

      - name: Install dependencies
        run: npm ci

      - name: Run integration tests
        run: npm run test:integration

  ios-e2e:
    runs-on: macos-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3

      - name: Install dependencies
        run: npm ci

      - name: Install CocoaPods
        run: cd ios && pod install

      - name: Build app
        run: npm run build:ios:e2e

      - name: Run E2E tests
        run: npm run test:ios:e2e

  android-e2e:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3

      - name: Set up JDK
        uses: actions/setup-java@v3
        with:
          java-version: '17'
          distribution: 'temurin'

      - name: Install dependencies
        run: npm ci

      - name: Build app
        run: npm run build:android:e2e

      - name: Run E2E tests
        run: npm run test:android:e2e
```

---

## Test Coverage

### Coverage Goals

| Component | Target | Critical |
|-----------|--------|----------|
| Business Logic | >90% | Yes |
| Services | >85% | Yes |
| Components | >80% | Yes |
| Hooks | >85% | Yes |
| Utils | >90% | Yes |
| Overall | >80% | No |

### Coverage Reports

```json
// jest.config.js
module.exports = {
  collectCoverageFrom: [
    'src/**/*.{ts,tsx}',
    '!src/**/*.test.{ts,tsx}',
    '!src/**/*.styles.ts',
    '!src/**/index.ts',
  ],
  coverageThresholds: {
    global: {
      statements: 80,
      branches: 75,
      functions: 80,
      lines: 80,
    },
    './src/shared/utils/': {
      statements: 90,
      branches: 85,
      functions: 90,
      lines: 90,
    },
  },
};
```

---

## Best Practices

### 1. Test Naming Convention

```typescript
// ✅ Good - Descriptive test names
describe('LoginForm', () => {
  describe('when user enters valid credentials', () => {
    it('should enable the submit button', () => {});
    it('should call onSubmit when form is submitted', () => {});
  });

  describe('when user enters invalid credentials', () => {
    it('should display validation errors', () => {});
    it('should keep submit button disabled', () => {});
  });
});

// ❌ Bad - Vague test names
describe('LoginForm', () => {
  it('test 1', () => {});
  it('test 2', () => {});
});
```

### 2. Arrange-Act-Assert Pattern

```typescript
it('should update user profile', async () => {
  // Arrange
  const user = { id: '1', name: 'Old Name' };
  const updatedData = { name: 'New Name' };

  // Act
  const result = await profileService.updateProfile(user.id, updatedData);

  // Assert
  expect(result.name).toBe('New Name');
});
```

### 3. Test Isolation

```typescript
// ✅ Good - Each test is independent
describe('Counter', () => {
  let counter;

  beforeEach(() => {
    counter = new Counter();
  });

  it('should start at 0', () => {
    expect(counter.value).toBe(0);
  });

  it('should increment', () => {
    counter.increment();
    expect(counter.value).toBe(1);
  });
});

// ❌ Bad - Tests depend on each other
describe('Counter', () => {
  const counter = new Counter();

  it('should start at 0', () => {
    expect(counter.value).toBe(0);
  });

  it('should increment', () => {
    counter.increment(); // Depends on previous test
    expect(counter.value).toBe(1);
  });
});
```

### 4. Mock External Dependencies

```typescript
// ✅ Good - Mock API calls
jest.mock('@shared/services/api/client');

it('should fetch user data', async () => {
  (apiClient.get as jest.Mock).mockResolvedValue({
    data: { id: '1', name: 'Test' },
  });

  const user = await userService.getUser('1');
  expect(user.name).toBe('Test');
});

// ❌ Bad - Real API calls in tests
it('should fetch user data', async () => {
  const user = await userService.getUser('1'); // Makes real API call
  expect(user).toBeDefined();
});
```

### 5. Test Edge Cases

```typescript
describe('divide', () => {
  it('should divide positive numbers', () => {
    expect(divide(10, 2)).toBe(5);
  });

  it('should divide negative numbers', () => {
    expect(divide(-10, 2)).toBe(-5);
  });

  it('should handle division by zero', () => {
    expect(() => divide(10, 0)).toThrow('Division by zero');
  });

  it('should handle floating point precision', () => {
    expect(divide(1, 3)).toBeCloseTo(0.333, 2);
  });
});
```

---

**Last Updated**: 2025-11-22
**Version**: 1.0.0
**Maintained By**: QA & Engineering Teams
