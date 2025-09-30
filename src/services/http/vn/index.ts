/**
 * Main API service export
 * Combines all service modules into a single interface
 */

import { tokchainService } from './tokchain.service';
import { tradingService } from './trading.service';
import { userService } from './user.service';
import { videoService } from './video.service';
import { fileService } from './file.service';
import { depositService } from './deposit.service';

/**
 * Unified API service interface
 * Usage: apiService.trading.getMarketData() or apiService.video.fetchVideos()
 */
export const apiService = {
  trading: tradingService,
  video: videoService,
  tokchain: tokchainService,
  user: userService,
  file: fileService,
  deposit: depositService,
} as const;

// Export individual services for direct import if needed
export { tradingService } from './trading.service';
export { videoService } from './video.service';
export { userService } from './user.service';
export { fileService } from './file.service';
export { depositService } from './deposit.service';

// Export types for service parameters
export type { VideoQueryParams } from './video.service';
export type { FileUploadParams } from './file.service';

// Re-export core types and utilities
export { APIError } from '../../core/errorHandler';
export { healthCheck, getAPIClient } from '../../core/apiClient';
export type { CoreTypes } from '@/types/core';
