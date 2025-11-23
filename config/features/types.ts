/**
 * Feature flags types and configuration
 *
 * This system enables gradual feature rollout across platforms.
 * Features can be enabled on iOS first, then Android later.
 */

import { Platform } from 'react-native';

export interface PlatformConfig {
  enabled: boolean;
  version?: string;
  rolloutPercentage?: number; // 0-100
}

export interface FeatureConfig {
  name: string;
  description: string;
  enabled: boolean;
  platforms: {
    ios: PlatformConfig;
    android: PlatformConfig;
  };
  dependencies?: string[];
}

export type FeatureMap = Record<string, FeatureConfig>;

export interface FeatureFlagManager {
  isEnabled(featureName: string): boolean;
  getConfig(featureName: string): FeatureConfig | undefined;
  getAllFeatures(): FeatureMap;
}
