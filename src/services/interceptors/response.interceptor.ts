/**
 * Response interceptor for processing responses
 * Handles data transformation, logging, and response validation
 */

import { LOGGING_CONFIG } from '@/constants/http';
import { AxiosResponse } from 'axios';
import { logError, processError } from '../core/errorHandler';

/**
 * Transform response data to consistent format
 */
export function transformResponseData(response: AxiosResponse): AxiosResponse {
  // Most APIs return data in a nested structure, let's normalize it
  if (response.data && typeof response.data === 'object') {
    // If response has a 'data' property, keep the full structure for context
    // The service layer will extract what it needs
    return response;
  };

  return response;
};

/**
 * Log incoming responses (development only)
 */
export function logResponse(response: AxiosResponse): AxiosResponse {
  if (LOGGING_CONFIG.enabled && LOGGING_CONFIG.logResponses) {
    const method = response.config.method?.toUpperCase() || 'GET';
    const url = response.config.url || 'unknown';
    const status = response.status;

    console.group(`✅ API Response: ${method} ${url} (${status})`);
    console.log('Status:', status);
    console.log('Headers:', response.headers);

    if (response.data && typeof response.data === 'object') {
      const dataStr = JSON.stringify(response.data);
      if (dataStr.length <= LOGGING_CONFIG.maxBodyLength) {
        console.log('Data:', response.data);
      } else {
        console.log('Data:', `${dataStr.substring(0, LOGGING_CONFIG.maxBodyLength)}... (truncated)`);
      };
    } else {
      console.log('Data:', response.data);
    };

    console.groupEnd();
  };

  return response;
};

/**
 * Validate response structure
 */
export function validateResponse(response: AxiosResponse): AxiosResponse {
  // Basic validation - ensure we have a response
  if (!response) {
    throw new Error('Empty response received');
  };

  // Check for successful status codes
  if (response.status < 200 || response.status >= 300) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  };

  return response;
};

/**
 * Main response interceptor that combines all processing
 */
export function responseInterceptor(response: AxiosResponse): AxiosResponse {
  // Apply all response transformations
  response = validateResponse(response);
  response = transformResponseData(response);
  response = logResponse(response);

  return response;
};

/**
 * Handle response errors
 */
export function responseErrorHandler(error: any): Promise<never> {
  // Process the error through our centralized error handler
  const apiError = processError(error);

  // Log the error for debugging
  logError(apiError, 'Response Error');

  // Throw the processed error for React Query to handle
  return Promise.reject(apiError);
};
