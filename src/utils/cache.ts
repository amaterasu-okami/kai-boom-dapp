import { CacheItem, CacheOptions } from '@/types/common';
import { debugLog } from '@/utils/debugUtils';

/**
 * 內存緩存管理器
 */
export class MemoryCache {
  private cache: Map<string, CacheItem<any>> = new Map();
  private maxSize: number;
  private defaultMaxAge: number;

  constructor(options: CacheOptions = {}) {
    this.maxSize = options.maxSize || 100;
    this.defaultMaxAge = options.maxAge || 5 * 60 * 1000; // 默認 5 分鐘
  }

  /**
   * 設置緩存項
   */
  set<T>(key: string, data: T, maxAge?: number): void {
    const expiry = Date.now() + (maxAge || this.defaultMaxAge);

    // 如果超過最大大小，移除最舊的項目
    if (this.cache.size >= this.maxSize) {
      const firstKey = this.cache.keys().next().value;
      if (firstKey) {
        this.cache.delete(firstKey);
      }
    }

    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      expiry
    });

    debugLog(`🗃️ [CACHE] Set "${key}" (expires in ${(maxAge || this.defaultMaxAge) / 1000}s)`);
  }

  /**
   * 獲取緩存項
   */
  get<T>(key: string): T | null {
    const item = this.cache.get(key);

    if (!item) {
      debugLog(`🗃️ [CACHE] Miss for "${key}"`);
      return null;
    }

    // 檢查是否過期
    if (Date.now() > item.expiry) {
      this.cache.delete(key);
      debugLog(`🗃️ [CACHE] Expired "${key}"`);
      return null;
    }

    debugLog(`🗃️ [CACHE] Hit for "${key}"`);
    return item.data;
  }

  /**
   * 刪除緩存項
   */
  delete(key: string): boolean {
    const result = this.cache.delete(key);
    if (result) {
      debugLog(`🗃️ [CACHE] Deleted "${key}"`);
    }
    return result;
  }

  /**
   * 清空所有緩存
   */
  clear(): void {
    this.cache.clear();
    debugLog('🗃️ [CACHE] Cleared all cache');
  }

  /**
   * 清理過期的緩存項
   */
  cleanup(): void {
    const now = Date.now();
    let cleanedCount = 0;

    for (const [key, item] of this.cache.entries()) {
      if (now > item.expiry) {
        this.cache.delete(key);
        cleanedCount++;
      }
    }

    if (cleanedCount > 0) {
      debugLog(`🗃️ [CACHE] Cleaned up ${cleanedCount} expired items`);
    }
  }

  /**
   * 獲取緩存統計信息
   */
  getStats() {
    const now = Date.now();
    let expiredCount = 0;

    for (const item of this.cache.values()) {
      if (now > item.expiry) {
        expiredCount++;
      }
    }

    return {
      total: this.cache.size,
      expired: expiredCount,
      valid: this.cache.size - expiredCount,
      maxSize: this.maxSize
    };
  }
}

/**
 * LocalStorage 緩存管理器
 */
export class LocalStorageCache {
  private prefix: string;
  private defaultMaxAge: number;

  constructor(prefix: string = 'boom_app_cache_', defaultMaxAge: number = 24 * 60 * 60 * 1000) {
    this.prefix = prefix;
    this.defaultMaxAge = defaultMaxAge;
  }

  /**
   * 設置緩存項
   */
  set<T>(key: string, data: T, maxAge?: number): void {
    try {
      const item: CacheItem<T> = {
        data,
        timestamp: Date.now(),
        expiry: Date.now() + (maxAge || this.defaultMaxAge)
      };

      localStorage.setItem(this.prefix + key, JSON.stringify(item));
      debugLog(`💾 [LS-CACHE] Set "${key}" to localStorage`);
    } catch (error) {
      console.error('Failed to set localStorage cache:', error);
    }
  }

  /**
   * 獲取緩存項
   */
  get<T>(key: string): T | null {
    try {
      const itemStr = localStorage.getItem(this.prefix + key);
      if (!itemStr) {
        return null;
      }

      const item: CacheItem<T> = JSON.parse(itemStr);

      // 檢查是否過期
      if (Date.now() > item.expiry) {
        localStorage.removeItem(this.prefix + key);
        debugLog(`💾 [LS-CACHE] Expired "${key}"`);
        return null;
      }

      debugLog(`💾 [LS-CACHE] Hit for "${key}"`);
      return item.data;
    } catch (error) {
      console.error('Failed to get localStorage cache:', error);
      return null;
    }
  }

  /**
   * 刪除緩存項
   */
  delete(key: string): void {
    localStorage.removeItem(this.prefix + key);
    debugLog(`💾 [LS-CACHE] Deleted "${key}"`);
  }

  /**
   * 清空所有緩存
   */
  clear(): void {
    const keys = Object.keys(localStorage);
    let deletedCount = 0;

    keys.forEach(key => {
      if (key.startsWith(this.prefix)) {
        localStorage.removeItem(key);
        deletedCount++;
      }
    });

    debugLog(`💾 [LS-CACHE] Cleared ${deletedCount} items`);
  }

  /**
   * 清理過期的緩存項
   */
  cleanup(): void {
    const keys = Object.keys(localStorage);
    const now = Date.now();
    let cleanedCount = 0;

    keys.forEach(key => {
      if (key.startsWith(this.prefix)) {
        try {
          const itemStr = localStorage.getItem(key);
          if (itemStr) {
            const item: CacheItem<any> = JSON.parse(itemStr);
            if (now > item.expiry) {
              localStorage.removeItem(key);
              cleanedCount++;
            }
          }
        } catch (error) {
          // 如果解析失敗，也刪除這個項目
          localStorage.removeItem(key);
          cleanedCount++;
        }
      }
    });

    if (cleanedCount > 0) {
      debugLog(`💾 [LS-CACHE] Cleaned up ${cleanedCount} expired items`);
    }
  }
}

// 創建全局緩存實例
export const memoryCache = new MemoryCache({
  maxSize: 200,
  maxAge: 10 * 60 * 1000 // 10 分鐘
});

export const localStorageCache = new LocalStorageCache('vn_app_', 24 * 60 * 60 * 1000); // 24 小時

// 定期清理緩存
setInterval(() => {
  memoryCache.cleanup();
  localStorageCache.cleanup();
}, 5 * 60 * 1000); // 每 5 分鐘清理一次
