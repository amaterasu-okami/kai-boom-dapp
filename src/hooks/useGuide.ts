import { useOnboarding } from '@/contexts/onboardingProvider';

/**
 * 引导相关的便捷Hook
 * 提供引导状态管理和控制功能
 */
export const useGuide = () => {
  const {
    isOnboardingCompleted,
    skipOnboarding,
    resetOnboarding,
    currentStep,
    totalSteps,
  } = useOnboarding();

  return {
    /**
     * 是否已完成引导
     */
    isCompleted: isOnboardingCompleted,

    /**
     * 跳过引导
     */
    skip: skipOnboarding,

    /**
     * 重置引导状态（用于测试或重新显示引导）
     */
    reset: resetOnboarding,

    /**
     * 当前引导步骤
     */
    currentStep,

    /**
     * 总引导步骤数
     */
    totalSteps,

    /**
     * 引导进度（百分比）
     */
    progress: totalSteps > 0 ? (currentStep + 1) / totalSteps * 100 : 0,
  };
};

export default useGuide;
