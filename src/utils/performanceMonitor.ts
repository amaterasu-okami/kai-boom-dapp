import { DEBUG } from '@/constants/env';
import { debugLog, debugWarn } from '@/utils/debugUtils';

export interface PerformanceMetrics {
  // 頁面加載性能
  pageLoadTime: number;
  domContentLoaded: number;
  firstContentfulPaint: number;
  largestContentfulPaint: number;

  // 交互性能
  firstInputDelay: number;
  cumulativeLayoutShift: number;

  // 資源性能
  resourceLoadTime: number;
  networkLatency: number;

  // 內存使用
  memoryUsage: number;

  // 自定義指標
  customMetrics: Record<string, number>;
}

class PerformanceMonitor {
  private metrics: Partial<PerformanceMetrics> = {};
  private startTime: number = performance.now();
  private observer: PerformanceObserver | null = null;

  constructor() {
    this.initializeObserver();
    this.collectInitialMetrics();
  }

  private initializeObserver() {
    if (!('PerformanceObserver' in window)) {
      debugWarn('PerformanceObserver not supported');
      return;
    }

    try {
      this.observer = new PerformanceObserver((list) => {
        const entries = list.getEntries();

        entries.forEach((entry) => {
          switch (entry.entryType) {
            case 'navigation':
              this.handleNavigationEntry(entry as PerformanceNavigationTiming);
              break;
            case 'paint':
              this.handlePaintEntry(entry as PerformancePaintTiming);
              break;
            case 'largest-contentful-paint':
              this.handleLCPEntry(entry as any);
              break;
            case 'first-input':
              this.handleFIDEntry(entry as any);
              break;
            case 'layout-shift':
              this.handleCLSEntry(entry as any);
              break;
            case 'resource':
              this.handleResourceEntry(entry as PerformanceResourceTiming);
              break;
          }
        });
      });

      // 觀察所有類型的性能條目
      this.observer.observe({
        entryTypes: ['navigation', 'paint', 'largest-contentful-paint', 'first-input', 'layout-shift', 'resource']
      });
    } catch (error) {
      debugWarn('Failed to initialize PerformanceObserver:', error);
    }
  }

  private collectInitialMetrics() {
    // 收集頁面加載時間
    window.addEventListener('load', () => {
      setTimeout(() => {
        this.collectPageLoadMetrics();
        this.collectMemoryUsage();
        this.logMetrics();
      }, 0);
    });

    // 收集 DOM 準備時間
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => {
        this.metrics.domContentLoaded = performance.now() - this.startTime;
      });
    } else {
      this.metrics.domContentLoaded = 0;
    }
  }

  private handleNavigationEntry(entry: PerformanceNavigationTiming) {
    this.metrics.pageLoadTime = entry.loadEventEnd - entry.startTime;
    this.metrics.networkLatency = entry.responseStart - entry.requestStart;

    debugLog('📊 [PERF] Navigation metrics collected', {
      pageLoadTime: this.metrics.pageLoadTime,
      networkLatency: this.metrics.networkLatency
    });
  }

  private handlePaintEntry(entry: PerformancePaintTiming) {
    if (entry.name === 'first-contentful-paint') {
      this.metrics.firstContentfulPaint = entry.startTime;
      debugLog('📊 [PERF] First Contentful Paint:', entry.startTime);
    }
  }

  private handleLCPEntry(entry: any) {
    this.metrics.largestContentfulPaint = entry.startTime;
    debugLog('📊 [PERF] Largest Contentful Paint:', entry.startTime);
  }

  private handleFIDEntry(entry: any) {
    this.metrics.firstInputDelay = entry.processingStart - entry.startTime;
    debugLog('📊 [PERF] First Input Delay:', this.metrics.firstInputDelay);
  }

  private handleCLSEntry(entry: any) {
    if (!entry.hadRecentInput) {
      this.metrics.cumulativeLayoutShift = (this.metrics.cumulativeLayoutShift || 0) + entry.value;
    }
  }

  private handleResourceEntry(entry: PerformanceResourceTiming) {
    const loadTime = entry.responseEnd - entry.startTime;
    this.metrics.resourceLoadTime = (this.metrics.resourceLoadTime || 0) + loadTime;
  }

  private collectPageLoadMetrics() {
    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
    if (navigation) {
      this.handleNavigationEntry(navigation);
    }

    const paintEntries = performance.getEntriesByType('paint');
    paintEntries.forEach(entry => this.handlePaintEntry(entry as PerformancePaintTiming));
  }

  private collectMemoryUsage() {
    if ('memory' in performance) {
      const memory = (performance as any).memory;
      this.metrics.memoryUsage = memory.usedJSHeapSize / (1024 * 1024); // MB
      debugLog('📊 [PERF] Memory usage:', this.metrics.memoryUsage + 'MB');
    }
  }

  /**
   * 添加自定義指標
   */
  addCustomMetric(name: string, value: number) {
    if (!this.metrics.customMetrics) {
      this.metrics.customMetrics = {};
    }
    this.metrics.customMetrics[name] = value;
    debugLog(`📊 [PERF] Custom metric "${name}":`, value);
  }

  /**
   * 測量函數執行時間
   */
  measureFunction<T>(name: string, fn: () => T): T {
    const start = performance.now();
    const result = fn();
    const end = performance.now();
    this.addCustomMetric(name, end - start);
    return result;
  }

  /**
   * 測量異步函數執行時間
   */
  async measureAsyncFunction<T>(name: string, fn: () => Promise<T>): Promise<T> {
    const start = performance.now();
    const result = await fn();
    const end = performance.now();
    this.addCustomMetric(name, end - start);
    return result;
  }

  /**
   * 獲取所有指標
   */
  getMetrics(): Partial<PerformanceMetrics> {
    this.collectMemoryUsage();
    return { ...this.metrics };
  }

  /**
   * 輸出性能報告
   */
  logMetrics() {
    if (!DEBUG) return;

    const metrics = this.getMetrics();

    console.group('📊 Performance Metrics');

    if (metrics.pageLoadTime) {
      console.log('Page Load Time:', metrics.pageLoadTime.toFixed(2) + 'ms');
    }

    if (metrics.firstContentfulPaint) {
      console.log('First Contentful Paint:', metrics.firstContentfulPaint.toFixed(2) + 'ms');
    }

    if (metrics.largestContentfulPaint) {
      console.log('Largest Contentful Paint:', metrics.largestContentfulPaint.toFixed(2) + 'ms');
    }

    if (metrics.firstInputDelay) {
      console.log('First Input Delay:', metrics.firstInputDelay.toFixed(2) + 'ms');
    }

    if (metrics.cumulativeLayoutShift) {
      console.log('Cumulative Layout Shift:', metrics.cumulativeLayoutShift.toFixed(4));
    }

    if (metrics.memoryUsage) {
      console.log('Memory Usage:', metrics.memoryUsage.toFixed(2) + 'MB');
    }

    if (metrics.customMetrics) {
      console.log('Custom Metrics:', metrics.customMetrics);
    }

    console.groupEnd();
  }

  /**
   * 清理監聽器
   */
  destroy() {
    if (this.observer) {
      this.observer.disconnect();
      this.observer = null;
    }
  }
}

// 創建全局性能監控實例
export const performanceMonitor = new PerformanceMonitor();

// 在頁面卸載時輸出最終報告
window.addEventListener('beforeunload', () => {
  performanceMonitor.logMetrics();
  performanceMonitor.destroy();
});
