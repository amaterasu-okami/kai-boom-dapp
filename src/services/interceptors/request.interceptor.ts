/**
 * Request interceptor for preprocessing requests
 * Handles headers, authentication, logging, and request transformation
 */

import { getEnvironment } from '@/constants/env';
import { DEFAULT_HEADERS, LOGGING_CONFIG } from '@/constants/http';
import { LOCAL_ACCESS_TOKEN, LOCAL_ACCESS_TOKEN_EXPIRE } from '@/constants/stroage';
import { InternalAxiosRequestConfig } from 'axios';
import { cipherTextBase64, getParamsSign } from '../http/crypto';

/**
 * Add default headers to requests
 */
export function addDefaultHeaders(config: InternalAxiosRequestConfig): InternalAxiosRequestConfig {
  Object.assign(config.headers, { ...DEFAULT_HEADERS, ...config.headers });
  return config;
};

/**
 * 智能设置 Content-Type
 * 根据数据类型自动选择合适的 Content-Type
 */
export function setContentType(config: InternalAxiosRequestConfig): InternalAxiosRequestConfig {
  // 检查是否已经设置了 Content-Type（考虑大小写变化）
  const hasContentType = config.headers['Content-Type'] || 
                        config.headers['content-type'] || 
                        config.headers['CONTENT-TYPE'];
  
  if (hasContentType) {
    return config;
  }

  // 根据数据类型自动设置 Content-Type
  if (config.data instanceof FormData) {
    // FormData 不设置 Content-Type，让浏览器自动设置 multipart/form-data 和 boundary
    // 这样可以确保正确的 boundary 参数
  } else if (config.data && typeof config.data === 'object') {
    // JSON 数据
    config.headers['Content-Type'] = 'application/json';
  } else if (typeof config.data === 'string') {
    // 字符串数据，可能是表单数据
    if (config.data.includes('=') && config.data.includes('&')) {
      config.headers['Content-Type'] = 'application/x-www-form-urlencoded';
    } else {
      config.headers['Content-Type'] = 'text/plain';
    }
  }

  return config;
};

/**
 * Add authentication headers if available
 * Reads token from localStorage and adds to request headers
 */
export function addAuthHeaders(config: InternalAxiosRequestConfig): InternalAxiosRequestConfig {
  // 从localStorage获取访问token
  const accessToken = localStorage.getItem(LOCAL_ACCESS_TOKEN);
  const accessTokenExpire = localStorage.getItem(LOCAL_ACCESS_TOKEN_EXPIRE);

  if (accessToken && accessTokenExpire) {
    const currentTime = Date.now();
    const expireTime = parseInt(accessTokenExpire);

    // 检查token是否过期
    if (currentTime < expireTime) {
      // 检查token是否已经包含Bearer前缀
      if (accessToken.startsWith('Bearer ')) {
        config.headers.Authorization = accessToken;
      } else {
        config.headers.Authorization = `Bearer ${accessToken}`;
      }
    } else {
      // Token已过期，清除localStorage
      localStorage.removeItem(LOCAL_ACCESS_TOKEN);
      localStorage.removeItem(LOCAL_ACCESS_TOKEN_EXPIRE);
    }
  }

  return config;
};


export function addSignatureHeaders(config: InternalAxiosRequestConfig): InternalAxiosRequestConfig {
  // 🔐 关键：为登录相关端点生成加密签名
  const needsSignature =
    config.url?.includes('/user/genSignNonce') ||
    config.url?.includes('/login');

  if (needsSignature) {
    // 根据请求方法生成签名数据
    const signData = config.method?.toLowerCase() === 'post'
      ? JSON.stringify(config.data || {})
      : getParamsSign(config.params || {});

    // 生成加密签名
    const signature = cipherTextBase64(signData);
    config.headers['X-VN-REQUEST-SIGN'] = signature;
  }
  return config;
};

/**
 * Add platform-specific headers
 */
export function addPlatformHeaders(config: InternalAxiosRequestConfig): InternalAxiosRequestConfig {
  const env = getEnvironment();
  config.headers['X-Platform'] = env.platform;
  config.headers['X-Environment'] = env.name;
  // Note: User-Agent header cannot be set manually in browsers for security reasons
  // The browser will automatically send the correct User-Agent header
  return config;
};

/**
 * Log outgoing requests (development only)
 */
export function logRequest(config: InternalAxiosRequestConfig): InternalAxiosRequestConfig {
  if (LOGGING_CONFIG.enabled && LOGGING_CONFIG.logRequests) {
    const method = config.method?.toUpperCase() || 'GET';
    const url = config.url || 'unknown';

    console.group(`🚀 API Request: ${method} ${url}`);
    console.log('Headers:', config.headers);

    if (config.data && typeof config.data === 'object') {
      const dataStr = JSON.stringify(config.data);
      if (dataStr.length <= LOGGING_CONFIG.maxBodyLength) {
        console.log('Body:', config.data);
      } else {
        console.log('Body:', `${dataStr.substring(0, LOGGING_CONFIG.maxBodyLength)}... (truncated)`);
      }
    } else if (config.data) {
      console.log('Body:', config.data);
    };

    if (config.params) {
      console.log('Params:', config.params);
    };

    console.groupEnd();
  }

  return config;
};

/**
 * Main request interceptor that combines all preprocessing
 */
export function requestInterceptor(config: InternalAxiosRequestConfig): InternalAxiosRequestConfig {
  // Apply all request transformations
  config = addDefaultHeaders(config);
  config = setContentType(config); // 智能设置 Content-Type
  config = addAuthHeaders(config);
  config = addSignatureHeaders(config);
  config = addPlatformHeaders(config);
  config = logRequest(config);

  return config;
};

/**
 * Handle request errors
 */
export function requestErrorHandler(error: any): Promise<never> {
  if (LOGGING_CONFIG.enabled && LOGGING_CONFIG.logErrors) {
    console.error('🚨 Request Error:', error);
  };

  return Promise.reject(error);
};
