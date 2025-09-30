export declare namespace CoreTypes {
  /**
 * Core API types and interfaces
 * Shared across all API services
 */

  interface APIResponse<T = any> {
    data: T;
    success?: boolean;
    message?: string;
    code?: string | number;
  }

  interface PaginatedResponse<T = any> {
    data: {
      list: T[];
      pageNum: number;
      pageSize: number;
      total: number;
      maxPage: number;
    };
    success?: boolean;
    message?: string;
  }

  interface APIError {
    message: string;
    status?: number;
    code?: string;
    response?: any;
  }

  interface RequestConfig {
    timeout?: number;
    retries?: number;
    headers?: Record<string, string>;
    baseURL?: string;
  }

  interface Environment {
    name: 'development' | 'production' | 'test';
    platform: 'web' | 'mobile';
    isSSR: boolean;
  }


  type HTTPMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

  interface LogLevel {
    ERROR: 'error';
    WARN: 'warn';
    INFO: 'info';
    DEBUG: 'debug';
  }

  // 文件上传相关类型
  interface PresignUrlVO {
    /** 传入文件名 */
    fileName?: string;
    /** 临时url */
    tmpUrl?: string;
    /** 临时文件名（相对路径） */
    tmpFileName?: string;
    /** 最终url */
    realUrl?: string;
    /** 最终文件名（相对路径） */
    realFileName?: string;
    /** 预签url（上传需要使用PUT请求） */
    signPutUrl?: string;
  }

  interface FileUploadResponse {
    code?: number;
    total?: number;
    message?: string;
    data?: PresignUrlVO;
    success?: boolean;
  }
}