/**
 * 启动页状态管理工具
 */

import { ONBOARDING_COMPLETED } from "@/constants/stroage";

export class OnboardingManager {
  /**
   * 检查用户是否已完成启动引导
   */
  static isCompleted(): boolean {
    return localStorage.getItem(ONBOARDING_COMPLETED) === 'true';
  }

  /**
   * 标记启动引导为已完成
   */
  static setCompleted(): void {
    localStorage.setItem(ONBOARDING_COMPLETED, 'true');
  }

  /**
   * 重置启动引导状态（用于测试或重新显示引导）
   */
  static reset(): void {
    localStorage.removeItem(ONBOARDING_COMPLETED);
  }

  /**
   * 获取完成后的默认跳转路径
   */
  static getDefaultRedirectPath(): string {
    return '/video';
  }
}

export default OnboardingManager;
