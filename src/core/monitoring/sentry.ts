/**
 * Sentry Configuration
 *
 * Error tracking and performance monitoring
 */

import { config } from '@config/environments';

// TODO: Install @sentry/react-native
// import * as Sentry from '@sentry/react-native';

/**
 * Initialize Sentry
 */
export const initSentry = () => {
  if (!config.features.crashReporting || !config.thirdParty.sentryDSN) {
    console.log('[Sentry] Crash reporting disabled or DSN not configured');
    return;
  }

  // TODO: Uncomment when @sentry/react-native is installed
  /*
  Sentry.init({
    dsn: config.thirdParty.sentryDSN,
    environment: config.env,
    enabled: config.features.crashReporting,

    // Performance Monitoring
    tracesSampleRate: config.env === 'production' ? 0.2 : 1.0,

    // Session Replay (optional)
    replaysSessionSampleRate: 0.1,
    replaysOnErrorSampleRate: 1.0,

    // Breadcrumbs
    maxBreadcrumbs: 50,

    // Before send hook (filter sensitive data)
    beforeSend(event, hint) {
      // Filter out sensitive information
      if (event.request) {
        delete event.request.cookies;

        // Sanitize headers
        if (event.request.headers) {
          delete event.request.headers.authorization;
          delete event.request.headers.cookie;
        }
      }

      return event;
    },
  });
  */

  console.log('[Sentry] Monitoring initialized (placeholder)');
};

/**
 * Set user context
 */
export const setUser = (userId: string, email?: string) => {
  // TODO: Uncomment when @sentry/react-native is installed
  /*
  Sentry.setUser({
    id: userId,
    email,
  });
  */
  console.log('[Sentry] User context set (placeholder):', { userId, email });
};

/**
 * Clear user context
 */
export const clearUser = () => {
  // TODO: Uncomment when @sentry/react-native is installed
  // Sentry.setUser(null);
  console.log('[Sentry] User context cleared (placeholder)');
};

/**
 * Capture custom event
 */
export const captureEvent = (message: string, level: 'info' | 'warning' | 'error' = 'info') => {
  // TODO: Uncomment when @sentry/react-native is installed
  /*
  Sentry.captureMessage(message, level);
  */
  console.log(`[Sentry] Event captured (placeholder): [${level}] ${message}`);
};

/**
 * Add breadcrumb
 */
export const addBreadcrumb = (category: string, message: string, data?: any) => {
  // TODO: Uncomment when @sentry/react-native is installed
  /*
  Sentry.addBreadcrumb({
    category,
    message,
    data,
    level: 'info',
  });
  */
  console.log('[Sentry] Breadcrumb added (placeholder):', { category, message, data });
};
