import { useCallback, useEffect, useState } from 'react';
import CryptoJS from 'crypto-js';

// 媒體文件緩存配置
const CACHE_CONFIG = {
  dbName: 'BOOM_MEDIA_CACHE_DB',
  version: 1,
  objectStoreName: 'mediaCache',
  maxCacheSize: 1000 * 1024 * 1024, // 1000MB 最大緩存大小
  maxItems: 2000, // 最大緩存項目數
} as const;

// 緩存項目接口
interface CacheItem {
  id: string; // hash 值
  url: string; // 原始 URL
  blob: Blob; // 文件數據
  type: 'image' | 'video';
  size: number; // 文件大小
  createdAt: number; // 創建時間
  lastAccessed: number; // 最後訪問時間
  mimeType: string; // MIME 類型
}

// Hook 返回類型
interface UseMediaCacheReturn {
  // 獲取媒體文件（優先從緩存）
  getMedia: (url: string, type: 'image' | 'video') => Promise<string>;
  // 預緩存媒體文件
  preloadMedia: (url: string, type: 'image' | 'video') => Promise<void>;
  // 清除指定緩存
  clearCache: (hash?: string) => Promise<void>;
  // 獲取緩存統計信息
  getCacheStats: () => Promise<{
    totalSize: number;
    itemCount: number;
    maxSize: number;
    usagePercentage: number;
  }>;
  // 緩存狀態
  isLoading: boolean;
  error: Error | null;
}

// IndexedDB 操作類
class MediaCacheDB {
  private db: IDBDatabase | null = null;
  private dbName = CACHE_CONFIG.dbName;
  private version = CACHE_CONFIG.version;
  private objectStoreName = CACHE_CONFIG.objectStoreName;

  // 初始化數據庫
  async init(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.version);

      request.onerror = () => {
        reject(new Error('無法打開 IndexedDB'));
      };

      request.onsuccess = (event) => {
        this.db = (event.target as IDBOpenDBRequest).result;
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;

        // 創建對象存儲
        if (!db.objectStoreNames.contains(this.objectStoreName)) {
          const objectStore = db.createObjectStore(this.objectStoreName, {
            keyPath: 'id',
          });

          // 創建索引
          objectStore.createIndex('url', 'url', { unique: false });
          objectStore.createIndex('type', 'type', { unique: false });
          objectStore.createIndex('lastAccessed', 'lastAccessed', { unique: false });
        }
      };
    });
  }

  // 添加緩存項目
  async add(item: CacheItem): Promise<void> {
    if (!this.db) throw new Error('數據庫未初始化');

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([this.objectStoreName], 'readwrite');
      const objectStore = transaction.objectStore(this.objectStoreName);
      const request = objectStore.put(item);

      request.onerror = () => reject(new Error('添加緩存項目失敗'));
      request.onsuccess = () => resolve();
    });
  }

  // 根據 ID 獲取緩存項目
  async getByID(id: string): Promise<CacheItem | undefined> {
    if (!this.db) throw new Error('數據庫未初始化');

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([this.objectStoreName], 'readonly');
      const objectStore = transaction.objectStore(this.objectStoreName);
      const request = objectStore.get(id);

      request.onerror = () => reject(new Error('獲取緩存項目失敗'));
      request.onsuccess = () => resolve(request.result);
    });
  }

  // 獲取所有緩存項目
  async getAll(): Promise<CacheItem[]> {
    if (!this.db) throw new Error('數據庫未初始化');

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([this.objectStoreName], 'readonly');
      const objectStore = transaction.objectStore(this.objectStoreName);
      const request = objectStore.getAll();

      request.onerror = () => reject(new Error('獲取所有緩存項目失敗'));
      request.onsuccess = () => resolve(request.result || []);
    });
  }

  // 刪除緩存項目
  async deleteRecord(id: string): Promise<void> {
    if (!this.db) throw new Error('數據庫未初始化');

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([this.objectStoreName], 'readwrite');
      const objectStore = transaction.objectStore(this.objectStoreName);
      const request = objectStore.delete(id);

      request.onerror = () => reject(new Error('刪除緩存項目失敗'));
      request.onsuccess = () => resolve();
    });
  }

  // 清空所有緩存
  async clear(): Promise<void> {
    if (!this.db) throw new Error('數據庫未初始化');

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([this.objectStoreName], 'readwrite');
      const objectStore = transaction.objectStore(this.objectStoreName);
      const request = objectStore.clear();

      request.onerror = () => reject(new Error('清空緩存失敗'));
      request.onsuccess = () => resolve();
    });
  }
}

// 生成文件哈希
const generateHash = async (url: string): Promise<string> => {
  try {
    // 對 URL 進行哈希，這樣相同的 URL 會有相同的哈希
    return CryptoJS.SHA256(url).toString();
  } catch (error) {
    console.error('生成哈希失敗:', error);
    throw new Error('哈希生成失敗');
  }
};

// 從 URL 獲取文件數據
const fetchMediaBlob = async (url: string): Promise<Blob> => {
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    return await response.blob();
  } catch (error) {
    console.error('獲取媒體文件失敗:', error);
    throw new Error(`無法獲取媒體文件: ${error instanceof Error ? error.message : '未知錯誤'}`);
  }
};

// 創建對象 URL
const createObjectURL = (blob: Blob): string => {
  return URL.createObjectURL(blob);
};

// 驗證媒體類型
const validateMediaType = (blob: Blob, expectedType: 'image' | 'video'): boolean => {
  const mimeType = blob.type.toLowerCase();
  if (expectedType === 'image') {
    return mimeType.startsWith('image/');
  } else if (expectedType === 'video') {
    return mimeType.startsWith('video/');
  }
  return false;
};

export const useMediaCache = (): UseMediaCacheReturn => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [db, setDb] = useState<MediaCacheDB | null>(null);

  // 初始化數據庫
  useEffect(() => {
    const initDB = async () => {
      try {
        const dbInstance = new MediaCacheDB();
        await dbInstance.init();
        setDb(dbInstance);
      } catch (error) {
        console.error('初始化數據庫失敗:', error);
        setError(error instanceof Error ? error : new Error('數據庫初始化失敗'));
      }
    };

    initDB();
  }, []);

  // 清除錯誤狀態
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // 檢查緩存空間並清理舊項目
  const cleanupCache = useCallback(async (): Promise<void> => {
    if (!db) return;

    try {
      const allItems = await db.getAll();
      if (!allItems || allItems.length === 0) return;

      const totalSize = allItems.reduce((sum, item) => sum + item.size, 0);
      const itemCount = allItems.length;

      // 如果超過限制，清理最舊的項目
      if (totalSize > CACHE_CONFIG.maxCacheSize || itemCount > CACHE_CONFIG.maxItems) {
        // 按最後訪問時間排序，最舊的在前
        const sortedItems = allItems.sort((a, b) => a.lastAccessed - b.lastAccessed);

        let currentSize = totalSize;
        let currentCount = itemCount;

        for (const item of sortedItems) {
          if (currentSize <= CACHE_CONFIG.maxCacheSize * 0.8 &&
            currentCount <= CACHE_CONFIG.maxItems * 0.8) {
            break;
          }

          await db.deleteRecord(item.id);
          currentSize -= item.size;
          currentCount--;
        }
      }
    } catch (error) {
      console.error('清理緩存失敗:', error);
    }
  }, [db]);

  // 獲取媒體文件
  const getMedia = useCallback(async (url: string, type: 'image' | 'video'): Promise<string> => {
    if (!db) {
      throw new Error('數據庫未初始化');
    }

    if (!url) {
      throw new Error('URL 不能為空');
    }

    setIsLoading(true);
    clearError();

    try {
      const hash = await generateHash(url);

      // 嘗試從緩存獲取
      const cachedItem = await db.getByID(hash);

      if (cachedItem && cachedItem.blob) {
        // 驗證緩存項目的類型
        if (!validateMediaType(cachedItem.blob, type)) {
          // 類型不匹配，刪除緩存項目
          await db.deleteRecord(hash);
        } else {
          // 更新最後訪問時間
          const updatedItem: CacheItem = {
            ...cachedItem,
            lastAccessed: Date.now(),
          };
          await db.add(updatedItem);

          return createObjectURL(cachedItem.blob);
        }
      }

      // 從網絡獲取
      const blob = await fetchMediaBlob(url);

      // 驗證媒體類型
      if (!validateMediaType(blob, type)) {
        throw new Error(`媒體類型不匹配: 期望 ${type}，實際 ${blob.type}`);
      }

      // 保存到緩存
      const cacheItem: CacheItem = {
        id: hash,
        url,
        blob,
        type,
        size: blob.size,
        createdAt: Date.now(),
        lastAccessed: Date.now(),
        mimeType: blob.type,
      };

      await db.add(cacheItem);

      // 執行緩存清理
      cleanupCache().catch(console.error);

      return createObjectURL(blob);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '未知錯誤';
      const error = new Error(`獲取媒體文件失敗: ${errorMessage}`);
      setError(error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, [db, cleanupCache, clearError]);

  // 預緩存媒體文件
  const preloadMedia = useCallback(async (url: string, type: 'image' | 'video'): Promise<void> => {
    if (!db) return;
    if (!url) return;

    try {
      const hash = await generateHash(url);

      // 檢查是否已緩存
      const cachedItem = await db.getByID(hash);
      if (cachedItem) {
        // 更新最後訪問時間
        const updatedItem: CacheItem = {
          ...cachedItem,
          lastAccessed: Date.now(),
        };
        await db.add(updatedItem);
        return;
      }

      // 從網絡獲取並緩存
      const blob = await fetchMediaBlob(url);

      if (!validateMediaType(blob, type)) {
        console.warn(`預緩存跳過：媒體類型不匹配 ${url}`);
        return;
      }

      const cacheItem: CacheItem = {
        id: hash,
        url,
        blob,
        type,
        size: blob.size,
        createdAt: Date.now(),
        lastAccessed: Date.now(),
        mimeType: blob.type,
      };

      await db.add(cacheItem);

      // 執行緩存清理
      cleanupCache().catch(console.error);
    } catch (error) {
      console.error('預緩存失敗:', url, error);
    }
  }, [db, cleanupCache]);

  // 清除緩存
  const clearCache = useCallback(async (hash?: string): Promise<void> => {
    if (!db) {
      throw new Error('數據庫未初始化');
    }

    try {
      if (hash) {
        await db.deleteRecord(hash);
      } else {
        await db.clear();
      }
    } catch (error) {
      console.error('清除緩存失敗:', error);
      throw new Error('清除緩存失敗');
    }
  }, [db]);

  // 獲取緩存統計信息
  const getCacheStats = useCallback(async () => {
    if (!db) {
      return {
        totalSize: 0,
        itemCount: 0,
        maxSize: CACHE_CONFIG.maxCacheSize,
        usagePercentage: 0,
      };
    }

    try {
      const allItems = await db.getAll();
      if (!allItems || allItems.length === 0) {
        return {
          totalSize: 0,
          itemCount: 0,
          maxSize: CACHE_CONFIG.maxCacheSize,
          usagePercentage: 0,
        };
      }

      const totalSize = allItems.reduce((sum, item) => sum + item.size, 0);
      const itemCount = allItems.length;
      const usagePercentage = (totalSize / CACHE_CONFIG.maxCacheSize) * 100;

      return {
        totalSize,
        itemCount,
        maxSize: CACHE_CONFIG.maxCacheSize,
        usagePercentage,
      };
    } catch (error) {
      console.error('獲取緩存統計失敗:', error);
      return {
        totalSize: 0,
        itemCount: 0,
        maxSize: CACHE_CONFIG.maxCacheSize,
        usagePercentage: 0,
      };
    }
  }, [db]);

  return {
    getMedia,
    preloadMedia,
    clearCache,
    getCacheStats,
    isLoading,
    error,
  };
};
