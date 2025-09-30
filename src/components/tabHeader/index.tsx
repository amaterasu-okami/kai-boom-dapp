import React from 'react';
import classNames from 'classnames';

// Tab 項目的類型定義
export interface TabItem {
  key: string;
  label: string;
  badge?: {
    text: string;
    className?: string;
  };
}

// 左右側按鈕的類型定義
export interface HeaderButton {
  icon: React.ComponentType<{ className?: string }>;
  onClick?: () => void;
  className?: string;
  badge?: {
    text: string;
    className?: string;
  };
}

// TabHeader 組件的 Props
export interface TabHeaderProps {
  // 標籤配置
  tabs: TabItem[];
  activeTab: string;
  onTabChange: (key: string) => void;

  // 左側按鈕（可選）
  leftButton?: HeaderButton;

  // 右側按鈕（可選）
  rightButton?: HeaderButton;

  // 樣式相關
  className?: string;
  background?: 'transparent' | 'blur' | 'solid';

  // 激活狀態的指示器顏色
  activeIndicatorColor?: string;

  // 是否顯示頂部安全區域
  showSafeArea?: boolean;

  // 是否固定在頂部
  fixed?: boolean;

  // 自定義 z-index
  zIndex?: number;

  // 是否顯示黑色遮罩漸變（通常用於透明背景時）
  showOverlay?: boolean;
}

const TabHeader: React.FC<TabHeaderProps> = ({
  tabs,
  activeTab,
  onTabChange,
  leftButton,
  rightButton,
  className,
  background = 'transparent',
  activeIndicatorColor = '#8B00FF',
  showSafeArea = true,
  fixed = true,
  zIndex = 50,
  showOverlay = false,
}) => {
  // 根據背景類型設置樣式
  const getBackgroundClass = () => {
    switch (background) {
      case 'blur':
        return 'bg-black/90 backdrop-blur-sm';
      case 'solid':
        return 'bg-black';
      case 'transparent':
      default:
        return 'bg-transparent';
    }
  };

  // 渲染按鈕
  const renderButton = (button: HeaderButton, side: 'left' | 'right') => (
    <button
      onClick={button.onClick}
      className={classNames(
        'relative p-2 rounded-full transition-all duration-200',
        'hover:bg-white/10 active:scale-95',
        // 透明背景時調整按鈕樣式
        background === 'transparent' ? 'backdrop-blur-none' : 'backdrop-blur-sm',
        button.className
      )}
      style={{
        boxShadow: background === 'transparent' ? 'none' : '0.95px 0.95px 0.95px 0px #00000040'
      }}
    >
      <button.icon className="w-6 h-6 text-[#ffffff]" />

      {/* 按鈕徽章 */}
      {button.badge && (
        <span
          className={classNames(
            'absolute -top-1 -right-1 px-1.5 py-0.5 text-xs font-medium rounded-full',
            'min-w-[16px] h-4 flex items-center justify-center',
            button.badge.className || 'bg-red-500 text-white'
          )}
        >
          {button.badge.text}
        </span>
      )}
    </button>
  );

  // 渲染標籤
  const renderTab = (tab: TabItem) => (
    <button
      key={tab.key}
      onClick={() => onTabChange(tab.key)}
      className={classNames(
        'relative text-lg font-medium transition-colors duration-200',
        'flex items-center gap-2',
        {
          'text-white': activeTab === tab.key,
          'text-gray-400 hover:text-gray-300': activeTab !== tab.key,
        }
      )}
    >
      {tab.label}

      {/* 激活狀態指示器 */}
      {activeTab === tab.key && (
        <div
          className="absolute -bottom-1 left-0 right-0 h-1 rounded-full transition-all duration-200"
          style={{ backgroundColor: activeIndicatorColor }}
        />
      )}

      {/* 標籤徽章 */}
      {tab.badge && (
        <span
          className={classNames(
            'absolute -top-1 -right-2 px-1.5 py-0.5 text-xs font-normal rounded-full',
            'min-w-[16px] h-4 flex items-center justify-center',
            tab.badge.className || 'bg-red-500 text-white'
          )}
        >
          {tab.badge.text}
        </span>
      )}
    </button>
  );

  return (
    <header
      className={classNames(
        'flex w-full',
        // 固定定位相關樣式
        {
          'fixed top-0 left-0 right-0': fixed,
          'flex-shrink-0': !fixed,
          'pt-safe': showSafeArea,
        },
        getBackgroundClass(),
        className
      )}
      style={{ zIndex }}
    >
      {/* 黑色遮罩漸變層 - 在背景透明且需要遮罩時顯示 */}
      {showOverlay && background === 'transparent' && (
        <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/40 to-transparent pointer-events-none" />
      )}

      {/* Header 內容層 */}
      <div className="relative flex items-center justify-between px-4 py-3 w-full">
        {/* 左側按鈕區域 */}
        <div className="flex items-center">
          {leftButton ? (
            renderButton(leftButton, 'left')
          ) : (
            <div className="w-10 h-10" /> // 佔位符，保持佈局平衡
          )}
        </div>

        {/* 中間標籤區域 */}
        <div className="flex items-center gap-6">
          {tabs.map(renderTab)}
        </div>

        {/* 右側按鈕區域 */}
        <div className="flex items-center">
          {rightButton ? (
            renderButton(rightButton, 'right')
          ) : (
            <div className="w-10 h-10" /> // 佔位符，保持佈局平衡
          )}
        </div>
      </div>
    </header>
  );
};

export default TabHeader;