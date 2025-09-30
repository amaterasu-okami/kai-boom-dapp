import React, { Suspense, lazy } from 'react';
import { debugLog, debugError } from './debugUtils';
import Spinner from '@/components/loading/spinner';

interface PreloadableComponent<T = any> {
  (): Promise<{ default: React.ComponentType<T> }>;
  preload?: () => Promise<void>;
}

interface LazyComponentOptions {
  fallback?: React.ReactNode;
  onError?: (error: Error) => void;
  preloadDelay?: number; // 预加载延迟（毫秒）
}

/**
 * 创建可预加载的懒组件
 */
export function createLazyComponent<T = any>(
  importFunction: () => Promise<{ default: React.ComponentType<T> }>,
  options: LazyComponentOptions = {}
): PreloadableComponent<T> {
  const { onError, preloadDelay = 0 } = options;

  let modulePromise: Promise<{ default: React.ComponentType<T> }> | null = null;

  // 预加载函数
  const preload = async (): Promise<void> => {
    if (modulePromise) return;

    try {
      if (preloadDelay > 0) {
        await new Promise(resolve => setTimeout(resolve, preloadDelay));
      }

      modulePromise = importFunction();
      await modulePromise;
      debugLog('📦 [LAZY] Preloaded component successfully');
    } catch (error) {
      debugError('📦 [LAZY] Failed to preload component:', error);
      if (onError) {
        onError(error as Error);
      }
    }
  };

  // 懒加载函数
  const lazyLoader = (): Promise<{ default: React.ComponentType<T> }> => {
    if (modulePromise) {
      return modulePromise;
    }

    modulePromise = importFunction();
    return modulePromise;
  };

  lazyLoader.preload = preload;
  return lazyLoader;
}

/**
 * 路由级别的懒加载组件包装器
 */
export function createLazyRoute<T = Record<string, any>>(
  importFunction: () => Promise<{ default: React.ComponentType<T> }>,
  options: LazyComponentOptions = {}
) {
  const lazyComponent = createLazyComponent(importFunction, options);
  const LazyComponent = lazy(lazyComponent);

  const WrappedComponent = React.forwardRef<any, T>((props, ref) => {
    const fallback = options.fallback || React.createElement(Spinner, { size: 'lg' });

    return React.createElement(
      Suspense,
      { fallback },
      React.createElement(LazyComponent as any, { ...props, ref })
    );
  });

  WrappedComponent.displayName = 'LazyRoute';
  (WrappedComponent as any).preload = lazyComponent.preload;

  return WrappedComponent as unknown as React.FC<T> & { preload: () => Promise<void> };
}

/**
 * 预加载管理器
 */
class PreloadManager {
  private preloadedComponents = new Set<string>();
  private preloadQueue: Array<{ id: string; preloadFn: () => Promise<void> }> = [];
  private isProcessing = false;

  /**
   * 注册需要预加载的组件
   */
  register(id: string, preloadFn: () => Promise<void>): void {
    if (this.preloadedComponents.has(id)) {
      debugLog(`📦 [PRELOAD] Component ${id} already preloaded`);
      return;
    }

    this.preloadQueue.push({ id, preloadFn });
    debugLog(`📦 [PRELOAD] Registered component for preload: ${id}`);
  }

  /**
   * 开始预加载
   */
  async startPreloading(): Promise<void> {
    if (this.isProcessing) return;

    this.isProcessing = true;
    debugLog('📦 [PRELOAD] Starting preload process...');

    while (this.preloadQueue.length > 0) {
      const { id, preloadFn } = this.preloadQueue.shift()!;

      try {
        await preloadFn();
        this.preloadedComponents.add(id);
        debugLog(`📦 [PRELOAD] Successfully preloaded: ${id}`);
      } catch (error) {
        debugError(`📦 [PRELOAD] Failed to preload ${id}:`, error);
      }

      // 给浏览器一些时间处理其他任务
      await new Promise(resolve => setTimeout(resolve, 100));
    }

    this.isProcessing = false;
    debugLog('📦 [PRELOAD] Preload process completed');
  }

  /**
   * 预加载特定组件
   */
  async preloadComponent(id: string, preloadFn: () => Promise<void>): Promise<void> {
    if (this.preloadedComponents.has(id)) {
      return;
    }

    try {
      await preloadFn();
      this.preloadedComponents.add(id);
      debugLog(`📦 [PRELOAD] Successfully preloaded component: ${id}`);
    } catch (error) {
      debugError(`📦 [PRELOAD] Failed to preload component ${id}:`, error);
      throw error;
    }
  }

  /**
   * 批量预加载
   */
  async preloadBatch(
    components: Array<{ id: string; preloadFn: () => Promise<void> }>,
    concurrency: number = 3
  ): Promise<void> {
    debugLog(`📦 [PRELOAD] Starting batch preload with concurrency: ${concurrency}`);

    for (let i = 0; i < components.length; i += concurrency) {
      const batch = components.slice(i, i + concurrency);
      const promises = batch.map(async ({ id, preloadFn }) => {
        if (!this.preloadedComponents.has(id)) {
          await this.preloadComponent(id, preloadFn);
        }
      });

      await Promise.allSettled(promises);
    }

    debugLog('📦 [PRELOAD] Batch preload completed');
  }

  /**
   * 检查组件是否已预加载
   */
  isPreloaded(id: string): boolean {
    return this.preloadedComponents.has(id);
  }

  /**
   * 获取预加载状态
   */
  getPreloadStatus() {
    return {
      totalPreloaded: this.preloadedComponents.size,
      queueLength: this.preloadQueue.length,
      isProcessing: this.isProcessing,
      preloadedIds: Array.from(this.preloadedComponents)
    };
  }

  /**
   * 清理预加载状态
   */
  clear(): void {
    this.preloadedComponents.clear();
    this.preloadQueue.length = 0;
    this.isProcessing = false;
  }
}

// 创建全局预加载管理器
export const preloadManager = new PreloadManager();

/**
 * 路由预加载 Hook
 */
export function useRoutePreload() {
  const preloadRoute = React.useCallback((routePath: string, importFn: () => Promise<any>) => {
    preloadManager.register(routePath, async () => {
      await importFn();
    });
  }, []);

  const preloadRoutes = React.useCallback((routes: Array<{ path: string; importFn: () => Promise<any> }>) => {
    routes.forEach(({ path, importFn }) => {
      preloadRoute(path, importFn);
    });
  }, [preloadRoute]);

  const startPreloading = React.useCallback(() => {
    return preloadManager.startPreloading();
  }, []);

  return {
    preloadRoute,
    preloadRoutes,
    startPreloading,
    isPreloaded: preloadManager.isPreloaded.bind(preloadManager),
    status: preloadManager.getPreloadStatus()
  };
}

/**
 * 基于用户交互的智能预加载
 */
export function useSmartPreload() {
  React.useEffect(() => {
    // 页面空闲时开始预加载
    if ('requestIdleCallback' in window) {
      (window as any).requestIdleCallback(() => {
        preloadManager.startPreloading();
      });
    } else {
      // 降级方案
      setTimeout(() => {
        preloadManager.startPreloading();
      }, 2000);
    }

    // 鼠标悬停预加载
    const handleMouseEnter = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      const link = target.closest('a[data-preload]');

      if (link) {
        const preloadPath = link.getAttribute('data-preload');
        if (preloadPath && !preloadManager.isPreloaded(preloadPath)) {
          debugLog(`📦 [SMART-PRELOAD] Preloading on hover: ${preloadPath}`);
          // 这里需要根据实际路由配置来动态导入
        }
      }
    };

    document.addEventListener('mouseenter', handleMouseEnter, true);

    return () => {
      document.removeEventListener('mouseenter', handleMouseEnter, true);
    };
  }, []);

  return preloadManager.getPreloadStatus();
}
