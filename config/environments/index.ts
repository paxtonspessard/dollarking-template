/**
 * Environment Configuration
 *
 * Centralizes all environment-specific configuration.
 * Supports multiple environments: local, development, staging, production
 */

/**
 * Environment types
 */
export enum Environment {
  LOCAL = 'local',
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
  supabase: {
    url: string;
    anonKey: string;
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
 * Get environment variable with fallback
 */
const getEnvVar = (key: string, fallback: string = ''): string => {
  // Try process.env first (works in Expo)
  if (process.env[key]) {
    return process.env[key] as string;
  }
  return fallback;
};

/**
 * Get current environment from APP_ENV or NODE_ENV
 * APP_ENV takes precedence for Supabase connection
 */
const getCurrentEnvironment = (): Environment => {
  // Check APP_ENV first (for local Supabase), then fall back to NODE_ENV
  const appEnv = getEnvVar('APP_ENV', '').toLowerCase();
  const nodeEnv = getEnvVar('NODE_ENV', 'development').toLowerCase();

  const env = appEnv || nodeEnv;

  switch (env) {
    case 'local':
      return Environment.LOCAL;
    case 'development':
      return Environment.DEVELOPMENT;
    case 'staging':
      return Environment.STAGING;
    case 'production':
      return Environment.PRODUCTION;
    default:
      return __DEV__ ? Environment.DEVELOPMENT : Environment.PRODUCTION;
  }
};

/**
 * Get configuration based on current environment
 */
const getConfig = (): AppConfig => {
  const env = getCurrentEnvironment();

  // Base configuration that can be overridden by environment variables
  const baseConfig: AppConfig = {
    env,

    api: {
      url: getEnvVar('API_URL', __DEV__ ? 'http://localhost:3000' : 'https://api.dollarking.com'),
      timeout: parseInt(getEnvVar('API_TIMEOUT', '30000'), 10),
    },

    supabase: {
      url: getEnvVar(
        'SUPABASE_URL',
        env === Environment.LOCAL
          ? 'http://localhost:54321'
          : 'https://bkajdoymbfafuahqcwpv.supabase.co'
      ),
      anonKey: getEnvVar(
        'SUPABASE_ANON_KEY',
        env === Environment.LOCAL
          ? 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0'
          : 'sb_publishable_vK2usRQhCA8q2NiF_KjRgA_00HoUNK2'
      ),
    },

    features: {
      analytics: getEnvVar('ENABLE_ANALYTICS', 'false') === 'true',
      crashReporting: getEnvVar('ENABLE_CRASH_REPORTING', 'false') === 'true',
      pushNotifications: getEnvVar('ENABLE_PUSH_NOTIFICATIONS', 'false') === 'true',
    },

    thirdParty: {
      sentryDSN: getEnvVar('SENTRY_DSN', ''),
      analyticsKey: getEnvVar('ANALYTICS_KEY', ''),
    },

    platform: {
      iosAppId: getEnvVar(
        'IOS_APP_ID',
        env === Environment.LOCAL
          ? 'com.dollarking.app.local'
          : env === Environment.DEVELOPMENT
          ? 'com.dollarking.app.dev'
          : 'com.dollarking.app'
      ),
      androidAppId: getEnvVar(
        'ANDROID_APP_ID',
        env === Environment.LOCAL
          ? 'com.dollarking.app.local'
          : env === Environment.DEVELOPMENT
          ? 'com.dollarking.app.dev'
          : 'com.dollarking.app'
      ),
    },

    debug: {
      enabled: getEnvVar('DEBUG_MODE', __DEV__ ? 'true' : 'false') === 'true',
      logLevel: (getEnvVar('LOG_LEVEL', __DEV__ ? 'debug' : 'warn') as 'debug' | 'info' | 'warn' | 'error'),
    },
  };

  return baseConfig;
};

/**
 * App Configuration Instance
 */
export const config: AppConfig = getConfig();

/**
 * Helper to check environment
 */
export const isLocal = () => config.env === Environment.LOCAL;
export const isDevelopment = () => config.env === Environment.DEVELOPMENT;
export const isStaging = () => config.env === Environment.STAGING;
export const isProduction = () => config.env === Environment.PRODUCTION;

/**
 * Log current configuration (useful for debugging)
 */
export const logConfig = () => {
  console.log('=== Environment Configuration ===');
  console.log('Environment:', config.env);
  console.log('API URL:', config.api.url);
  console.log('Supabase URL:', config.supabase.url);
  console.log('Supabase Key:', config.supabase.anonKey.substring(0, 20) + '...');
  console.log('Debug Mode:', config.debug.enabled);
  console.log('Log Level:', config.debug.logLevel);
  console.log('================================');
};
