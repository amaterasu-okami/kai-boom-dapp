/**
 * 数据格式化兼容层
 * 重新导出 formatUtils 中的所有功能，保持向后兼容性
 */

// 重新导出所有格式化函数
export {
  // 以太坊相关
  formatEtherValue,
  parseEtherValue,
  etherToWei,
  weiToEther,
  etherToUint112,
  uint112ToEther,
  
  // 数字格式化
  formatPrice,
  formatBalance,
  formatLargeNumber,
  formatMarketCap,
  formatVolume,
  
  // 百分比格式化
  formatPercentage,
  formatPriceChange,
  
  // 地址格式化
  formatAddress,
  formatAddressChecksum,
  formatTxHash,
  isValidAddress,
  toViemAddress,
  validateContractAddress,
  
  // 时间格式化
  formatTimestamp,
  
  // 数字处理工具
  delEndZero,
  getFullNum,
  toThousands,
  kFormatter,
  mFormatter,
  subStrInValue,
  
  // Debug工具
  debugContractData,
  debugBalance,
  debugTokenInfo,
  
  // 便捷导出对象
  formatters,
} from './formatUtils';

// ============= 便捷的显示函数 =============

import { 
  formatBalance, 
  formatMarketCap, 
  formatVolume, 
  formatPriceChange,
  formatLargeNumber 
} from './formatUtils';

/**
 * 格式化余额显示
 */
export function formatBalanceDisplay(balance: string | number | bigint, decimals: number = 4): string {
  return formatBalance(balance, decimals);
}

/**
 * 格式化市值显示
 */
export function formatMarketCapDisplay(marketCap: string | number | bigint): string {
  return formatMarketCap(marketCap, true);
}

/**
 * 格式化成交量显示
 */
export function formatVolumeDisplay(volume: string | number | bigint): string {
  return formatVolume(volume, true);
}

/**
 * 格式化价格变化（带颜色）
 */
export function formatPriceChangeDisplay(change: string | number) {
  return formatPriceChange(change, 2);
}

/**
 * Format time ago (统一时间格式化)
 */
export function formatTimeAgo(timestamp: number): string {
  try {
    const time = timestamp;
    
    // 判断是秒还是毫秒
    const date = time.toString().length === 10 
      ? new Date(time * 1000) 
      : new Date(time);
    
    // 相对时间
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffSeconds = Math.floor(diffMs / 1000);
    const diffMinutes = Math.floor(diffSeconds / 60);
    const diffHours = Math.floor(diffMinutes / 60);
    const diffDays = Math.floor(diffHours / 24);
    
    if (diffSeconds < 60) {
      return `${diffSeconds}s ago`;
    } else if (diffMinutes < 60) {
      return `${diffMinutes}m ago`;
    } else if (diffHours < 24) {
      return `${diffHours}h ago`;
    } else {
      return `${diffDays}d ago`;
    }
  } catch (error) {
    console.error('Error formatting time:', error);
    return 'N/A';
  }
}

/**
 * 兼容性函数：格式化数字 (使用新的formatLargeNumber)
 */
export function formatNumber(amount: string | number | bigint): string {
  try {
    if (!amount) return '0';
    return formatLargeNumber(amount, 2);
  } catch (error) {
    console.error('Error formatting token amount:', error);
    return '0';
  }
}

/**
 * Convert price change value to number
 * Handles both string and number formats from API
 */
export function normalizePriceChange(value: number | string | undefined | null): number {
  if (value === null || value === undefined) return 0;
  if (typeof value === 'number') return value;
  if (typeof value === 'string') {
    const parsed = parseFloat(value);
    return isNaN(parsed) ? 0 : parsed;
  }
  return 0;
}

/**
 * Get display title from video data
 * Handles null title in v2 API
 */
export function getVideoDisplayTitle(video: { title?: string | null; content?: string | null; kolName?: string }): string {
  if (video.title && video.title.trim()) return video.title;
  if (video.content && video.content.trim()) return video.content;
  return video.kolName ? `@${video.kolName} 的视频` : '无标题视频';
}

/**
 * Get display tags from video data
 * Prioritizes v2 API tagNames over tagInfos
 */
export function getVideoDisplayTags(video: { 
  tagNames?: string[]; 
  tagInfos?: Array<{ id: number; name: string }> | null; 
}): string[] {
  if (video.tagNames && video.tagNames.length > 0) {
    return video.tagNames;
  }
  if (video.tagInfos && video.tagInfos.length > 0) {
    return video.tagInfos.map(tag => tag.name);
  }
  return [];
}

/**
 * Check if market data has valid chart data
 * Handles ks field that can now be null
 */
export function hasValidChartData(marketData: { ks?: any[] | null }): boolean {
  return marketData.ks !== null && Array.isArray(marketData.ks) && marketData.ks.length > 0;
}

