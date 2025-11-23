/**
 * Platform-agnostic storage interface
 * Implementations provided per platform (iOS/Android)
 */

export interface IStorage {
  /**
   * Get a value from storage
   */
  get<T = string>(key: string): Promise<T | null>;

  /**
   * Set a value in storage
   */
  set<T = string>(key: string, value: T): Promise<void>;

  /**
   * Remove a value from storage
   */
  remove(key: string): Promise<void>;

  /**
   * Clear all storage
   */
  clear(): Promise<void>;

  /**
   * Get all keys in storage
   */
  getAllKeys(): Promise<string[]>;

  /**
   * Check if a key exists
   */
  has(key: string): Promise<boolean>;
}

export type StorageKey = string;
