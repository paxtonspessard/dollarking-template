/**
 * Application Logger
 *
 * Centralized logging with different log levels
 */

import { config } from '@config/environments';

export enum LogLevel {
  DEBUG = 'debug',
  INFO = 'info',
  WARN = 'warn',
  ERROR = 'error',
}

class Logger {
  private minLevel: LogLevel;

  constructor() {
    this.minLevel = this.getMinLogLevel();
  }

  /**
   * Get minimum log level from config
   */
  private getMinLogLevel(): LogLevel {
    const levels: LogLevel[] = [LogLevel.DEBUG, LogLevel.INFO, LogLevel.WARN, LogLevel.ERROR];
    const configLevel = config.debug.logLevel;
    const levelIndex = levels.indexOf(configLevel as LogLevel);
    return levelIndex >= 0 ? levels[levelIndex] : LogLevel.INFO;
  }

  /**
   * Check if level should be logged
   */
  private shouldLog(level: LogLevel): boolean {
    const levels: LogLevel[] = [LogLevel.DEBUG, LogLevel.INFO, LogLevel.WARN, LogLevel.ERROR];
    const minIndex = levels.indexOf(this.minLevel);
    const currentIndex = levels.indexOf(level);
    return currentIndex >= minIndex;
  }

  /**
   * Format log message with timestamp and context
   */
  private format(level: LogLevel, message: string, context?: string): string {
    const timestamp = new Date().toISOString();
    const contextStr = context ? `[${context}]` : '';
    return `[${timestamp}] [${level.toUpperCase()}] ${contextStr} ${message}`;
  }

  /**
   * Debug log
   */
  debug(message: string, context?: string, data?: any) {
    if (!this.shouldLog(LogLevel.DEBUG)) return;

    const formatted = this.format(LogLevel.DEBUG, message, context);
    console.log(formatted, data || '');
  }

  /**
   * Info log
   */
  info(message: string, context?: string, data?: any) {
    if (!this.shouldLog(LogLevel.INFO)) return;

    const formatted = this.format(LogLevel.INFO, message, context);
    console.log(formatted, data || '');
  }

  /**
   * Warning log
   */
  warn(message: string, context?: string, data?: any) {
    if (!this.shouldLog(LogLevel.WARN)) return;

    const formatted = this.format(LogLevel.WARN, message, context);
    console.warn(formatted, data || '');
  }

  /**
   * Error log
   */
  error(message: string, context?: string, error?: Error | any) {
    if (!this.shouldLog(LogLevel.ERROR)) return;

    const formatted = this.format(LogLevel.ERROR, message, context);
    console.error(formatted, error || '');

    // TODO: Send errors to crash reporting service
    if (config.features.crashReporting && error) {
      // Sentry.captureException(error);
    }
  }
}

export const logger = new Logger();
