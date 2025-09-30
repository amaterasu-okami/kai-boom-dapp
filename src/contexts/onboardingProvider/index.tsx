import React, { useState, useCallback, useEffect, useRef, createContext, useContext } from 'react';
import { useIntl } from '@umijs/max';
import classNames from 'classnames';
import OnboardingManager from './utils';

// 引导步骤数据配置
const getOnboardingData = (intl: any) => [
  {
    id: 'first',
    image: require('@/assets/guide/first.png'),
    showLogo: true,
  },
  {
    id: 'A',
    image: require('@/assets/guide/A.png'),
    title: intl.formatMessage({
      id: 'context.onboardingProvider.A.title',
      defaultMessage: 'Welcome to {highlight}',
    }, {
      highlight: (
        <span className="bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent">
          {intl.formatMessage({
            id: 'context.onboardingProvider.A.highlight',
            defaultMessage: 'Boom'
          })}
        </span>
      )
    }),
    subtitle: intl.formatMessage({
      id: 'context.onboardingProvider.A.subtitle',
      defaultMessage: 'This is your home to experience all things video memecoin!',
    }),
  },
  {
    id: 'B',
    image: require('@/assets/guide/B.png'),
    title: intl.formatMessage({
      id: 'context.onboardingProvider.B.title',
      defaultMessage: 'Slide your video and {highlight} {continue}',
    }, {
      highlight: (
        <span className="bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent">
          {intl.formatMessage({
            id: 'context.onboardingProvider.B.highlight',
            defaultMessage: 'enjoy'
          })}
        </span>
      ),
      continue: intl.formatMessage({
        id: 'context.onboardingProvider.B.continue',
        defaultMessage: 'buying and selling',
      })
    }),
    subtitle: intl.formatMessage({
      id: 'context.onboardingProvider.B.subtitle',
      defaultMessage: 'Get the chance to buy and sell tokens just by sliding your streaming video!',
    }),
  },
  {
    id: 'C',
    image: require('@/assets/guide/C.png'),
    title: intl.formatMessage({
      id: 'context.onboardingProvider.C.title',
      defaultMessage: 'Trade {highlight}',
    }, {
      highlight: (
        <span className="bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent">
          {intl.formatMessage({
            id: 'context.onboardingProvider.C.highlight',
            defaultMessage: 'as you go'
          })}
        </span>
      )
    }),
    subtitle: intl.formatMessage({
      id: 'context.onboardingProvider.C.subtitle',
      defaultMessage: 'Discover, search and check Solana memecoin. easy to use!',
    }),
  },
  {
    id: 'D',
    image: require('@/assets/guide/D.png'),
    title: intl.formatMessage({
      id: 'context.onboardingProvider.D.title',
      defaultMessage: '{highlight} {continue}',
    }, {
      highlight: (
        <span className="bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent">
          {intl.formatMessage({
            id: 'context.onboardingProvider.D.highlight',
            defaultMessage: 'Easy'
          })}
        </span>
      ),
      continue: intl.formatMessage({
        id: 'context.onboardingProvider.D.continue',
        defaultMessage: 'Recharge and Withdrawal',
      })
    }),
    subtitle: intl.formatMessage({
      id: 'context.onboardingProvider.D.subtitle',
      defaultMessage: 'Easily recharge and withdraw funds!',
    }),
    isGetStarted: true,
  },
];

interface OnboardingContextValue {
  isOnboardingCompleted: boolean;
  skipOnboarding: () => void;
  resetOnboarding: () => void;
  currentStep: number;
  totalSteps: number;
}

interface OnboardingSlide {
  id: string;
  image: string;
  title?: string;
  subtitle: string;
  showLogo?: boolean;
  isGetStarted?: boolean;
}

const OnboardingContext = createContext<OnboardingContextValue>({
  isOnboardingCompleted: true,
  skipOnboarding: () => { },
  resetOnboarding: () => { },
  currentStep: 0,
  totalSteps: 0,
});

export const useOnboarding = () => useContext(OnboardingContext);

interface OnboardingProviderProps {
  children: React.ReactNode;
}

export const OnboardingProvider: React.FC<OnboardingProviderProps> = ({ children }) => {
  const [isOnboardingCompleted, setIsOnboardingCompleted] = useState<boolean>(false);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [isTransitioning, setIsTransitioning] = useState<boolean>(false);

  const intl = useIntl();
  const containerRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef<number>(0);
  const touchEndX = useRef<number>(0);

  const onboardingData = getOnboardingData(intl);
  const currentSlide = onboardingData[currentIndex];
  const isLastSlide = currentIndex === onboardingData.length - 1;

  // 初始化时检查引导状态
  useEffect(() => {
    const completed = OnboardingManager.isCompleted();
    setIsOnboardingCompleted(completed);
  }, []);

  // 完成引导
  const completeOnboarding = useCallback(() => {
    OnboardingManager.setCompleted();
    setIsOnboardingCompleted(true);
  }, []);

  // 跳过引导
  const skipOnboarding = useCallback(() => {
    completeOnboarding();
  }, [completeOnboarding]);

  // 重置引导（用于测试或重新显示）
  const resetOnboarding = useCallback(() => {
    OnboardingManager.reset();
    setIsOnboardingCompleted(false);
    setCurrentIndex(0);
  }, []);

  // 处理下一步
  const handleNext = useCallback(() => {
    if (isTransitioning) return;

    if (isLastSlide) {
      completeOnboarding();
    } else {
      setIsTransitioning(true);
      setTimeout(() => {
        setCurrentIndex(prev => prev + 1);
        setIsTransitioning(false);
      }, 150);
    }
  }, [currentIndex, isLastSlide, isTransitioning, completeOnboarding]);

  // 处理触摸事件
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  }, []);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    touchEndX.current = e.touches[0].clientX;
  }, []);

  const handleTouchEnd = useCallback(() => {
    if (!touchStartX.current || !touchEndX.current) return;

    const distance = touchStartX.current - touchEndX.current;
    const isLeftSwipe = distance > 50;
    const isRightSwipe = distance < -50;

    if (isLeftSwipe && currentIndex < onboardingData.length - 1) {
      handleNext();
    } else if (isRightSwipe && currentIndex > 0) {
      setIsTransitioning(true);
      setTimeout(() => {
        setCurrentIndex(prev => prev - 1);
        setIsTransitioning(false);
      }, 150);
    }
  }, [currentIndex, onboardingData.length, handleNext]);

  // 处理指示器点击
  const handleDotClick = useCallback((index: number) => {
    if (isTransitioning || index === currentIndex) return;

    setIsTransitioning(true);
    setTimeout(() => {
      setCurrentIndex(index);
      setIsTransitioning(false);
    }, 150);
  }, [currentIndex, isTransitioning]);

  // 键盘导航支持
  useEffect(() => {
    if (isOnboardingCompleted) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (isTransitioning) return;

      switch (event.key) {
        case 'ArrowRight':
        case ' ':
          event.preventDefault();
          handleNext();
          break;
        case 'ArrowLeft':
          event.preventDefault();
          if (currentIndex > 0) {
            setIsTransitioning(true);
            setTimeout(() => {
              setCurrentIndex(prev => prev - 1);
              setIsTransitioning(false);
            }, 150);
          }
          break;
        case 'Escape':
          skipOnboarding();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, isTransitioning, handleNext, skipOnboarding, isOnboardingCompleted]);

  // 渲染标题内容
  const renderTitle = () => {
    const { title } = currentSlide;

    if (!title) return null;

    return (
      <h1 className="text-3xl font-bold text-white leading-tight mb-0">
        {title}
      </h1>
    );
  };

  // 渲染引导界面
  const renderOnboarding = () => (
    <div
      className="fixed inset-0 z-50 bg-black overflow-hidden flex flex-col"
      ref={containerRef}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* 进度条 */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-white/10 z-30">
        <div
          className="h-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all duration-300 ease-out"
          style={{ width: `${((currentIndex + 1) / onboardingData.length) * 100}%` }}
        />
      </div>

      {/* 主要内容区域 */}
      <div className="flex-1 relative">
        {/* 背景图片 */}
        <div
          className={classNames(
            "absolute inset-0 flex items-center justify-center cursor-pointer transition-all duration-300",
            {
              'opacity-70 scale-95': isTransitioning,
            }
          )}
          onClick={handleNext}
        >
          <img
            src={currentSlide.image}
            alt={currentSlide.title || 'Onboarding'}
            className="w-full h-full object-cover"
          />
        </div>

        {/* 文字内容覆盖层 - 仅在有title时显示 */}
        {currentSlide.title && (
          <div className="absolute inset-0 flex flex-col justify-end pb-32 pointer-events-none">
            {/* 黑色渐变遮罩 */}
            <div className="absolute inset-x-0 bottom-0 h-80 bg-gradient-to-t from-black/80 via-black/40 to-transparent pointer-events-none" />

            <div className={classNames(
              "text-center max-w-sm mx-auto transition-all duration-300 px-6 relative z-10",
              {
                'opacity-50 translate-y-2': isTransitioning
              }
            )}>
              {renderTitle()}
              <p className="text-white/80 text-base leading-relaxed mt-4">
                {currentSlide.subtitle}
              </p>

              {/* 最后一页显示立即进入按钮 */}
              {currentSlide.isGetStarted && (
                <button
                  className="mt-8 px-8 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold rounded-full 
                           hover:from-purple-600 hover:to-pink-600 active:scale-95 
                           transition-all duration-200 pointer-events-auto shadow-lg"
                  onClick={completeOnboarding}
                >
                  {intl.formatMessage({
                    id: 'context.onboardingProvider.D.getStarted',
                    defaultMessage: 'Get Started'
                  })}
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* 底部控制区域 */}
      <div className="absolute bottom-16 left-0 right-0 flex items-center justify-center w-full pt-6 px-6 z-10">
        {/* 指示器 */}
        <div className="flex justify-center gap-2">
          {onboardingData.map((_, index: number) => (
            <button
              key={index}
              className={classNames(
                "h-2 rounded-full transition-all duration-300 border-none outline-none",
                {
                  'w-6 bg-purple-500': index === currentIndex,
                  'w-2 bg-white/30 hover:bg-white/50': index !== currentIndex,
                }
              )}
              onClick={() => handleDotClick(index)}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      </div>
    </div>
  );

  const contextValue: OnboardingContextValue = {
    isOnboardingCompleted,
    skipOnboarding,
    resetOnboarding,
    currentStep: currentIndex,
    totalSteps: onboardingData.length,
  };

  return (
    <OnboardingContext.Provider value={contextValue}>
      {/* 如果引导未完成，显示引导界面 */}
      {!isOnboardingCompleted && renderOnboarding()}
      {/* 引导完成后显示子组件 */}
      {isOnboardingCompleted && children}
    </OnboardingContext.Provider>
  );
};

export default OnboardingProvider;
