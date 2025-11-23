/**
 * Global Error Handler
 *
 * Centralized error handling and reporting
 */

import { config } from '@config/environments';

export enum ErrorSeverity {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical',
}

export interface AppError {
  message: string;
  code?: string;
  severity: ErrorSeverity;
  metadata?: Record<string, any>;
  originalError?: Error;
}

class ErrorHandler {
  /**
   * Handle an error
   */
  handle(error: AppError | Error) {
    const appError = this.normalizeError(error);

    // Log to console in development
    if (config.debug.enabled) {
      console.error('[ErrorHandler]', {
        message: appError.message,
        code: appError.code,
        severity: appError.severity,
        metadata: appError.metadata,
      });
    }

    // Report to error tracking service
    if (config.features.crashReporting) {
      this.reportToSentry(appError);
    }

    // Return user-friendly message
    return this.getUserMessage(appError);
  }

  /**
   * Normalize error to AppError format
   */
  private normalizeError(error: AppError | Error): AppError {
    if (this.isAppError(error)) {
      return error;
    }

    return {
      message: error.message || 'An unexpected error occurred',
      severity: ErrorSeverity.MEDIUM,
      originalError: error,
    };
  }

  /**
   * Check if error is AppError
   */
  private isAppError(error: any): error is AppError {
    return 'severity' in error;
  }

  /**
   * Report error to Sentry
   */
  private reportToSentry(error: AppError) {
    // TODO: Implement Sentry reporting
    console.warn('[ErrorHandler] Sentry not yet configured');
  }

  /**
   * Get user-friendly error message
   */
  private getUserMessage(error: AppError): string {
    // Map error codes to user-friendly messages
    const messageMap: Record<string, string> = {
      NETWORK_ERROR: 'Unable to connect. Please check your internet connection.',
      UNAUTHORIZED: 'Your session has expired. Please log in again.',
      FORBIDDEN: 'You do not have permission to perform this action.',
      NOT_FOUND: 'The requested resource was not found.',
      SERVER_ERROR: 'Something went wrong on our end. Please try again later.',
    };

    return error.code && messageMap[error.code]
      ? messageMap[error.code]
      : error.message || 'An unexpected error occurred';
  }

  /**
   * Create a network error
   */
  networkError(originalError?: Error): AppError {
    return {
      message: 'Network request failed',
      code: 'NETWORK_ERROR',
      severity: ErrorSeverity.MEDIUM,
      originalError,
    };
  }

  /**
   * Create an authentication error
   */
  authError(message: string = 'Authentication failed'): AppError {
    return {
      message,
      code: 'UNAUTHORIZED',
      severity: ErrorSeverity.HIGH,
    };
  }

  /**
   * Create a validation error
   */
  validationError(message: string, metadata?: Record<string, any>): AppError {
    return {
      message,
      code: 'VALIDATION_ERROR',
      severity: ErrorSeverity.LOW,
      metadata,
    };
  }
}

export const errorHandler = new ErrorHandler();
