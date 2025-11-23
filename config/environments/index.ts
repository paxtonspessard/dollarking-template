/**
 * Environment Configuration
 *
 * Centralizes all environment-specific configuration.
 * Supports .env files via react-native-config
 */

// TODO: Install react-native-config
// import Config from 'react-native-config';

/**
 * Environment types
 */
export enum Environment {
  DEVELOPMENT = 'development',
  STAGING = 'staging',
  PRODUCTION = 'production',
}

/**
 * App Configuration
 */
interface AppConfig {
  env: Environment;
  api: {
    url: string;
    timeout: number;
  };
  features: {
    analytics: boolean;
    crashReporting: boolean;
    pushNotifications: boolean;
  };
  thirdParty: {
    sentryDSN: string;
    analyticsKey: string;
  };
  platform: {
    iosAppId: string;
    androidAppId: string;
  };
  debug: {
    enabled: boolean;
    logLevel: 'debug' | 'info' | 'warn' | 'error';
  };
}

/**
 * Get current environment
 */
const getCurrentEnvironment = (): Environment => {
  // TODO: Use react-native-config
  // const env = Config.ENV;

  if (__DEV__) {
    return Environment.DEVELOPMENT;
  }

  return Environment.PRODUCTION;
};

/**
 * App Configuration Instance
 */
export const config: AppConfig = {
  env: getCurrentEnvironment(),

  api: {
    // TODO: Replace with Config values
    url: __DEV__ ? 'http://localhost:3000' : 'https://api.dollarking.com',
    timeout: 30000,
  },

  features: {
    analytics: !__DEV__,
    crashReporting: !__DEV__,
    pushNotifications: !__DEV__,
  },

  thirdParty: {
    sentryDSN: '', // TODO: Add from .env
    analyticsKey: '', // TODO: Add from .env
  },

  platform: {
    iosAppId: __DEV__ ? 'com.dollarking.app.dev' : 'com.dollarking.app',
    androidAppId: __DEV__ ? 'com.dollarking.app.dev' : 'com.dollarking.app',
  },

  debug: {
    enabled: __DEV__,
    logLevel: __DEV__ ? 'debug' : 'error',
  },
};

/**
 * Helper to check environment
 */
export const isDevelopment = () => config.env === Environment.DEVELOPMENT;
export const isStaging = () => config.env === Environment.STAGING;
export const isProduction = () => config.env === Environment.PRODUCTION;
