/**
 * Platform-agnostic analytics interface
 */

export interface AnalyticsEvent {
  name: string;
  properties?: Record<string, any>;
}

export interface IAnalytics {
  /**
   * Track an event
   */
  track(event: AnalyticsEvent): void;

  /**
   * Identify a user
   */
  identify(userId: string, traits?: Record<string, any>): void;

  /**
   * Track a screen view
   */
  screen(screenName: string, properties?: Record<string, any>): void;

  /**
   * Set user properties
   */
  setUserProperties(properties: Record<string, any>): void;

  /**
   * Reset analytics state (on logout)
   */
  reset(): void;
}
