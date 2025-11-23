/**
 * Platform-agnostic permissions interface
 */

export enum PermissionType {
  CAMERA = 'camera',
  PHOTOS = 'photos',
  LOCATION = 'location',
  NOTIFICATIONS = 'notifications',
  MICROPHONE = 'microphone',
  CONTACTS = 'contacts',
}

export enum PermissionStatus {
  GRANTED = 'granted',
  DENIED = 'denied',
  BLOCKED = 'blocked',
  UNDETERMINED = 'undetermined',
}

export interface IPermissions {
  /**
   * Check permission status
   */
  check(permission: PermissionType): Promise<PermissionStatus>;

  /**
   * Request a permission
   */
  request(permission: PermissionType): Promise<PermissionStatus>;

  /**
   * Open app settings (for blocked permissions)
   */
  openSettings(): Promise<void>;
}
