/**
 * Auth Feature Configuration
 */

export const authFeatureConfig = {
  name: 'auth',
  version: '1.0.0',
  enabled: true,
  platforms: {
    ios: {
      enabled: true,
      version: '1.0.0',
    },
    android: {
      enabled: false, // Enable after iOS launch
      version: '1.0.0',
    },
  },
  dependencies: ['storage', 'analytics'],
  permissions: {
    ios: [],
    android: [],
  },
};
