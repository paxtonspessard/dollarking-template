/**
 * Feature Flags Configuration
 *
 * Define all features here with platform-specific settings.
 * Supports iOS-first rollout strategy.
 */

import { Platform } from 'react-native';
import { FeatureMap, FeatureFlagManager } from './types';

/**
 * Feature flags registry
 *
 * iOS-first strategy:
 * 1. New features start with ios.enabled: true, android.enabled: false
 * 2. After iOS launch + testing, enable android.enabled: true
 * 3. Use rolloutPercentage for gradual Android rollout if needed
 */
export const features: FeatureMap = {
  // Authentication features
  biometricAuth: {
    name: 'biometricAuth',
    description: 'Biometric authentication (Face ID / Touch ID / Fingerprint)',
    enabled: true,
    platforms: {
      ios: { enabled: true, version: '1.0.0' },
      android: { enabled: false, version: '1.0.0' }, // Enable after iOS launch
    },
  },

  socialLogin: {
    name: 'socialLogin',
    description: 'Social login (Apple, Google)',
    enabled: true,
    platforms: {
      ios: { enabled: true, version: '1.0.0' },
      android: { enabled: false, version: '1.0.0' },
    },
    dependencies: ['auth'],
  },

  // User features
  darkMode: {
    name: 'darkMode',
    description: 'Dark mode theme support',
    enabled: true,
    platforms: {
      ios: { enabled: true, version: '1.0.0' },
      android: { enabled: true, version: '1.0.0' }, // Available on both
    },
  },

  pushNotifications: {
    name: 'pushNotifications',
    description: 'Push notifications support',
    enabled: true,
    platforms: {
      ios: { enabled: true, version: '1.0.0' },
      android: { enabled: false, version: '1.0.0' },
    },
  },

  // Beta features (disabled by default)
  aiAssistant: {
    name: 'aiAssistant',
    description: 'AI-powered assistant (beta)',
    enabled: false,
    platforms: {
      ios: { enabled: false, version: '1.1.0' },
      android: { enabled: false, version: '1.1.0' },
    },
  },
};

/**
 * Feature Flag Manager
 */
class FeatureFlags implements FeatureFlagManager {
  private features: FeatureMap;

  constructor(featureMap: FeatureMap) {
    this.features = featureMap;
  }

  /**
   * Check if a feature is enabled for the current platform
   */
  isEnabled(featureName: string): boolean {
    const feature = this.features[featureName];

    if (!feature) {
      console.warn(`[FeatureFlags] Feature '${featureName}' not found`);
      return false;
    }

    // Check if feature is globally enabled
    if (!feature.enabled) {
      return false;
    }

    // Check platform-specific enablement
    const platformConfig = Platform.OS === 'ios' ? feature.platforms.ios : feature.platforms.android;

    if (!platformConfig.enabled) {
      return false;
    }

    // Check rollout percentage (if specified)
    if (platformConfig.rolloutPercentage !== undefined) {
      const random = Math.random() * 100;
      return random <= platformConfig.rolloutPercentage;
    }

    return true;
  }

  /**
   * Get full feature configuration
   */
  getConfig(featureName: string) {
    return this.features[featureName];
  }

  /**
   * Get all features
   */
  getAllFeatures(): FeatureMap {
    return this.features;
  }

  /**
   * Get features enabled for current platform
   */
  getEnabledFeatures(): string[] {
    return Object.keys(this.features).filter(name => this.isEnabled(name));
  }
}

export const featureFlags = new FeatureFlags(features);

/**
 * Helper hook for feature flags (can be used in components)
 */
export const useFeature = (featureName: string): boolean => {
  return featureFlags.isEnabled(featureName);
};
