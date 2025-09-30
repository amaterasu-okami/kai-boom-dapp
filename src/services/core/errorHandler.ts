/**
 * Centralized error handling for API requests
 * Provides consistent error processing and user-friendly messages
 */

import { ERROR_CODES, HTTP_STATUS } from '@/constants/http';
import { AxiosError } from 'axios';

export class APIError extends Error {
  constructor(
    message: string,
    public status?: number,
    public code?: string,
    public response?: any,
    public originalError?: Error,
  ) {
    super(message);
    this.name = 'APIError';
  };

  /**
   * Check if error should be retried by React Query
   */
  get isRetryable(): boolean {
    // Don't retry client errors (4xx) except for specific cases
    if (this.status && this.status >= 400 && this.status < 500) {
      // Retry on rate limiting
      if (this.status === HTTP_STATUS.TOO_MANY_REQUESTS) {
        return true;
      }
      return false;
    };

    // Retry server errors (5xx) and network errors
    return true;
  };

  /**
   * Get user-friendly error message
   */
  get userMessage(): string {
    switch (this.status) {
      case HTTP_STATUS.BAD_REQUEST:
        return 'Invalid request. Please check your input and try again.';
      case HTTP_STATUS.UNAUTHORIZED:
        return 'Authentication required. Please log in and try again.';
      case HTTP_STATUS.FORBIDDEN:
        return 'You do not have permission to perform this action.';
      case HTTP_STATUS.NOT_FOUND:
        return 'The requested resource was not found.';
      case HTTP_STATUS.TOO_MANY_REQUESTS:
        return 'Too many requests. Please wait a moment and try again.';
      case HTTP_STATUS.INTERNAL_SERVER_ERROR:
        return 'Server error. Please try again later.';
      case HTTP_STATUS.BAD_GATEWAY:
      case HTTP_STATUS.SERVICE_UNAVAILABLE:
      case HTTP_STATUS.GATEWAY_TIMEOUT:
        return 'Service temporarily unavailable. Please try again later.';
      default:
        if (!this.status) {
          return 'Network error. Please check your connection and try again.';
        }
        return 'An unexpected error occurred. Please try again.';
    };
  };
};

/**
 * Process axios errors and convert to APIError
 */
export function processError(error: AxiosError | Error): APIError {
  // Handle axios errors
  if (error.name === 'AxiosError') {
    const axiosError = error as AxiosError;
    const status = axiosError.response?.status;
    const responseData = axiosError.response?.data as any;

    // Extract error message from response
    const message = responseData?.message ||
      responseData?.error ||
      axiosError.message ||
      'Request failed';

    // Determine error code
    let code: keyof typeof ERROR_CODES = ERROR_CODES.UNKNOWN_ERROR;
    if (axiosError.code === 'ECONNABORTED') {
      code = ERROR_CODES.TIMEOUT_ERROR;
    } else if (axiosError.code === 'ERR_NETWORK') {
      code = ERROR_CODES.NETWORK_ERROR;
    } else if (status) {
      if (status === HTTP_STATUS.UNAUTHORIZED) {
        code = ERROR_CODES.AUTHENTICATION_ERROR;
      } else if (status === HTTP_STATUS.FORBIDDEN) {
        code = ERROR_CODES.AUTHORIZATION_ERROR;
      } else if (status === HTTP_STATUS.NOT_FOUND) {
        code = ERROR_CODES.NOT_FOUND_ERROR;
      } else if (status >= 400 && status < 500) {
        code = ERROR_CODES.VALIDATION_ERROR;
      } else if (status >= 500) {
        code = ERROR_CODES.SERVER_ERROR;
      };
    };

    return new APIError(
      message,
      status,
      code,
      axiosError.response?.data,
      axiosError,
    );
  };

  // Handle other errors
  return new APIError(
    error.message || 'Unknown error occurred',
    undefined,
    ERROR_CODES.UNKNOWN_ERROR,
    undefined,
    error,
  );
};

/**
 * Log error for debugging (development only)
 */
export function logError(error: APIError, context?: string): void {
  if (process.env.NODE_ENV === 'development') {
    console.group(`🚨 API Error${context ? ` (${context})` : ''}`);
    console.error('Message:', error.message);
    console.error('Status:', error.status);
    console.error('Code:', error.code);
    if (error.response) {
      console.error('Response:', error.response);
    };
    if (error.originalError) {
      console.error('Original Error:', error.originalError);
    };
    console.groupEnd();
  };
};
