import React, { useState } from 'react';
import { history, useIntl, useModel } from '@umijs/max';
import { getLocale } from 'umi';
import { NavBar } from '@/layouts/navbar';
import PageHeader from '@/components/pageHeader';
import { Switch } from 'antd';
import classNames from 'classnames';
import { MdArrowBackIos } from 'react-icons/md';
import LanguageModal from '@/components/languageModal';
import {
  MdLanguage,
  MdDescription,
  MdPrivacyTip,
  MdRefresh,
  MdExitToApp,
  MdDeleteForever
} from 'react-icons/md';
import { FaInstagram, FaXTwitter } from 'react-icons/fa6';
import { SiTelegram } from 'react-icons/si';
import { DEBUG } from '@/constants/env';

// 設置項目類型
interface SettingItem {
  id: string;
  title: string;
  type: 'toggle' | 'navigation' | 'action' | 'danger';
  icon?: React.ComponentType<any>;
  value?: boolean;
  rightText?: string;
  bgColor?: string;
  textColor?: string;
  iconColor?: string;
  onClick?: () => void;
}

const SettingPage: React.FC = () => {
  const { cleanAccessToken } = useModel("effects.account");

  const [notificationEnabled, setNotificationEnabled] = useState<boolean>(true);
  const [languageModalOpen, setLanguageModalOpen] = useState(false);

  const intl = useIntl();

  const handleGoBack = () => {
    window.history.back();
  };

  // Get current locale display text
  const getCurrentLocaleShortText = () => {
    const currentLocale = getLocale() || 'en-US';
    switch (currentLocale) {
      case 'zh-CN':
        return '中文';
      case 'en-US':
      default:
        return 'EN';
    }
  };

  const handleLanguageClose = () => {
    setLanguageModalOpen(false)
  }

  const handleLanguageClick = () => {
    // Open language selection modal
    setLanguageModalOpen(true);
  };


  const handleTermsClick = () => {
    history.push('/me/setting/tos');
  };

  const handlePrivacyClick = () => {
    history.push('/me/setting/privacy');
  };

  const handleResetTutorial = () => {
    console.log('重置教程');
    // 處理重置教程邏輯
  };

  const handleLogout = () => {
    DEBUG && console.log('登出');
    cleanAccessToken();
    history.push('/');
  };

  const handleDeleteAccount = () => {
    console.log('刪除賬戶');
    // 處理刪除賬戶邏輯
  };

  const settingItems: SettingItem[] = [
    {
      id: 'notification',
      title: intl.formatMessage({
        id: 'page.setting.notification',
        defaultMessage: 'Notifications'
      }),
      type: 'toggle',
      value: notificationEnabled,
      bgColor: 'bg-gray-700',
      textColor: 'text-white',
      onClick: () => setNotificationEnabled(!notificationEnabled)
    },
    {
      id: 'language',
      title: intl.formatMessage({
        id: 'page.setting.language',
        defaultMessage: 'Language'
      }),
      type: 'navigation',
      icon: MdLanguage,
      rightText: getCurrentLocaleShortText(),
      bgColor: 'bg-gray-700',
      textColor: 'text-white',
      onClick: handleLanguageClick
    },
    {
      id: 'terms',
      title: intl.formatMessage({
        id: 'page.setting.terms',
        defaultMessage: 'Terms and Conditions'
      }),
      type: 'navigation',
      icon: MdDescription,
      bgColor: 'bg-gray-700',
      textColor: 'text-white',
      onClick: handleTermsClick
    },
    {
      id: 'privacy',
      title: intl.formatMessage({
        id: 'page.setting.privacy',
        defaultMessage: 'Privacy Policy'
      }),
      type: 'navigation',
      icon: MdPrivacyTip,
      bgColor: 'bg-gray-700',
      textColor: 'text-white',
      onClick: handlePrivacyClick
    },
    {
      id: 'reset',
      title: intl.formatMessage({
        id: 'page.setting.resetTutorial',
        defaultMessage: 'Reset Tutorial'
      }),
      type: 'action',
      icon: MdRefresh,
      bgColor: 'bg-amber-900',
      textColor: 'text-amber-200',
      iconColor: 'text-red-500',
      onClick: handleResetTutorial
    },
    {
      id: 'logout',
      title: intl.formatMessage({
        id: 'page.setting.logout',
        defaultMessage: 'Logout'
      }),
      type: 'danger',
      icon: MdExitToApp,
      bgColor: 'bg-red-900/50',
      textColor: 'text-red-400',
      iconColor: 'text-red-500',
      onClick: handleLogout
    },
    {
      id: 'delete',
      title: intl.formatMessage({
        id: 'page.setting.deleteAccount',
        defaultMessage: 'Delete Account'
      }),
      type: 'danger',
      icon: MdDeleteForever,
      bgColor: 'bg-red-900/70',
      textColor: 'text-red-400',
      iconColor: 'text-red-500',
      onClick: handleDeleteAccount
    }
  ];

  const socialLinks = [
    {
      icon: FaInstagram,
      url: 'https://instagram.com',
      color: 'text-pink-500'
    },
    {
      icon: FaXTwitter,
      url: 'https://x.com',
      color: 'text-black-400'
    },
    {
      icon: SiTelegram,
      url: 'https://telegram.org',
      color: 'text-blue-500'
    }
  ];

  return (
    <NavBar>
      <div className="h-full bg-black text-white">
        {/* 頁面頭部 */}
        <PageHeader
          title={{
            title: intl.formatMessage({
              id: 'page.setting.title',
              defaultMessage: 'Settings'
            }),
            leftIcon: {
              asset: MdArrowBackIos,
              onClick: handleGoBack,
              size: 20
            }
          }}
          className="border-b border-gray-800/50"
        />

        {/* 設置內容 */}
        <div className="flex-1 overflow-y-auto px-6 py-8">
          {/* 設置項目列表 */}
          <div className="space-y-4 mb-16">
            {settingItems.map((item) => (
              <div
                key={item.id}
                className={classNames(
                  "flex items-center justify-between px-6 py-4 rounded-2xl transition-all duration-200 cursor-pointer",
                  item.bgColor,
                  "hover:brightness-110 active:scale-98"
                )}
                onClick={item.onClick}
              >
                {/* 左側內容 */}
                <div className="flex items-center space-x-4">
                  {item.icon && (
                    <item.icon
                      className={classNames(
                        "text-xl",
                        item.iconColor || item.textColor
                      )}
                    />
                  )}
                  <span className={classNames("font-medium text-lg", item.textColor)}>
                    {item.title}
                  </span>
                </div>

                {/* 右側內容 */}
                <div className="flex items-center">
                  {item.type === 'toggle' && (
                    <Switch
                      checked={item.value}
                      onChange={() => item.onClick?.()}
                      className="bg-gray-600"
                    />
                  )}

                  {item.type === 'navigation' && item.rightText && (
                    <div className="flex items-center space-x-3">
                      <span className={classNames(
                        "px-3 py-1 border border-gray-500 rounded-md text-sm font-medium",
                        item.textColor
                      )}>
                        {item.rightText}
                      </span>
                      <svg
                        className={classNames("w-5 h-5", item.textColor)}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </div>
                  )}

                  {(item.type === 'navigation' && !item.rightText) && (
                    <svg
                      className={classNames("w-5 h-5", item.textColor)}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  )}

                  {(item.type === 'action' || item.type === 'danger') && item.icon && (
                    <item.icon
                      className={classNames(
                        "text-xl",
                        item.iconColor || item.textColor
                      )}
                    />
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* 社交媒體鏈接 */}
          <div className="flex justify-center space-x-6">
            {socialLinks.map((social, index) => (
              <a
                key={index}
                href={social.url}
                target="_blank"
                rel="noopener noreferrer"
                className="w-14 h-14 bg-gray-800 rounded-full flex items-center justify-center hover:bg-gray-700 transition-colors duration-200"
              >
                <social.icon className={classNames("text-xl", social.color)} />
              </a>
            ))}
          </div>
        </div>
      </div>
      <LanguageModal open={languageModalOpen} onClose={handleLanguageClose} />
    </NavBar>
  );
};

export default SettingPage;