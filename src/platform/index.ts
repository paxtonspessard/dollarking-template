/**
 * Platform Abstraction Layer
 *
 * This module provides platform-specific implementations for iOS and Android
 * while maintaining a consistent interface for the application code.
 *
 * Usage:
 *   import { storage, permissions, notifications } from '@/platform';
 */

import { Platform } from 'react-native';
import { IStorage } from './common/storage/types';

// Storage
import { MMKVStorage as IOSStorage } from './ios/storage/MMKVStorage';
import { MMKVStorage as AndroidStorage } from './android/storage/MMKVStorage';

/**
 * Platform-specific storage instance
 */
export const storage: IStorage = Platform.select({
  ios: new IOSStorage(),
  android: new AndroidStorage(),
  default: new IOSStorage(), // Fallback for web/other platforms
})!;

/**
 * Runtime platform detection utilities
 */
export const platformUtils = {
  isIOS: Platform.OS === 'ios',
  isAndroid: Platform.OS === 'android',
  platformVersion: Platform.Version,

  /**
   * Execute platform-specific code
   */
  select: <T>(specifics: { ios?: T; android?: T; default?: T }): T | undefined => {
    return Platform.select(specifics);
  },
};

/**
 * Platform feature flags
 * Use these to conditionally enable/disable features per platform
 */
export const platformFeatures = {
  // iOS-specific features
  ios: {
    faceID: true,
    appleSignIn: true,
    // Add more iOS-specific features here
  },

  // Android-specific features
  android: {
    biometrics: true,
    googleSignIn: true,
    // Add more Android-specific features here
  },
};

// Export types
export type { IStorage } from './common/storage/types';

// TODO: Add more platform abstractions
// - Permissions
// - Notifications
// - Haptics
// - Analytics
