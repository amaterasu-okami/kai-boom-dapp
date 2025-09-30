import React from 'react';
import { message } from 'antd';
import { debugLog } from './debugUtils';
import { PWA_OFFLINE_PENDING_ACTIONS } from '@/constants/stroage';

export interface OfflineConfig {
  enableNotification?: boolean;
  autoSync?: boolean;
  maxRetries?: number;
  retryInterval?: number;
}

export interface OfflineAction {
  id: string;
  type: string;
  data: any;
  timestamp: number;
  retries: number;
}

class OfflineManager {
  private isOnline: boolean = navigator.onLine;
  private pendingActions: OfflineAction[] = [];
  private config: OfflineConfig;
  private syncInterval: number | null = null;

  constructor(config: OfflineConfig = {}) {
    this.config = {
      enableNotification: true,
      autoSync: true,
      maxRetries: 3,
      retryInterval: 30000, // 30 seconds
      ...config,
    };

    this.init();
  }

  private init(): void {
    this.loadPendingActions();
    this.setupEventListeners();

    if (this.config.autoSync) {
      this.startAutoSync();
    }
  }

  private setupEventListeners(): void {
    window.addEventListener('online', this.handleOnline.bind(this));
    window.addEventListener('offline', this.handleOffline.bind(this));

    // 監聽頁面卸載，保存待處理的操作
    window.addEventListener('beforeunload', () => {
      this.savePendingActions();
    });
  }

  private handleOnline(): void {
    this.isOnline = true;
    debugLog('🌐 [OFFLINE] 網絡已連接');

    if (this.config.enableNotification) {
      message.success('網絡已連接，正在同步數據...');
    }

    this.syncPendingActions();
  }

  private handleOffline(): void {
    this.isOnline = false;
    debugLog('🌐 [OFFLINE] 網絡已斷開');

    if (this.config.enableNotification) {
      message.warning('網絡已斷開，操作將在重新連接後同步');
    }
  }

  private startAutoSync(): void {
    if (this.syncInterval) {
      clearInterval(this.syncInterval);
    }

    this.syncInterval = window.setInterval(() => {
      if (this.isOnline && this.pendingActions.length > 0) {
        this.syncPendingActions();
      }
    }, this.config.retryInterval!);
  }

  private stopAutoSync(): void {
    if (this.syncInterval) {
      clearInterval(this.syncInterval);
      this.syncInterval = null;
    }
  }

  /**
   * 添加離線操作
   */
  addAction(type: string, data: any): string {
    const action: OfflineAction = {
      id: `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type,
      data,
      timestamp: Date.now(),
      retries: 0,
    };

    this.pendingActions.push(action);
    this.savePendingActions();

    debugLog(`🌐 [OFFLINE] 添加操作: ${type}`, action);

    // 如果在線，立即嘗試同步
    if (this.isOnline) {
      this.syncPendingActions();
    }

    return action.id;
  }

  /**
   * 同步待處理的操作
   */
  private async syncPendingActions(): Promise<void> {
    if (!this.isOnline || this.pendingActions.length === 0) {
      return;
    }

    debugLog(`🌐 [OFFLINE] 開始同步 ${this.pendingActions.length} 個操作`);

    const actionsToSync = [...this.pendingActions];
    const successfulActions: string[] = [];

    for (const action of actionsToSync) {
      try {
        await this.executeAction(action);
        successfulActions.push(action.id);
        debugLog(`🌐 [OFFLINE] 操作同步成功: ${action.type}`, action);
      } catch (error) {
        action.retries++;
        console.error(`🌐 [OFFLINE] 操作同步失敗: ${action.type}`, error);

        // 如果重試次數超過限制，移除該操作
        if (action.retries >= this.config.maxRetries!) {
          successfulActions.push(action.id);
          console.error(`🌐 [OFFLINE] 操作重試次數已達上限，已丟棄: ${action.type}`);

          if (this.config.enableNotification) {
            message.error(`操作同步失敗: ${action.type}`);
          }
        }
      }
    }

    // 移除已成功同步的操作
    this.pendingActions = this.pendingActions.filter(
      action => !successfulActions.includes(action.id)
    );

    this.savePendingActions();

    if (successfulActions.length > 0 && this.config.enableNotification) {
      message.success(`已同步 ${successfulActions.length} 個操作`);
    }
  }

  /**
   * 執行單個操作
   */
  private async executeAction(action: OfflineAction): Promise<void> {
    // 這裡可以根據不同的操作類型調用相應的 API
    switch (action.type) {
      case 'like_video':
        await this.likeVideo(action.data);
        break;
      case 'follow_user':
        await this.followUser(action.data);
        break;
      case 'create_comment':
        await this.createComment(action.data);
        break;
      case 'update_profile':
        await this.updateProfile(action.data);
        break;
      default:
        throw new Error(`未知的操作類型: ${action.type}`);
    }
  }

  // 示例操作方法，實際實現需要調用相應的 API
  private async likeVideo(data: any): Promise<void> {
    // 調用點讚 API
    const response = await fetch(`/api/videos/${data.videoId}/like`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
  }

  private async followUser(data: any): Promise<void> {
    // 調用關注 API
    const response = await fetch(`/api/users/${data.userId}/follow`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
  }

  private async createComment(data: any): Promise<void> {
    // 調用評論 API
    const response = await fetch('/api/comments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
  }

  private async updateProfile(data: any): Promise<void> {
    // 調用更新資料 API
    const response = await fetch('/api/user/profile', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
  }

  /**
   * 保存待處理的操作到本地存儲
   */
  private savePendingActions(): void {
    try {
      localStorage.setItem(PWA_OFFLINE_PENDING_ACTIONS, JSON.stringify(this.pendingActions));
    } catch (error) {
      console.error('🌐 [OFFLINE] 保存待處理操作失敗:', error);
    }
  }

  /**
   * 從本地存儲加載待處理的操作
   */
  private loadPendingActions(): void {
    try {
      const saved = localStorage.getItem(PWA_OFFLINE_PENDING_ACTIONS);
      if (saved) {
        this.pendingActions = JSON.parse(saved);
        debugLog(`🌐 [OFFLINE] 加載了 ${this.pendingActions.length} 個待處理操作`);
      }
    } catch (error) {
      console.error('🌐 [OFFLINE] 加載待處理操作失敗:', error);
      this.pendingActions = [];
    }
  }

  /**
   * 手動觸發同步
   */
  async sync(): Promise<void> {
    if (!this.isOnline) {
      if (this.config.enableNotification) {
        message.warning('當前離線，無法同步');
      }
      return;
    }

    await this.syncPendingActions();
  }

  /**
   * 清除所有待處理的操作
   */
  clearPendingActions(): void {
    this.pendingActions = [];
    this.savePendingActions();
    debugLog('🌐 [OFFLINE] 已清除所有待處理操作');
  }

  /**
   * 獲取當前網絡狀態
   */
  isOnlineStatus(): boolean {
    return this.isOnline;
  }

  /**
   * 獲取待處理操作數量
   */
  getPendingCount(): number {
    return this.pendingActions.length;
  }

  /**
   * 獲取待處理操作列表
   */
  getPendingActions(): OfflineAction[] {
    return [...this.pendingActions];
  }

  /**
   * 清理資源
   */
  cleanup(): void {
    this.stopAutoSync();
    this.savePendingActions();

    window.removeEventListener('online', this.handleOnline.bind(this));
    window.removeEventListener('offline', this.handleOffline.bind(this));
  }
}

// 創建全局實例
export const offlineManager = new OfflineManager();

// 提供便捷的操作方法
export const offlineActions = {
  likeVideo: (videoId: string, liked: boolean) => {
    return offlineManager.addAction('like_video', { videoId, liked });
  },

  followUser: (userId: string, followed: boolean) => {
    return offlineManager.addAction('follow_user', { userId, followed });
  },

  createComment: (videoId: string, content: string, parentId?: string) => {
    return offlineManager.addAction('create_comment', { videoId, content, parentId });
  },

  updateProfile: (profile: any) => {
    return offlineManager.addAction('update_profile', profile);
  },
};

// 檢測網絡狀態的 Hook
export const useOfflineStatus = () => {
  const [isOnline, setIsOnline] = React.useState(navigator.onLine);
  const [pendingCount, setPendingCount] = React.useState(offlineManager.getPendingCount());

  React.useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // 定期更新待處理操作數量
    const interval = setInterval(() => {
      setPendingCount(offlineManager.getPendingCount());
    }, 1000);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      clearInterval(interval);
    };
  }, []);

  return {
    isOnline,
    pendingCount,
    sync: () => offlineManager.sync(),
    clearPending: () => offlineManager.clearPendingActions(),
  };
};
