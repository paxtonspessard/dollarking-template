/**
 * Platform-agnostic notifications interface
 */

export interface NotificationPayload {
  title: string;
  body: string;
  data?: Record<string, any>;
  badge?: number;
}

export interface INotifications {
  /**
   * Request notification permissions
   */
  requestPermission(): Promise<boolean>;

  /**
   * Show a local notification
   */
  showLocal(notification: NotificationPayload): Promise<void>;

  /**
   * Cancel a notification
   */
  cancel(id: string): Promise<void>;

  /**
   * Cancel all notifications
   */
  cancelAll(): Promise<void>;

  /**
   * Get notification token for push notifications
   */
  getToken(): Promise<string | null>;
}
