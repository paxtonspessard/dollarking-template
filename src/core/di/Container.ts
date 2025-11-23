/**
 * Dependency Injection Container
 *
 * Simple DI container for managing application dependencies
 */

type Factory<T> = () => T;

class DIContainer {
  private services = new Map<string, any>();
  private factories = new Map<string, Factory<any>>();

  /**
   * Register a service instance
   */
  register<T>(key: string, instance: T): void {
    this.services.set(key, instance);
  }

  /**
   * Register a service factory (lazy instantiation)
   */
  registerFactory<T>(key: string, factory: Factory<T>): void {
    this.factories.set(key, factory);
  }

  /**
   * Resolve a service
   */
  resolve<T>(key: string): T {
    // Check if already instantiated
    if (this.services.has(key)) {
      return this.services.get(key) as T;
    }

    // Check if factory exists
    if (this.factories.has(key)) {
      const factory = this.factories.get(key)!;
      const instance = factory();
      this.services.set(key, instance);
      return instance as T;
    }

    throw new Error(`Service '${key}' not found in DI container`);
  }

  /**
   * Check if service is registered
   */
  has(key: string): boolean {
    return this.services.has(key) || this.factories.has(key);
  }

  /**
   * Clear all services (useful for testing)
   */
  clear(): void {
    this.services.clear();
    this.factories.clear();
  }
}

export const container = new DIContainer();

/**
 * Service keys (type-safe)
 */
export const ServiceKeys = {
  API_CLIENT: 'apiClient',
  STORAGE: 'storage',
  LOGGER: 'logger',
  ERROR_HANDLER: 'errorHandler',
  SUPABASE: 'supabase',
  AUTH_SERVICE: 'authService',
} as const;
