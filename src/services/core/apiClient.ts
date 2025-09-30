import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import { requestInterceptor, requestErrorHandler } from '../interceptors/request.interceptor';
import { responseInterceptor, responseErrorHandler } from '../interceptors/response.interceptor';
import { getEnvironment, API_ENDPOINTS, ENV, DEBUG } from '@/constants/env';
import { TIMEOUTS } from '@/constants/http';
import { TOK_SCAN_API_BASE, TOK_SWAP_API_BASE } from '@/constants/chains/tok';
import { RequestManager } from '@/utils/requestManager';
import { MemoryCache } from '@/utils/cache';
import type { ApiResponse } from '@/types/common';

/**
 * Enhanced API client with caching and request management
 */
class EnhancedAPIClient {
  private client: AxiosInstance;
  private cache: MemoryCache;
  private requestManager: RequestManager;
  private enableCache: boolean;
  private pendingRequests: Map<string, Promise<any>> = new Map();

  constructor(
    baseURL: string,
    timeout: number = TIMEOUTS.default,
    options: {
      enableCache?: boolean;
      cacheTimeout?: number;
    } = {}
  ) {
    this.enableCache = options.enableCache ?? true;

    this.cache = new MemoryCache({
      maxAge: options.cacheTimeout || 5 * 60 * 1000,
      maxSize: 100
    });
    this.requestManager = new RequestManager();

    this.client = createAPIClient(baseURL, timeout);
  }

  private getCacheKey(url: string, config?: AxiosRequestConfig): string {
    return `${url}${config?.params ? JSON.stringify(config.params) : ''}`;
  }

  async get<T = any>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const cacheKey = this.getCacheKey(url, config);

    // 檢查緩存
    if (this.enableCache) {
      const cached = this.cache.get<T>(cacheKey);
      if (cached) {
        return cached;
      }
    }

    // 請求去重
    if (this.pendingRequests.has(cacheKey)) {
      return this.pendingRequests.get(cacheKey);
    }

    const requestPromise = this.executeRequest(cacheKey, async () => {
      const response = await this.client.get<T>(url, config);
      return response.data;
    });

    this.pendingRequests.set(cacheKey, requestPromise);

    try {
      const result = await requestPromise;

      // 緩存結果
      if (this.enableCache) {
        this.cache.set(cacheKey, result);
      }

      return result;
    } finally {
      this.pendingRequests.delete(cacheKey);
    }
  }

  private async executeRequest<T>(key: string, executor: () => Promise<T>): Promise<T> {
    try {
      return await executor();
    } catch (error) {
      this.pendingRequests.delete(key);
      throw error;
    }
  }

  async post<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.post<T>(url, data, config);
    return response.data;
  }

  async put<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.put<T>(url, data, config);
    return response.data;
  }

  async delete<T = any>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.delete<T>(url, config);
    return response.data;
  }

  async patch<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.patch<T>(url, data, config);
    return response.data;
  }

  // 上傳文件
  async upload<T = any>(
    url: string,
    file: File,
    onProgress?: (progress: number) => void,
    config?: AxiosRequestConfig
  ): Promise<T> {
    const formData = new FormData();
    formData.append('file', file);

    const response = await this.client.post<T>(url, formData, {
      ...config,
      headers: {
        'Content-Type': 'multipart/form-data',
        ...config?.headers,
      },
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onProgress(progress);
        }
      },
    });

    return response.data;
  }

  // 清除緩存
  clearCache(): void {
    this.cache.clear();
  }

  // 取消待處理的請求
  cancelPendingRequests(): void {
    this.pendingRequests.clear();
  }

  // 獲取原始 axios 實例
  getAxiosInstance(): AxiosInstance {
    return this.client;
  }
}

/**
 * Create axios instance with base configuration
 */
function createAPIClient(baseURL: string, timeout: number = TIMEOUTS.default): AxiosInstance {
  const client = axios.create({
    baseURL,
    timeout,
    // Enable credentials for cross-origin requests if needed
    withCredentials: false,
    // Set default headers - 移除 Content-Type，让 axios 根据数据类型自动设置
    headers: {
      'Accept': 'application/json',
    },
  });

  // Add request interceptors
  client.interceptors.request.use(requestInterceptor, requestErrorHandler);

  // Add response interceptors
  client.interceptors.response.use(responseInterceptor, responseErrorHandler);

  return client;
};

// Debug: Log API endpoints configuration
if (DEBUG) {
  console.log('🔧 [API-CLIENT] 当前环境:', ENV);
  console.log('🔧 [API-CLIENT] API端点配置:', API_ENDPOINTS);
}

// API endpoints
const endpoints = API_ENDPOINTS;

// Enhanced API clients with caching and request management
export const enhancedApiClients = {
  // Video API - 啟用緩存，10分鐘過期
  video: new EnhancedAPIClient(endpoints, TIMEOUTS.default, {
    enableCache: true,
    cacheTimeout: 10 * 60 * 1000,
  }),

  // User API - 啟用緩存，5分鐘過期
  user: new EnhancedAPIClient(endpoints, TIMEOUTS.default, {
    enableCache: true,
    cacheTimeout: 5 * 60 * 1000,
  }),

  // Trading API - 不緩存（實時數據）
  trading: new EnhancedAPIClient(endpoints, TIMEOUTS.trading, {
    enableCache: false,
  }),

  // PepeSwap API - 不緩存（實時數據）
  pepeswap: new EnhancedAPIClient(endpoints, TIMEOUTS.default, {
    enableCache: false,
  }),

  // TokChain API - 輕度緩存，2分鐘過期
  tokchain: new EnhancedAPIClient(endpoints, TIMEOUTS.default, {
    enableCache: true,
    cacheTimeout: 2 * 60 * 1000,
  }),

  // File API - 不緩存
  file: new EnhancedAPIClient(endpoints, TIMEOUTS.upload, {
    enableCache: false,
  }),

  // Deposit API - 不緩存
  deposit: new EnhancedAPIClient(endpoints, TIMEOUTS.default, {
    enableCache: false,
  }),
};

/**
 * Original API clients for different services (backward compatibility)
 */
export const apiClients = {
  trading: createAPIClient(API_ENDPOINTS, TIMEOUTS.trading),
  video: createAPIClient(API_ENDPOINTS, TIMEOUTS.default),
  tokchain: createAPIClient(TOK_SCAN_API_BASE, TIMEOUTS.default),
  pepeswap: createAPIClient(TOK_SWAP_API_BASE, TIMEOUTS.default),
  user: createAPIClient(API_ENDPOINTS, TIMEOUTS.default),
  file: createAPIClient(API_ENDPOINTS, TIMEOUTS.default),
  deposit: createAPIClient(API_ENDPOINTS, TIMEOUTS.deposit) // 专门的充值客户端，使用更长超时
};

/**
 * Generic API client for custom requests
 */
export const apiClient = apiClients.trading; // Default to trading API

/**
 * Create a custom client with specific configuration
 */
export function createCustomClient(config: AxiosRequestConfig): AxiosInstance {
  return createAPIClient(config.baseURL || API_ENDPOINTS, config.timeout);
};

/**
 * Health check for API endpoints
 */
export async function healthCheck(): Promise<{ [key: string]: boolean }> {
  const env = getEnvironment();

  // Skip health checks in SSR
  if (env.isSSR) {
    return { trading: true, video: true, pepeswap: true };
  };

  const results: { [key: string]: boolean } = {};

  // Check each API endpoint
  for (const [name, client] of Object.entries(apiClients)) {
    try {
      // Simple GET request to check if the service is available
      await client.get('/health', { timeout: 3000 });
      results[name] = true;
    } catch (error) {
      results[name] = false;
      if (env.name === 'development') {
        console.warn(`❌ Health check failed for ${name} API:`, error);
      };
    };
  };

  return results;
}

/**
 * Utility function to get the appropriate client for a service
 */
export function getAPIClient(service: 'trading' | 'video' | 'pepeswap' | 'tokchain' | 'user' | 'file' | 'deposit'): AxiosInstance {
  return apiClients[service];
};
