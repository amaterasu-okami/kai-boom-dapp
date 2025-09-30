import { DEBUG } from '@/constants/env';

/**
 * 調試日誌函數，只在 DEBUG 模式下輸出
 */
export const debugLog = (message: string, ...args: any[]) => {
  if (DEBUG) {
    console.log(message, ...args);
  }
};

/**
 * 調試錯誤函數，只在 DEBUG 模式下輸出
 */
export const debugError = (message: string, ...args: any[]) => {
  if (DEBUG) {
    console.error(message, ...args);
  }
};

/**
 * 調試警告函數，只在 DEBUG 模式下輸出
 */
export const debugWarn = (message: string, ...args: any[]) => {
  if (DEBUG) {
    console.warn(message, ...args);
  }
};

/**
 * 性能測量工具
 */
export const performanceMeasure = (name: string, fn: () => void) => {
  if (DEBUG) {
    const start = performance.now();
    fn();
    const end = performance.now();
    console.log(`📊 [PERF] ${name}: ${(end - start).toFixed(2)}ms`);
  } else {
    fn();
  }
};

/**
 * 異步性能測量工具
 */
export const performanceMeasureAsync = async <T>(name: string, fn: () => Promise<T>): Promise<T> => {
  if (DEBUG) {
    const start = performance.now();
    const result = await fn();
    const end = performance.now();
    console.log(`📊 [PERF] ${name}: ${(end - start).toFixed(2)}ms`);
    return result;
  } else {
    return await fn();
  }
};

/**
 * 文件大小格式化
 */
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

/**
 * 防抖函數
 */
export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  wait: number
): ((...args: Parameters<T>) => void) => {
  let timeout: NodeJS.Timeout | null = null;

  return (...args: Parameters<T>) => {
    if (timeout) {
      clearTimeout(timeout);
    }
    timeout = setTimeout(() => func(...args), wait);
  };
};

/**
 * 節流函數
 */
export const throttle = <T extends (...args: any[]) => any>(
  func: T,
  wait: number
): ((...args: Parameters<T>) => void) => {
  let inThrottle: boolean;

  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, wait);
    }
  };
};

/**
 * 錯誤邊界工具
 */
export const safeExecute = async <T>(
  fn: () => Promise<T> | T,
  fallback?: T,
  errorHandler?: (error: Error) => void
): Promise<T | undefined> => {
  try {
    return await fn();
  } catch (error) {
    debugError('Safe execute error:', error);
    if (errorHandler) {
      errorHandler(error as Error);
    }
    return fallback;
  }
};
