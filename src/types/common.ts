import { ReactNode } from 'react';

// 通用基礎類型
export interface BaseEntity {
  id: string;
  createdAt: string;
  updatedAt: string;
}

// API 響應類型
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  code?: number;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// 組件通用 Props
export interface ComponentBaseProps {
  className?: string;
  children?: ReactNode;
}

// 按鈕相關類型
export interface ButtonProps extends ComponentBaseProps {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  onClick?: () => void;
}

// 輸入框相關類型
export interface InputProps extends ComponentBaseProps {
  value?: string;
  placeholder?: string;
  disabled?: boolean;
  error?: string;
  onChange?: (value: string) => void;
}

// 模態框相關類型
export interface ModalProps extends ComponentBaseProps {
  visible: boolean;
  title?: string;
  onClose: () => void;
  onConfirm?: () => void;
  confirmText?: string;
  cancelText?: string;
}

// 表單相關類型
export interface FormField {
  name: string;
  label: string;
  type: 'text' | 'email' | 'password' | 'number' | 'textarea' | 'select';
  required?: boolean;
  validation?: RegExp;
  options?: Array<{ label: string; value: string }>;
}

export interface FormData {
  [key: string]: string | number | boolean;
}

// 錯誤處理類型
export interface AppError {
  code: string;
  message: string;
  details?: any;
  timestamp: number;
}

// 性能監控類型
export interface PerformanceMetrics {
  loadTime: number;
  renderTime: number;
  interactionTime: number;
  memoryUsage: number;
}

// 網絡狀態類型
export interface NetworkStatus {
  isOnline: boolean;
  connectionType: 'wifi' | '4g' | '3g' | '2g' | 'unknown';
  effectiveSpeed: number; // Mbps
  latency: number; // ms
}

// 用戶偏好設置類型
export interface UserPreferences {
  language: string;
  theme: 'light' | 'dark' | 'auto';
  notifications: {
    push: boolean;
    email: boolean;
    inApp: boolean;
  };
  privacy: {
    analytics: boolean;
    cookies: boolean;
  };
}

// 媒體文件類型
export interface MediaFile {
  id: string;
  name: string;
  type: 'image' | 'video' | 'audio';
  url: string;
  size: number;
  duration?: number; // 對於視頻和音頻
  dimensions?: {
    width: number;
    height: number;
  }; // 對於圖片和視頻
}

// 緩存相關類型
export interface CacheItem<T> {
  data: T;
  timestamp: number;
  expiry: number;
}

export interface CacheOptions {
  maxAge?: number; // 毫秒
  maxSize?: number; // 最大緩存項目數
}

// 事件處理類型
export type EventHandler<T = any> = (data: T) => void;

export interface EventEmitter {
  on<T>(event: string, handler: EventHandler<T>): void;
  off<T>(event: string, handler: EventHandler<T>): void;
  emit<T>(event: string, data: T): void;
}

// 狀態管理類型
export interface StoreAction<T = any> {
  type: string;
  payload?: T;
}

export interface StoreState {
  loading: boolean;
  error: AppError | null;
  [key: string]: any;
}
