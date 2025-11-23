/**
 * Platform-agnostic haptics interface
 */

export enum HapticFeedbackType {
  LIGHT = 'light',
  MEDIUM = 'medium',
  HEAVY = 'heavy',
  SUCCESS = 'success',
  WARNING = 'warning',
  ERROR = 'error',
  SELECTION = 'selection',
}

export interface IHaptics {
  /**
   * Trigger haptic feedback
   */
  trigger(type: HapticFeedbackType): void;

  /**
   * Check if haptics are supported
   */
  isSupported(): boolean;
}
