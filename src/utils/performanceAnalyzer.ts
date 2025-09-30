import React from 'react';
import { performanceMonitor } from '@/utils/performanceMonitor';

export interface PerformanceReport {
  page: string;
  timestamp: number;
  metrics: {
    loadTime: number;
    renderTime: number;
    interactionTime: number;
    memoryUsage: number;
    bundleSize: number;
  };
  vitals: {
    FCP: number; // First Contentful Paint
    LCP: number; // Largest Contentful Paint
    FID: number; // First Input Delay
    CLS: number; // Cumulative Layout Shift
  };
  resources: {
    count: number;
    totalSize: number;
    slowest: Array<{
      name: string;
      duration: number;
      size: number;
    }>;
  };
  errors: Array<{
    message: string;
    stack: string;
    timestamp: number;
  }>;
  recommendations: string[];
}

class PerformanceAnalyzer {
  private reports: PerformanceReport[] = [];
  private observer: PerformanceObserver | null = null;

  constructor() {
    this.initObserver();
  }

  private initObserver(): void {
    if (typeof PerformanceObserver !== 'undefined') {
      this.observer = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        entries.forEach((entry) => {
          this.processPerformanceEntry(entry);
        });
      });

      // 觀察各種性能指標
      try {
        this.observer.observe({ type: 'navigation', buffered: true });
        this.observer.observe({ type: 'paint', buffered: true });
        this.observer.observe({ type: 'largest-contentful-paint', buffered: true });
        this.observer.observe({ type: 'first-input', buffered: true });
        this.observer.observe({ type: 'layout-shift', buffered: true });
        this.observer.observe({ type: 'resource', buffered: true });
      } catch (error) {
        console.warn('Performance Observer 不支持某些指標類型:', error);
      }
    }
  }

  private processPerformanceEntry(entry: PerformanceEntry): void {
    // 處理不同類型的性能條目
    switch (entry.entryType) {
      case 'navigation':
        this.processNavigationEntry(entry as PerformanceNavigationTiming);
        break;
      case 'paint':
        this.processPaintEntry(entry);
        break;
      case 'largest-contentful-paint':
        this.processLCPEntry(entry);
        break;
      case 'first-input':
        this.processFIDEntry(entry);
        break;
      case 'layout-shift':
        this.processCLSEntry(entry);
        break;
      case 'resource':
        this.processResourceEntry(entry as PerformanceResourceTiming);
        break;
    }
  }

  private processNavigationEntry(entry: PerformanceNavigationTiming): void {
    const loadTime = entry.loadEventEnd - entry.fetchStart;
    const renderTime = entry.domContentLoadedEventEnd - entry.fetchStart;

    console.log('📊 [PERFORMANCE] 頁面加載時間:', loadTime, 'ms');
    console.log('📊 [PERFORMANCE] DOM 渲染時間:', renderTime, 'ms');
  }

  private processPaintEntry(entry: PerformanceEntry): void {
    console.log(`📊 [PERFORMANCE] ${entry.name}:`, entry.startTime, 'ms');
  }

  private processLCPEntry(entry: any): void {
    console.log('📊 [PERFORMANCE] Largest Contentful Paint:', entry.startTime, 'ms');
  }

  private processFIDEntry(entry: any): void {
    console.log('📊 [PERFORMANCE] First Input Delay:', entry.processingStart - entry.startTime, 'ms');
  }

  private processCLSEntry(entry: any): void {
    if (!entry.hadRecentInput) {
      console.log('📊 [PERFORMANCE] Layout Shift Score:', entry.value);
    }
  }

  private processResourceEntry(entry: PerformanceResourceTiming): void {
    const duration = entry.responseEnd - entry.startTime;
    const size = entry.transferSize || 0;

    if (duration > 1000) { // 超過 1 秒的資源
      console.warn('📊 [PERFORMANCE] 慢速資源:', {
        name: entry.name,
        duration: duration.toFixed(2) + 'ms',
        size: (size / 1024).toFixed(2) + 'KB'
      });
    }
  }

  /**
   * 生成當前頁面的性能報告
   */
  generateReport(pageName: string = window.location.pathname): PerformanceReport {
    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
    const resources = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
    const paint = performance.getEntriesByType('paint');

    const report: PerformanceReport = {
      page: pageName,
      timestamp: Date.now(),
      metrics: {
        loadTime: navigation ? navigation.loadEventEnd - navigation.fetchStart : 0,
        renderTime: navigation ? navigation.domContentLoadedEventEnd - navigation.fetchStart : 0,
        interactionTime: this.getFirstInputDelay(),
        memoryUsage: this.getMemoryUsage(),
        bundleSize: this.getBundleSize(resources),
      },
      vitals: {
        FCP: this.getFirstContentfulPaint(paint),
        LCP: this.getLargestContentfulPaint(),
        FID: this.getFirstInputDelay(),
        CLS: this.getCumulativeLayoutShift(),
      },
      resources: {
        count: resources.length,
        totalSize: resources.reduce((total, resource) => total + (resource.transferSize || 0), 0),
        slowest: this.getSlowestResources(resources),
      },
      errors: this.getRecentErrors(),
      recommendations: this.generateRecommendations(),
    };

    this.reports.push(report);
    this.cleanup(); // 保持最近 10 個報告

    return report;
  }

  private getFirstContentfulPaint(paintEntries: PerformanceEntry[]): number {
    const fcp = paintEntries.find(entry => entry.name === 'first-contentful-paint');
    return fcp ? fcp.startTime : 0;
  }

  private getLargestContentfulPaint(): number {
    const lcp = performance.getEntriesByType('largest-contentful-paint');
    return lcp.length > 0 ? (lcp[lcp.length - 1] as any).startTime : 0;
  }

  private getFirstInputDelay(): number {
    const fid = performance.getEntriesByType('first-input');
    if (fid.length > 0) {
      const entry = fid[0] as any;
      return entry.processingStart - entry.startTime;
    }
    return 0;
  }

  private getCumulativeLayoutShift(): number {
    const cls = performance.getEntriesByType('layout-shift');
    return cls.reduce((total, entry: any) => {
      if (!entry.hadRecentInput) {
        return total + entry.value;
      }
      return total;
    }, 0);
  }

  private getMemoryUsage(): number {
    if ('memory' in performance) {
      return (performance as any).memory.usedJSHeapSize;
    }
    return 0;
  }

  private getBundleSize(resources: PerformanceResourceTiming[]): number {
    return resources
      .filter(resource => resource.name.includes('.js') || resource.name.includes('.css'))
      .reduce((total, resource) => total + (resource.transferSize || 0), 0);
  }

  private getSlowestResources(resources: PerformanceResourceTiming[]) {
    return resources
      .map(resource => ({
        name: resource.name.split('/').pop() || resource.name,
        duration: resource.responseEnd - resource.startTime,
        size: resource.transferSize || 0,
      }))
      .sort((a, b) => b.duration - a.duration)
      .slice(0, 5);
  }

  private getRecentErrors(): Array<{ message: string; stack: string; timestamp: number }> {
    // 從 performanceMonitor 獲取最近的錯誤
    return [];
  }

  private generateRecommendations(): string[] {
    const recommendations: string[] = [];
    const latestReport = this.reports[this.reports.length - 1];

    if (!latestReport) return recommendations;

    // 基於性能指標生成建議
    if (latestReport.metrics.loadTime > 3000) {
      recommendations.push('頁面加載時間超過 3 秒，建議優化資源加載');
    }

    if (latestReport.vitals.FCP > 2500) {
      recommendations.push('首次內容繪製時間較慢，建議優化關鍵渲染路徑');
    }

    if (latestReport.vitals.LCP > 4000) {
      recommendations.push('最大內容繪製時間過長，建議優化圖片和字體加載');
    }

    if (latestReport.vitals.FID > 300) {
      recommendations.push('首次輸入延遲過高，建議減少主線程阻塞');
    }

    if (latestReport.vitals.CLS > 0.25) {
      recommendations.push('累積佈局偏移過大，建議為圖片和廣告預留空間');
    }

    if (latestReport.resources.totalSize > 5 * 1024 * 1024) { // 5MB
      recommendations.push('資源總大小過大，建議啟用代碼分割和懶加載');
    }

    if (latestReport.metrics.memoryUsage > 50 * 1024 * 1024) { // 50MB
      recommendations.push('內存使用過高，建議檢查內存泄漏');
    }

    return recommendations;
  }

  private cleanup(): void {
    if (this.reports.length > 10) {
      this.reports = this.reports.slice(-10);
    }
  }

  /**
   * 獲取性能趨勢分析
   */
  getTrends(): {
    loadTimeTrend: number[];
    memoryTrend: number[];
    errorsTrend: number[];
  } {
    return {
      loadTimeTrend: this.reports.map(r => r.metrics.loadTime),
      memoryTrend: this.reports.map(r => r.metrics.memoryUsage),
      errorsTrend: this.reports.map(r => r.errors.length),
    };
  }

  /**
   * 導出報告為 JSON
   */
  exportReports(): string {
    return JSON.stringify(this.reports, null, 2);
  }

  /**
   * 清理觀察器
   */
  cleanup_observer(): void {
    if (this.observer) {
      this.observer.disconnect();
    }
  }
}

// 創建全局實例
export const performanceAnalyzer = new PerformanceAnalyzer();

// 自動生成報告的 Hook
export const usePerformanceReport = (pageName?: string) => {
  const [report, setReport] = React.useState<PerformanceReport | null>(null);
  const [isGenerating, setIsGenerating] = React.useState(false);

  const generateReport = React.useCallback(async () => {
    setIsGenerating(true);
    try {
      // 等待頁面完全加載
      await new Promise(resolve => {
        if (document.readyState === 'complete') {
          resolve(void 0);
        } else {
          window.addEventListener('load', () => resolve(void 0), { once: true });
        }
      });

      // 稍微延遲，確保所有指標都被收集
      setTimeout(() => {
        const newReport = performanceAnalyzer.generateReport(pageName);
        setReport(newReport);
        setIsGenerating(false);
      }, 1000);
    } catch (error) {
      console.error('生成性能報告失敗:', error);
      setIsGenerating(false);
    }
  }, [pageName]);

  React.useEffect(() => {
    generateReport();
  }, [generateReport]);

  return {
    report,
    isGenerating,
    regenerate: generateReport,
    export: () => performanceAnalyzer.exportReports(),
    trends: performanceAnalyzer.getTrends(),
  };
};
