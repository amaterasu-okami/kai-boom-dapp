/**
 * 统一的数据格式化工具
 * 集成了以太坊数据格式化、数字格式化、地址格式化等功能
 */

import { formatEther, parseEther, formatUnits, parseUnits, isAddress, getAddress } from 'viem';
import { DEBUG } from '@/constants/env';

// ============= 以太坊数据格式化 =============

/**
 * 格式化以太坊单位 (wei -> ether)
 * @param value - wei值 (bigint)
 * @returns 格式化后的字符串
 */
export function formatEtherValue(value: bigint | string | number, toFixed: number = 2): string {
  try {
    if (typeof value === 'string' || typeof value === 'number') {
      value = BigInt(value);
      if (value === BigInt(0)) return '0';
    }
    return Number(formatEther(value)).toFixed(toFixed).toString();
  } catch (error) {
    DEBUG && console.warn('Error formatting ether value:', error);
    return '0';
  }
}

/**
 * 解析以太坊单位 (ether -> wei)
 * @param value - ether值字符串
 * @returns wei值 (bigint)
 */
export function parseEtherValue(value: string): bigint {
  try {
    return parseEther(value);
  } catch (error) {
    DEBUG && console.warn('Error parsing ether value:', error);
    return BigInt(0);
  }
}

/**
 * 将以太转换为 wei (兼容旧版本)
 * @param value - Value in ether as string
 * @returns Value in wei as bigint
 */
export function etherToWei(value: string | number): bigint {
  if (!value || isNaN(Number(value))) return BigInt(0);
  return parseUnits(String(value), 18);
}

/**
 * 将 wei 转换为以太 (兼容旧版本，返回数字)
 * @param value - Value in wei as bigint, string or number
 * @returns Value in ether as number
 */
export function weiToEther(value: bigint | string | number): number {
  if (!value) return 0;
  const formatted = formatUnits(BigInt(value), 18);
  return parseFloat(formatted);
}

/**
 * 将以太转换为 uint112 格式 (用于合约调用)
 */
export function etherToUint112(value: string | number, decimals: number = 18): bigint {
  if (!value || isNaN(Number(value))) return BigInt(0);
  return parseUnits(String(value), decimals);
}

/**
 * 将 uint112 转换为以太格式
 */
export function uint112ToEther(value: bigint | string | number, decimals: number = 18): number {
  if (!value) return 0;
  const formatted = formatUnits(BigInt(value), decimals);
  return parseFloat(formatted);
}

// ============= 数字格式化和处理 =============

/**
 * 格式化数字，去除末尾的零
 */
export function delEndZero(value: string | number): string {
  if (!value && value !== 0) return '0';
  const str = String(value);
  
  // 如果不包含小数点，直接返回
  if (!str.includes('.')) return str;
  
  // 去除末尾的零和小数点
  return str.replace(/\.?0+$/, '');
}

/**
 * 将数字转换为指定精度的字符串，并去除多余的 0
 */
export const getFullNum = (num: number, fixed = 18): string => {
  // 若不是有限数值，直接返回 'NaN'
  if (!Number.isFinite(num)) {
    return "NaN";
  }
  // toFixed 不会出现科学计数法，直接去除小数末尾多余的 0 即可
  return num
    .toFixed(fixed)
    .replace(/\.?0+$/, ""); // 移除小数点及之后的多余 0
};

/**
 * 将数字格式化为带千分位的形式，并可保留指定小数位，
 * 但会去除末尾无意义的零，如 1000 => 1,000；1234.5000 => 1,234.5
 */
export const toThousands = (num: number, fixed = 4): string => {
  // 直接特殊处理 num === 0 的情况
  if (num === 0) {
    return "0";
  }

  // 按给定精度转换为字符串
  const [integerPart, decimalPart = ""] = num.toFixed(fixed).split(".");

  // 给整数部分加上千分位逗号
  const formattedInteger = integerPart.replace(
    /\B(?=(\d{3})+(?!\d))/g,
    ","
  );

  // 去除小数部分的多余 0
  const trimmedDecimal = decimalPart.replace(/0+$/, "");

  // 若小数部分全部是 0 则只返回整数部分
  return trimmedDecimal ? `${formattedInteger}.${trimmedDecimal}` : formattedInteger;
};

/**
 * 将数值转化为 K 结尾的字符串 (如 1,234 => 1.2K)
 */
export const kFormatter = (num: number, fixed = 1): string => {
  const absVal = Math.abs(num);
  const sign = Math.sign(num);

  if (absVal >= 1000) {
    return `${sign * parseFloat((absVal / 1000).toFixed(fixed))}K`;
  }
  return `${sign * parseFloat(absVal.toFixed(fixed))}`;
};

/**
 * 将数字按照其大小转为带 "K"/"M"/或原数值的形式显示
 */
export const mFormatter = (num: number, fixed = 2): string => {
  if (Math.abs(num) < 1_000) {
    // 小于 1000 直接用千分位格式
    return toThousands(num, fixed);
  } else if (Math.abs(num) < 1_000_000) {
    // 小于 100 万使用 K
    return kFormatter(num, fixed);
  } else {
    // 否则使用 M
    return `${(num / 1_000_000).toFixed(fixed)}M`;
  }
};

/**
 * 截取数字小数部分，最多保留指定位数
 */
export function subStrInValue(value: number | string, maxDecimals: number = 6): string {
  if (!value) return '';
  
  const newVal = value.toString();
  const newValArr = newVal.split('.');
  
  if (newValArr.length === 1) return newVal;
  
  const integerPart = newValArr[0];
  const decimalPart = newValArr[1];
  
  if (!decimalPart) return integerPart;
  
  return integerPart + '.' + decimalPart.substring(0, maxDecimals);
}

// ============= 大数字格式化 (K, M, B, T) - 升级版 =============

/**
 * 格式化大数字为 K, M, B, T 格式 (升级版，支持更多单位)
 * @param value - 数值
 * @param decimals - 小数位数
 * @returns 格式化后的字符串
 */
export function formatLargeNumber(
  value: string | number | bigint, 
  decimals: number = 2
): string {
  try {
    let numValue: number;
    
    if (typeof value === 'bigint') {
      numValue = parseFloat(formatEther(value));
    } else if (typeof value === 'string') {
      numValue = parseFloat(value);
    } else {
      numValue = value;
    }
    
    if (isNaN(numValue) || numValue === 0) {
      return '0';
    }
    
    const absValue = Math.abs(numValue);
    const sign = numValue < 0 ? '-' : '';
    
    // 定义单位
    const units = [
      { value: 1e12, symbol: 'T' }, // Trillion
      { value: 1e9, symbol: 'B' },  // Billion
      { value: 1e6, symbol: 'M' },  // Million
      { value: 1e3, symbol: 'K' },  // Thousand
    ];
    
    // 查找合适的单位
    for (const unit of units) {
      if (absValue >= unit.value) {
        const formatted = (absValue / unit.value).toFixed(decimals);
        // 移除尾随零
        const clean = parseFloat(formatted).toString();
        return `${sign}${clean}${unit.symbol}`;
      }
    }
    
    // 小于1000的数字使用千分位格式
    return `${sign}${toThousands(absValue, decimals)}`;
  } catch (error) {
    DEBUG && console.warn('Error formatting large number:', error);
    return '0';
  }
}

// ============= 价格和余额格式化 =============

/**
 * 格式化价格 - 统一价格显示格式
 * @param price - 价格数值
 * @param options - 格式化选项
 * @returns 格式化后的价格字符串
 */
export function formatPrice(
  price: string | number | bigint, 
  options: {
    decimals?: number;
    showZeros?: boolean;
    prefix?: string;
  } = {}
): string {
  const { decimals = 6, showZeros = true, prefix = '' } = options;
  
  try {
    let numValue: number;
    
    if (typeof price === 'bigint') {
      numValue = parseFloat(formatEther(price));
    } else if (typeof price === 'string') {
      numValue = parseFloat(price);
    } else {
      numValue = price;
    }
    
    if (isNaN(numValue) || numValue === 0) {
      return showZeros ? `${prefix}0.${'0'.repeat(decimals)}` : `${prefix}0`;
    }
    
    // 如果是整数且不显示零
    if (Number.isInteger(numValue) && !showZeros) {
      return `${prefix}${numValue.toLocaleString()}`;
    }
    
    // 格式化为指定小数位
    const formatted = numValue.toFixed(decimals);
    
    // 移除尾随零（如果不强制显示零）
    if (!showZeros) {
      return `${prefix}${parseFloat(formatted).toString()}`;
    }
    
    return `${prefix}${formatted}`;
  } catch (error) {
    DEBUG && console.warn('Error formatting price:', error);
    return `${prefix}0`;
  }
}

/**
 * 格式化数字，保留指定小数位数 (兼容旧版本)
 */
export function formatNumber(value: number | string, decimals: number = 6): string {
  if (!value && value !== 0) return '0';
  const num = Number(value);
  if (isNaN(num)) return '0';
  
  return num.toFixed(decimals);
}

/**
 * 格式化余额 - 统一余额显示格式
 * @param balance - 余额值 (bigint, string, number)
 * @param decimals - 小数位数
 * @returns 格式化后的余额字符串
 */
export function formatBalance(
  balance: string | number | bigint, 
  decimals: number = 4
): string {
  try {
    let numValue: number;
    
    if (typeof balance === 'bigint') {
      numValue = parseFloat(formatEther(balance));
    } else if (typeof balance === 'string') {
      numValue = parseFloat(balance);
    } else {
      numValue = balance;
    }
    
    if (isNaN(numValue) || numValue === 0) {
      return '0';
    }
    
    return numValue.toFixed(decimals);
  } catch (error) {
    DEBUG && console.warn('Error formatting balance:', error);
    return '0.' + '0'.repeat(decimals);
  }
}

/**
 * 格式化市值
 * @param marketCap - 市值
 * @param showDollar - 是否显示美元符号
 * @returns 格式化后的市值字符串
 */
export function formatMarketCap(
  marketCap: string | number | bigint, 
  showDollar: boolean = true
): string {
  const formatted = formatLargeNumber(marketCap, 2);
  return showDollar ? `${formatted} TOK` : formatted;
}

/**
 * 格式化成交量
 * @param volume - 成交量
 * @param showDollar - 是否显示美元符号
 * @returns 格式化后的成交量字符串
 */
export function formatVolume(
  volume: string | number | bigint, 
  showDollar: boolean = true
): string {
  const formatted = formatLargeNumber(volume, 1);
  return showDollar ? `$${formatted}` : formatted;
}

// ============= 百分比格式化 =============

/**
 * 格式化百分比
 * @param value - 百分比值 (0.1 = 10%)
 * @param decimals - 小数位数
 * @returns 格式化后的百分比字符串
 */
export function formatPercentage(
  value: string | number, 
  decimals: number = 2
): string {
  try {
    const numValue = typeof value === 'string' ? parseFloat(value) : value;
    
    if (isNaN(numValue)) {
      return '0.00%';
    }
    
    const percentage = numValue * 100;
    return `${percentage.toFixed(decimals)}%`;
  } catch (error) {
    DEBUG && console.warn('Error formatting percentage:', error);
    return '0.00%';
  }
}

/**
 * 格式化价格变化百分比（带颜色提示）
 * @param change - 变化值
 * @param decimals - 小数位数
 * @returns 格式化结果包含颜色信息
 */
export function formatPriceChange(
  change: string | number, 
  decimals: number = 2
): { 
  formatted: string; 
  isPositive: boolean; 
  isNegative: boolean; 
  colorClass: string 
} {
  try {
    const numValue = typeof change === 'string' ? parseFloat(change) : change;
    
    if (isNaN(numValue)) {
      return {
        formatted: '0.00%',
        isPositive: false,
        isNegative: false,
        colorClass: 'text-gray-400'
      };
    }
    
    const percentage = numValue * 100;
    const isPositive = percentage > 0;
    const isNegative = percentage < 0;
    
    const sign = isPositive ? '+' : '';
    const formatted = `${sign}${percentage.toFixed(decimals)}%`;
    
    const colorClass = isPositive 
      ? 'text-green-400' 
      : isNegative 
        ? 'text-red-400' 
        : 'text-gray-400';
    
    return {
      formatted,
      isPositive,
      isNegative,
      colorClass
    };
  } catch (error) {
    DEBUG && console.warn('Error formatting price change:', error);
    return {
      formatted: '0.00%',
      isPositive: false,
      isNegative: false,
      colorClass: 'text-gray-400'
    };
  }
}

// ============= 地址格式化 =============

/**
 * Validates if a string is a valid Ethereum address
 * @param address - The address string to validate
 * @returns boolean indicating if the address is valid
 */
export function isValidAddress(address: string | null | undefined): boolean {
  if (!address || typeof address !== 'string') return false;
  return isAddress(address);
}

/**
 * Formats an address to proper checksum format
 * @param address - The address to format
 * @returns Properly formatted address or null if invalid
 */
export function formatAddressChecksum(address: string | null | undefined): `0x${string}` | null {
  if (!address || typeof address !== 'string') return null;
  
  try {
    if (isAddress(address)) {
      return getAddress(address) as `0x${string}`;
    }
    return null;
  } catch (error) {
    DEBUG && console.warn('Invalid address format:', address, error);
    return null;
  }
}

/**
 * Safely converts an address to the format expected by viem
 * @param address - The address to convert
 * @returns Formatted address or throws error if invalid
 */
export function toViemAddress(address: string | null | undefined): `0x${string}` {
  const formatted = formatAddressChecksum(address);
  if (!formatted) {
    throw new Error(`Invalid address format: ${address}`);
  }
  return formatted;
}

/**
 * 格式化以太坊地址 - 前4位 + ... + 后6位
 * @param address - 以太坊地址
 * @param prefixLength - 前缀长度（默认4）
 * @param suffixLength - 后缀长度（默认6）
 * @returns 格式化后的地址字符串
 */
export function formatAddress(
  address: string | null | undefined, 
  prefixLength: number = 4, 
  suffixLength: number = 6
): string {
  if (!address || typeof address !== 'string') {
    return 'N/A';
  }
  
  // 移除可能的0x前缀进行长度检查
  const cleanAddress = address.toLowerCase().startsWith('0x') 
    ? address.slice(2) 
    : address;
    
  // 如果地址太短，直接返回
  if (cleanAddress.length < prefixLength + suffixLength) {
    return address;
  }
  
  // 确保地址以0x开头
  const fullAddress = address.toLowerCase().startsWith('0x') 
    ? address 
    : `0x${address}`;
    
  const prefix = fullAddress.slice(0, 2 + prefixLength); // 0x + 前缀
  const suffix = fullAddress.slice(-suffixLength); // 后缀
  
  return `${prefix}...${suffix}`;
}

/**
 * 格式化交易哈希
 * @param txHash - 交易哈希
 * @returns 格式化后的交易哈希
 */
export function formatTxHash(txHash: string | null | undefined): string {
  return formatAddress(txHash, 6, 6);
}

/**
 * Validates and formats contract address with fallback
 * @param address - The contract address
 * @param fallback - Fallback address if main address is invalid
 * @returns Valid formatted address
 */
export function validateContractAddress(
  address: string | null | undefined, 
  fallback = '0x3f1fB87CA07A6e00DF698E0A9C0881aA3BD926F2'
): `0x${string}` {
  if (isValidAddress(address)) {
    return toViemAddress(address);
  }
  
  if (isValidAddress(fallback)) {
    return toViemAddress(fallback);
  }
  
  throw new Error('Both primary and fallback addresses are invalid');
}

// ============= 时间格式化 =============

/**
 * 格式化时间戳
 * @param timestamp - 时间戳（秒或毫秒）
 * @param format - 格式类型
 * @returns 格式化后的时间字符串
 */
export function formatTimestamp(
  timestamp: number | string, 
  format: 'relative' | 'absolute' | 'date' = 'relative'
): string {
  try {
    const time = typeof timestamp === 'string' ? parseInt(timestamp) : timestamp;
    
    // 判断是秒还是毫秒
    const date = time.toString().length === 10 
      ? new Date(time * 1000) 
      : new Date(time);
    
    if (format === 'absolute') {
      return date.toLocaleString();
    } else if (format === 'date') {
      return date.toLocaleDateString();
    } else {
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
    }
  } catch (error) {
    DEBUG && console.warn('Error formatting timestamp:', error);
    return 'N/A';
  }
}

// ============= Debug工具（开发环境专用）=============

/**
 * Debug utility for logging contract data results
 */
export function debugContractData(contractData: any[], label: string = 'CONTRACT_DATA') {
  if (!DEBUG) return;
  
  console.group(`🔍 [${label}] Contract Data Debug`);
  
  if (!contractData || contractData.length === 0) {
    console.warn('❌ No contract data available');
    console.groupEnd();
    return;
  }

  contractData.forEach((result, index) => {
    const functionNames = ['tok', 'totalSupply', 'allowance (self)', 'balanceOf', 'allowance (swap)'];
    const functionName = functionNames[index] || `Function ${index}`;
    
    console.group(`📊 [${index}] ${functionName}`);
    
    if (!result) {
      console.warn('❌ Result is null/undefined');
    } else {
      console.log('Status:', result.status);
      
      if (result.status === 'success') {
        console.log('Result:', result.result);
        console.log('Result Type:', typeof result.result);
        
        if (typeof result.result === 'bigint') {
          console.log('Result (hex):', result.result.toString(16));
          console.log('Result (decimal):', result.result.toString());
        }
      } else {
        console.error('Error:', result.error);
      }
    }
    
    console.groupEnd();
  });
  
  console.groupEnd();
}

/**
 * Debug utility for balance calculations
 */
export function debugBalance(
  balance: any, 
  source: string = 'UNKNOWN',
  expectedType: string = 'bigint'
) {
  if (!DEBUG) return;
  
  console.group(`💰 [BALANCE] ${source} Debug`);
  console.log('Raw Balance:', balance);
  console.log('Balance Type:', typeof balance);
  console.log('Expected Type:', expectedType);
  console.log('Is Expected Type:', typeof balance === expectedType);
  
  if (typeof balance === 'bigint') {
    console.log('Balance (decimal):', balance.toString());
    console.log('Balance (hex):', balance.toString(16));
    
    try {
      const formatted = formatEtherValue(balance);
      console.log('Formatted (18 decimals):', formatted);
      console.log('Parsed Float:', parseFloat(formatted));
    } catch (error) {
      console.error('Error formatting:', error);
    }
  }
  
  console.groupEnd();
}

/**
 * Debug utility for token information
 */
export function debugTokenInfo(tokenData: any, label: string = 'TOKEN_INFO') {
  if (!DEBUG) return;
  
  console.group(`🪙 [${label}] Token Debug`);
  console.log('Video Info:', tokenData?.videoInfo);
  console.log('Contract Address:', tokenData?.videoInfo?.contractAddress);
  console.log('Token Symbol:', tokenData?.videoInfo?.tokenSymbol);
  console.log('Token Name:', tokenData?.videoInfo?.tokenName);
  console.log('Trade Channel:', tokenData?.videoInfo?.tradeChannel);
  console.log('Market Data:', tokenData?.marketData);
  console.groupEnd();
}

// ============= 便捷导出对象 =============

export const formatters = {
  // 数字相关
  price: formatPrice,
  balance: formatBalance,
  largeNumber: formatLargeNumber,
  marketCap: formatMarketCap,
  volume: formatVolume,
  percentage: formatPercentage,
  priceChange: formatPriceChange,
  number: formatNumber,
  
  // 以太坊相关
  ether: formatEtherValue,
  parseEther: parseEtherValue,
  etherToWei,
  weiToEther,
  
  // 地址相关
  address: formatAddress,
  txHash: formatTxHash,
  
  // 时间相关
  timestamp: formatTimestamp,
  
  // 数字处理
  delEndZero,
  getFullNum,
  toThousands,
  kFormatter,
  mFormatter,
  subStrInValue,
};