/**
 * Core Infrastructure
 *
 * Exports all core services and sets up dependency injection
 */

// API Client
export { apiClient } from './api/client';

// Error Handler
export { errorHandler, ErrorSeverity } from './error/ErrorHandler';
export type { AppError } from './error/ErrorHandler';

// Logger
export { logger, LogLevel } from './logger/Logger';

// DI Container
export { container, ServiceKeys } from './di/Container';

// Supabase
export { supabase, authService } from './supabase';
export type {
  SupabaseClient,
  AuthCredentials,
  AuthResponse,
  Database,
  User,
  Profile,
} from './supabase';

// Setup DI Container
import { container, ServiceKeys } from './di/Container';
import { apiClient } from './api/client';
import { logger } from './logger/Logger';
import { errorHandler } from './error/ErrorHandler';
import { storage } from '@platform';
import { supabase, authService } from './supabase';

// Register core services
container.register(ServiceKeys.API_CLIENT, apiClient);
container.register(ServiceKeys.STORAGE, storage);
container.register(ServiceKeys.LOGGER, logger);
container.register(ServiceKeys.ERROR_HANDLER, errorHandler);
container.register(ServiceKeys.SUPABASE, supabase);
container.register(ServiceKeys.AUTH_SERVICE, authService);
