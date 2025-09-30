import React from 'react';
import classNames from 'classnames';

import { ReactComponent as VideoDefaultIcon } from '@/assets/icons/navbar/mobile/default/video.svg';
import { ReactComponent as VideoActiveIcon } from '@/assets/icons/navbar/mobile/active/video.svg';

import { ReactComponent as ListDefaultIcon } from '@/assets/icons/navbar/mobile/default/list.svg';
import { ReactComponent as ListActiveIcon } from '@/assets/icons/navbar/mobile/active/list.svg';

import { ReactComponent as CreateDefaultIcon } from '@/assets/icons/navbar/mobile/default/create.svg';
import { ReactComponent as CreateActiveIcon } from '@/assets/icons/navbar/mobile/active/create.svg';

import { ReactComponent as TradeDefaultIcon } from '@/assets/icons/navbar/mobile/default/trade.svg';
import { ReactComponent as TradeActiveIcon } from '@/assets/icons/navbar/mobile/active/trade.svg';

import { ReactComponent as MeDefaultIcon } from '@/assets/icons/navbar/mobile/default/me.svg';
import { ReactComponent as MeActiveIcon } from '@/assets/icons/navbar/mobile/active/me.svg';
import { TAB_LIST } from '@/layouts/navbar';
import { useIntl } from '@umijs/max';

interface TabItem {
  id: string;
  label: string;
  icon: {
    default: React.FunctionComponent<React.SVGProps<SVGSVGElement> & {
      title?: string;
    }>;
    active: React.FunctionComponent<React.SVGProps<SVGSVGElement> & {
      title?: string;
    }>;
  };
  isActive?: boolean;
  onClick: () => void;
}

interface MobileNavbarProps {
  activeTab: string;
  onTabChange: (tabId: TAB_LIST) => void;
}

const MobileNavbar: React.FC<MobileNavbarProps> = ({ activeTab, onTabChange }) => {
  const intl = useIntl();

  const tabs: TabItem[] = [
    {
      id: 'video',
      label: intl.formatMessage({
        id: 'component.navbar.mobile.video',
        defaultMessage: 'Video'
      }),
      icon: {
        default: VideoDefaultIcon,
        active: VideoActiveIcon,
      },
      isActive: activeTab === 'video',
      onClick: () => onTabChange('video')
    },
    {
      id: 'list',
      label: intl.formatMessage({
        id: 'component.navbar.mobile.list',
        defaultMessage: 'List'
      }),
      icon: {
        default: ListDefaultIcon,
        active: ListActiveIcon,
      },
      isActive: activeTab === 'list',
      onClick: () => onTabChange('list')
    },
    {
      id: 'create',
      label: '',
      icon: {
        default: CreateDefaultIcon,
        active: CreateActiveIcon,
      },
      isActive: activeTab === 'create',
      onClick: () => onTabChange('create')
    },
    {
      id: 'trade',
      label: intl.formatMessage({
        id: 'component.navbar.mobile.trade',
        defaultMessage: 'Trade'
      }),
      icon: {
        default: TradeDefaultIcon,
        active: TradeActiveIcon,
      },
      isActive: activeTab === 'trade',
      onClick: () => onTabChange('trade')
    },
    {
      id: 'me',
      label: intl.formatMessage({
        id: 'component.navbar.mobile.me',
        defaultMessage: 'Me'
      }),
      icon: {
        default: MeDefaultIcon,
        active: MeActiveIcon,
      },
      isActive: activeTab === 'me',
      onClick: () => onTabChange('me')
    }
  ];

  return (
    <div className="relative z-50">
      {/* 背景 */}
      <div className="bg-black/90 backdrop-blur-md border-t border-gray-800">
        {/* Tab 導航 */}
        <div className="flex items-center justify-around px-4 pb-6 pt-3">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={tab.onClick}
              className={classNames(
                "flex flex-col items-center justify-center transition-all duration-200",
                {
                  // 創建按鈕特殊樣式
                  "relative": tab.id === 'create',
                  // 普通按鈕樣式
                  "min-w-[60px] py-2": tab.id !== 'create'
                }
              )}
            >
              {tab.id === 'create' ? (
                // 創建按鈕 - 圓形背景
                <div className="relative">
                  <div className="w-12 h-12 flex items-center justify-center">
                    {tab.isActive ? (
                      <tab.icon.active className="w-12 h-12" />
                    ) : (
                      <tab.icon.default className="w-12 h-12" />
                    )}
                  </div>
                </div>
              ) : (
                // 普通 tab 按鈕
                <>
                  <div className="mb-1">
                    {tab.isActive ? (
                      <tab.icon.active className="w-6 h-6" />
                    ) : (
                      <tab.icon.default className="w-6 h-6" />
                    )}
                  </div>
                  <span
                    className={classNames(
                      "text-xs font-medium transition-colors duration-200",
                      {
                        "text-white": tab.isActive,
                        "text-gray-500": !tab.isActive
                      }
                    )}
                  >
                    {tab.label}
                  </span>
                </>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default MobileNavbar;