import { getEnvironment } from "./env";

// Request timeouts (in milliseconds)
export const TIMEOUTS = {
  default: 10000,      // 10 seconds
  upload: 30000,       // 30 seconds for file uploads
  download: 60000,     // 60 seconds for downloads
  critical: 5000,      // 5 seconds for critical requests
  deposit: 45000,      // 45 seconds for deposit operations (blockchain confirmation)
  trading: 30000       // 30 seconds for trading operations
} as const;

// Default headers
export const DEFAULT_HEADERS = {
  'accept': 'application/json'
} as const;

// HTTP status codes
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_SERVER_ERROR: 500,
  BAD_GATEWAY: 502,
  SERVICE_UNAVAILABLE: 503,
  GATEWAY_TIMEOUT: 504
} as const;

// Error codes
export const ERROR_CODES = {
  NETWORK_ERROR: 'NETWORK_ERROR',
  TIMEOUT_ERROR: 'TIMEOUT_ERROR',
  PARSE_ERROR: 'PARSE_ERROR',
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  AUTHENTICATION_ERROR: 'AUTHENTICATION_ERROR',
  AUTHORIZATION_ERROR: 'AUTHORIZATION_ERROR',
  NOT_FOUND_ERROR: 'NOT_FOUND_ERROR',
  SERVER_ERROR: 'SERVER_ERROR',
  UNKNOWN_ERROR: 'UNKNOWN_ERROR'
} as const;

// Request/Response logging configuration
export const LOGGING_CONFIG = {
  enabled: getEnvironment().name === 'development',
  logRequests: true,
  logResponses: true,
  logErrors: true,
  maxBodyLength: 1000, // Max characters to log for request/response bodies
} as const;