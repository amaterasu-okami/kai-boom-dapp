import { memoryCache } from './cache';
import { debugLog, debugWarn } from './debugUtils';

interface RequestConfig {
  url: string;
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  headers?: Record<string, string>;
  body?: any;
  cache?: boolean;
  cacheTime?: number; // 缓存时间（毫秒）
  timeout?: number; // 超时时间（毫秒）
  retry?: number; // 重试次数
  retryDelay?: number; // 重试延迟（毫秒）
}

interface CachedResponse<T> {
  data: T;
  timestamp: number;
  expiry: number;
}

class RequestManager {
  private pendingRequests = new Map<string, AbortController>();
  private retryAttempts = new Map<string, number>();

  /**
   * 生成请求的唯一键
   */
  private generateRequestKey(config: RequestConfig): string {
    const { url, method = 'GET', body } = config;
    const bodyStr = body ? JSON.stringify(body) : '';
    return `${method}:${url}:${bodyStr}`;
  }

  /**
   * 检查缓存
   */
  private checkCache<T>(key: string): T | null {
    return memoryCache.get<T>(key);
  }

  /**
   * 设置缓存
   */
  private setCache<T>(key: string, data: T, cacheTime: number): void {
    memoryCache.set(key, data, cacheTime);
  }

  /**
   * 取消请求
   */
  cancelRequest(requestKey: string): void {
    const controller = this.pendingRequests.get(requestKey);
    if (controller) {
      controller.abort();
      this.pendingRequests.delete(requestKey);
      debugLog(`🚫 [REQUEST] Cancelled request: ${requestKey}`);
    }
  }

  /**
   * 取消所有请求
   */
  cancelAllRequests(): void {
    this.pendingRequests.forEach((controller, key) => {
      controller.abort();
      debugLog(`🚫 [REQUEST] Cancelled request: ${key}`);
    });
    this.pendingRequests.clear();
  }

  /**
   * 发送请求
   */
  async request<T = any>(config: RequestConfig): Promise<T> {
    const {
      url,
      method = 'GET',
      headers = {},
      body,
      cache = true,
      cacheTime = 5 * 60 * 1000, // 默认 5 分钟
      timeout = 10000, // 默认 10 秒
      retry = 2,
      retryDelay = 1000
    } = config;

    const requestKey = this.generateRequestKey(config);

    // 检查缓存（仅对 GET 请求）
    if (method === 'GET' && cache) {
      const cachedData = this.checkCache<T>(requestKey);
      if (cachedData) {
        debugLog(`💾 [REQUEST] Cache hit for: ${url}`);
        return cachedData;
      }
    }

    // 取消之前的同样请求
    this.cancelRequest(requestKey);

    // 创建新的 AbortController
    const controller = new AbortController();
    this.pendingRequests.set(requestKey, controller);

    try {
      const timeoutId = setTimeout(() => {
        controller.abort();
        debugWarn(`⏰ [REQUEST] Timeout for: ${url}`);
      }, timeout);

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          ...headers
        },
        body: body ? JSON.stringify(body) : undefined,
        signal: controller.signal
      });

      clearTimeout(timeoutId);
      this.pendingRequests.delete(requestKey);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();

      // 缓存成功的 GET 请求
      if (method === 'GET' && cache) {
        this.setCache(requestKey, data, cacheTime);
      }

      // 重置重试计数
      this.retryAttempts.delete(requestKey);

      debugLog(`✅ [REQUEST] Success: ${url}`);
      return data;

    } catch (error) {
      this.pendingRequests.delete(requestKey);

      // 如果是取消操作，直接抛出错误
      if (error instanceof Error && error.name === 'AbortError') {
        throw error;
      }

      // 重试逻辑
      const currentAttempt = this.retryAttempts.get(requestKey) || 0;
      if (currentAttempt < retry) {
        this.retryAttempts.set(requestKey, currentAttempt + 1);
        debugWarn(`🔄 [REQUEST] Retry ${currentAttempt + 1}/${retry} for: ${url}`);

        await new Promise(resolve => setTimeout(resolve, retryDelay));
        return this.request(config);
      }

      this.retryAttempts.delete(requestKey);
      debugWarn(`❌ [REQUEST] Failed after ${retry} retries: ${url}`, error);
      throw error;
    }
  }

  /**
   * GET 请求
   */
  get<T = any>(url: string, options?: Omit<RequestConfig, 'url' | 'method'>): Promise<T> {
    return this.request<T>({ url, method: 'GET', ...options });
  }

  /**
   * POST 请求
   */
  post<T = any>(url: string, body?: any, options?: Omit<RequestConfig, 'url' | 'method' | 'body'>): Promise<T> {
    return this.request<T>({ url, method: 'POST', body, cache: false, ...options });
  }

  /**
   * PUT 请求
   */
  put<T = any>(url: string, body?: any, options?: Omit<RequestConfig, 'url' | 'method' | 'body'>): Promise<T> {
    return this.request<T>({ url, method: 'PUT', body, cache: false, ...options });
  }

  /**
   * DELETE 请求
   */
  delete<T = any>(url: string, options?: Omit<RequestConfig, 'url' | 'method'>): Promise<T> {
    return this.request<T>({ url, method: 'DELETE', cache: false, ...options });
  }

  /**
   * 批量请求
   */
  async batch<T = any>(requests: RequestConfig[]): Promise<T[]> {
    const promises = requests.map(config => this.request<T>(config));
    return Promise.all(promises);
  }

  /**
   * 并发限制的批量请求
   */
  async batchWithLimit<T = any>(requests: RequestConfig[], limit: number = 5): Promise<T[]> {
    const results: T[] = [];

    for (let i = 0; i < requests.length; i += limit) {
      const batch = requests.slice(i, i + limit);
      const batchResults = await this.batch<T>(batch);
      results.push(...batchResults);
    }

    return results;
  }

  /**
   * 清理资源
   */
  cleanup(): void {
    this.cancelAllRequests();
    this.retryAttempts.clear();
  }
}

// 创建全局请求管理器实例
export const requestManager = new RequestManager();

// 在页面卸载时清理资源
if (typeof window !== 'undefined') {
  window.addEventListener('beforeunload', () => {
    requestManager.cleanup();
  });
}

export { RequestManager };
export type { RequestConfig };
