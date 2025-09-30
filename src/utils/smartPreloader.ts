import { debugLog } from './debugUtils';

export interface PreloadConfig {
  strategy: 'idle' | 'viewport' | 'hover' | 'immediate';
  priority?: 'low' | 'high';
  timeout?: number;
  retries?: number;
}

export interface ResourceItem {
  url: string;
  type: 'image' | 'video' | 'audio' | 'script' | 'style' | 'font';
  config?: PreloadConfig;
}

class SmartPreloader {
  private cache = new Map<string, Promise<any>>();
  private loadedResources = new Set<string>();
  private idleCallback: number | null = null;
  private observer: IntersectionObserver | null = null;

  constructor() {
    this.initIntersectionObserver();
  }

  private initIntersectionObserver() {
    if (typeof IntersectionObserver !== 'undefined') {
      this.observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const url = entry.target.getAttribute('data-preload-url');
              const type = entry.target.getAttribute('data-preload-type') as ResourceItem['type'];
              if (url && type) {
                this.preloadResource({ url, type });
                this.observer?.unobserve(entry.target);
              }
            }
          });
        },
        { rootMargin: '50px' }
      );
    }
  }

  /**
   * 預加載單個資源
   */
  async preloadResource(
    resource: ResourceItem,
    config: PreloadConfig = { strategy: 'immediate' }
  ): Promise<void> {
    const { url, type } = resource;
    const finalConfig = { ...resource.config, ...config };

    if (this.loadedResources.has(url)) {
      debugLog(`🚀 [PRELOADER] Resource already loaded: ${url}`);
      return;
    }

    if (this.cache.has(url)) {
      debugLog(`🚀 [PRELOADER] Resource already preloading: ${url}`);
      return this.cache.get(url);
    }

    const loadPromise = this.executePreload(url, type, finalConfig);
    this.cache.set(url, loadPromise);

    try {
      await loadPromise;
      this.loadedResources.add(url);
      debugLog(`🚀 [PRELOADER] Successfully preloaded: ${url}`);
    } catch (error) {
      console.error(`🚀 [PRELOADER] Failed to preload ${url}:`, error);
      this.cache.delete(url);
    }
  }

  private async executePreload(
    url: string,
    type: ResourceItem['type'],
    config: PreloadConfig
  ): Promise<void> {
    return new Promise((resolve, reject) => {
      const execute = () => {
        switch (type) {
          case 'image':
            this.preloadImage(url, resolve, reject);
            break;
          case 'video':
            this.preloadVideo(url, resolve, reject);
            break;
          case 'audio':
            this.preloadAudio(url, resolve, reject);
            break;
          case 'script':
            this.preloadScript(url, resolve, reject);
            break;
          case 'style':
            this.preloadStyle(url, resolve, reject);
            break;
          case 'font':
            this.preloadFont(url, resolve, reject);
            break;
          default:
            this.preloadGeneric(url, resolve, reject);
        }
      };

      switch (config.strategy) {
        case 'idle':
          this.requestIdleExecution(execute);
          break;
        case 'viewport':
        case 'hover':
          // 這些策略由外部觸發
          execute();
          break;
        case 'immediate':
        default:
          execute();
          break;
      }

      // 設置超時
      if (config.timeout) {
        setTimeout(() => {
          reject(new Error(`Preload timeout: ${url}`));
        }, config.timeout);
      }
    });
  }

  private preloadImage(url: string, resolve: () => void, reject: (error: Error) => void) {
    const img = new Image();
    img.onload = () => resolve();
    img.onerror = () => reject(new Error(`Failed to load image: ${url}`));
    img.src = url;
  }

  private preloadVideo(url: string, resolve: () => void, reject: (error: Error) => void) {
    const video = document.createElement('video');
    video.oncanplaythrough = () => resolve();
    video.onerror = () => reject(new Error(`Failed to load video: ${url}`));
    video.preload = 'metadata';
    video.src = url;
  }

  private preloadAudio(url: string, resolve: () => void, reject: (error: Error) => void) {
    const audio = new Audio();
    audio.oncanplaythrough = () => resolve();
    audio.onerror = () => reject(new Error(`Failed to load audio: ${url}`));
    audio.preload = 'metadata';
    audio.src = url;
  }

  private preloadScript(url: string, resolve: () => void, reject: (error: Error) => void) {
    const link = document.createElement('link');
    link.rel = 'preload';
    link.as = 'script';
    link.href = url;
    link.onload = () => resolve();
    link.onerror = () => reject(new Error(`Failed to preload script: ${url}`));
    document.head.appendChild(link);
  }

  private preloadStyle(url: string, resolve: () => void, reject: (error: Error) => void) {
    const link = document.createElement('link');
    link.rel = 'preload';
    link.as = 'style';
    link.href = url;
    link.onload = () => resolve();
    link.onerror = () => reject(new Error(`Failed to preload style: ${url}`));
    document.head.appendChild(link);
  }

  private preloadFont(url: string, resolve: () => void, reject: (error: Error) => void) {
    const link = document.createElement('link');
    link.rel = 'preload';
    link.as = 'font';
    link.type = 'font/woff2';
    link.crossOrigin = 'anonymous';
    link.href = url;
    link.onload = () => resolve();
    link.onerror = () => reject(new Error(`Failed to preload font: ${url}`));
    document.head.appendChild(link);
  }

  private preloadGeneric(url: string, resolve: () => void, reject: (error: Error) => void) {
    fetch(url, { mode: 'no-cors' })
      .then(() => resolve())
      .catch((error) => reject(error));
  }

  private requestIdleExecution(callback: () => void) {
    if (typeof requestIdleCallback !== 'undefined') {
      this.idleCallback = requestIdleCallback(callback, { timeout: 5000 });
    } else {
      // Fallback for browsers without requestIdleCallback
      setTimeout(callback, 100);
    }
  }

  /**
   * 批量預加載資源
   */
  async preloadResources(
    resources: ResourceItem[],
    config: PreloadConfig = { strategy: 'immediate' }
  ): Promise<void> {
    const promises = resources.map((resource) =>
      this.preloadResource(resource, config)
    );

    await Promise.allSettled(promises);
  }

  /**
   * 基於視口的預加載
   */
  preloadOnViewport(element: HTMLElement, resource: ResourceItem): void {
    if (this.observer) {
      element.setAttribute('data-preload-url', resource.url);
      element.setAttribute('data-preload-type', resource.type);
      this.observer.observe(element);
    }
  }

  /**
   * 基於懸停的預加載
   */
  preloadOnHover(element: HTMLElement, resource: ResourceItem): () => void {
    let timeoutId: number;

    const handleMouseEnter = () => {
      timeoutId = window.setTimeout(() => {
        this.preloadResource(resource, { strategy: 'hover' });
      }, 100); // 100ms 延遲，避免誤觸
    };

    const handleMouseLeave = () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    };

    element.addEventListener('mouseenter', handleMouseEnter);
    element.addEventListener('mouseleave', handleMouseLeave);

    // 返回清理函數
    return () => {
      element.removeEventListener('mouseenter', handleMouseEnter);
      element.removeEventListener('mouseleave', handleMouseLeave);
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    };
  }

  /**
   * 預加載頁面路由
   */
  async preloadRoute(routePath: string): Promise<void> {
    try {
      // 使用動態導入預加載路由組件
      await import(/* webpackChunkName: "route-[request]" */ `@/pages${routePath}`);
      debugLog(`🚀 [PRELOADER] Route preloaded: ${routePath}`);
    } catch (error) {
      console.error(`🚀 [PRELOADER] Failed to preload route ${routePath}:`, error);
    }
  }

  /**
   * 智能預加載策略
   */
  enableSmartPreloading(): void {
    // 預加載關鍵路由
    this.preloadCriticalRoutes();

    // 預加載用戶可能訪問的資源
    this.preloadPredictiveResources();

    // 監聽用戶行為
    this.setupBehaviorTracking();
  }

  private preloadCriticalRoutes(): void {
    const criticalRoutes = ['/video', '/trade', '/me', '/create'];
    criticalRoutes.forEach((route) => {
      this.requestIdleExecution(() => {
        this.preloadRoute(route);
      });
    });
  }

  private preloadPredictiveResources(): void {
    // 根據當前頁面預測可能需要的資源
    const currentPath = window.location.pathname;

    if (currentPath.includes('/video')) {
      // 視頻頁面，預加載交易相關資源
      this.requestIdleExecution(() => {
        this.preloadRoute('/trade');
      });
    } else if (currentPath.includes('/trade')) {
      // 交易頁面，預加載用戶資料相關資源
      this.requestIdleExecution(() => {
        this.preloadRoute('/me');
      });
    }
  }

  private setupBehaviorTracking(): void {
    // 跟踪用戶的滾動行為，預加載可見區域的資源
    let scrollTimeout: number;

    window.addEventListener('scroll', () => {
      clearTimeout(scrollTimeout);
      scrollTimeout = window.setTimeout(() => {
        this.preloadVisibleImages();
      }, 200);
    });
  }

  private preloadVisibleImages(): void {
    const images = document.querySelectorAll('img[data-src]');
    const viewportHeight = window.innerHeight;

    images.forEach((img) => {
      const rect = img.getBoundingClientRect();
      const isNearViewport = rect.top < viewportHeight + 200; // 提前 200px 預加載

      if (isNearViewport) {
        const src = img.getAttribute('data-src');
        if (src) {
          this.preloadResource({ url: src, type: 'image' });
        }
      }
    });
  }

  /**
   * 清理資源
   */
  cleanup(): void {
    if (this.idleCallback) {
      cancelIdleCallback(this.idleCallback);
    }

    if (this.observer) {
      this.observer.disconnect();
    }

    this.cache.clear();
    this.loadedResources.clear();
  }

  /**
   * 獲取預加載統計
   */
  getStats(): {
    cached: number;
    loaded: number;
    pending: number;
  } {
    return {
      cached: this.cache.size,
      loaded: this.loadedResources.size,
      pending: this.cache.size - this.loadedResources.size,
    };
  }
}

// 創建全局實例
export const smartPreloader = new SmartPreloader();

// 自動啟用智能預加載（在開發環境下可以禁用）
if (process.env.NODE_ENV === 'production') {
  smartPreloader.enableSmartPreloading();
}
