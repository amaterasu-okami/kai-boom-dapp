import React from 'react';
import classNames from 'classnames';

type PageHeaderProps = {
  title: {
    title: string;
    leftIcon?: {
      asset: React.FunctionComponent<React.SVGProps<SVGSVGElement> & {
        title?: string;
      }>;
      onClick?: () => void;
      size?: number;
      className?: string;
    };
    rightIcon?: {
      asset: React.FunctionComponent<React.SVGProps<SVGSVGElement> & {
        title?: string;
      }>;
      onClick?: () => void;
      size?: number;
      className?: string;
    };
  };
  action?: {
    items: {
      label?: string;
      onClick?: () => void;
      icon?: React.FunctionComponent<React.SVGProps<SVGSVGElement> & {
        title?: string;
      }>;
      iconSize?: number;
      className?: string;
    }[];
  };
  className?: string;
  backgroundColor?: string;
  showSafeArea?: boolean;
  fixed?: boolean;
  zIndex?: number;
  showOverlay?: boolean;
};

const PageHeader: React.FC<PageHeaderProps> = (props) => {
  return (
    <div
      className={classNames(
        "flex items-center justify-between w-full px-8 py-6",
        "z-40",
        // 固定定位相關樣式
        {
          'fixed top-0 left-0 right-0': props.fixed,
          'flex-shrink-0 bg-black/90': !props.fixed,
          'pt-safe': props.showSafeArea,
        },
        props.className
      )}
      style={{
        backgroundColor: props.backgroundColor,
        zIndex: props.zIndex,
      }}
    >
      {/* 黑色遮罩漸變層 - 在背景透明且需要遮罩時顯示 */}
      {props.showOverlay && props.backgroundColor === 'transparent' && (
        <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/40 to-transparent pointer-events-none" />
      )}

      {/* 主要內容區域 */}
      <div className="flex items-center justify-between w-full z-10">
        {/* 左側區域 */}
        <div className="flex items-center space-x-3">
          {/* 左側圖標 */}
          {props.title.leftIcon && (
            <button
              onClick={props.title.leftIcon.onClick}
              className={classNames(
                "flex items-center justify-center w-8 h-8 rounded-full",
                "hover:bg-gray-800/50 active:bg-gray-700/50",
                "transition-colors duration-200",
                props.title.leftIcon.className
              )}
            >
              <props.title.leftIcon.asset
                className="text-white"
                style={{
                  width: props.title.leftIcon.size || 20,
                  height: props.title.leftIcon.size || 20
                }}
              />
            </button>
          )}

          {/* 標題 */}
          <div className="text-white text-2xl font-bold">
            {props.title.title}
          </div>
        </div>

        {/* 右側區域 */}
        <div className="flex items-center space-x-2">
          {/* 操作按鈕 */}
          {props.action?.items.map((item, index) => (
            <button
              key={index}
              onClick={item.onClick}
              className={classNames(
                "flex items-center justify-center space-x-2 px-3 py-2 rounded-full",
                "hover:bg-gray-800/50 active:bg-gray-700/50",
                "transition-colors duration-200",
                item.className
              )}
            >
              {item.icon && (
                <item.icon
                  className="text-white"
                  style={{
                    width: item.iconSize || 20,
                    height: item.iconSize || 20,
                  }}
                />
              )}
              {item.label && (
                <span className="text-white text-sm font-medium">
                  {item.label}
                </span>
              )}
            </button>
          ))}

          {/* 右側圖標 */}
          {props.title.rightIcon && (
            <button
              onClick={props.title.rightIcon.onClick}
              className={classNames(
                "flex items-center justify-center w-10 h-10 rounded-full",
                "hover:bg-gray-800/50 active:bg-gray-700/50",
                "transition-colors duration-200",
                props.title.rightIcon.className
              )}
            >
              <props.title.rightIcon.asset
                className="text-white"
                style={{
                  width: props.title.rightIcon.size || 28,
                  height: props.title.rightIcon.size || 28,
                }}
              />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default PageHeader;