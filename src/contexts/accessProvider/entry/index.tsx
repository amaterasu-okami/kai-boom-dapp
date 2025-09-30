import React from 'react';
import WalletProvider from '@/contexts/walletProvider';
import { MdOutlineAccountBalanceWallet } from 'react-icons/md';
import BorderButton from '@/components/buttons/border';
import { ReactComponent as LogoIcon } from "@/assets/logo.svg";
import Background from '@/components/background';
import { useIntl } from '@umijs/max';
import { useAccess } from '../index';
import { PROJECT_NAME } from '@/constants/env';

const Entry: React.FC = () => {
  const intl = useIntl();
  const { handleWalletLogin, isLoggingIn, loginFailed, retryLogin } = useAccess();

  return (
    <div className="relative flex flex-col items-center justify-start h-screen w-full will-change-transform overflow-hidden">
      <Background />
      {/* 上半部分 - 空白區域 */}
      <div className="flex-1 w-full z-10" />

      {/* 下半部分 - Logo 和登錄按鈕 */}
      <div className="flex flex-col items-center justify-center gap-[var(--vn-gap)] w-full h-1/2 pb-6 z-10">
        <div className="flex flex-col items-center justify-center gap-[var(--vn-gap)] will-change-transform">
          <div className="flex flex-col items-center justify-start gap-[var(--vn-gap-mid)] w-full">
            <div className="flex flex-col items-center justify-center w-full">
              <LogoIcon
                className="w-72"
              />
            </div>
            <div className="text-[0.8rem] font-semibold leading-[130%] text-[var(--vn-text-color-secondary)]">
              {intl.formatMessage({
                id: 'context.accessProvider.tagline',
                defaultMessage: 'Turn Creativity into Crypto with {projectName}.'
              }, { projectName: PROJECT_NAME })}
            </div>
          </div>
          <div className="flex flex-col items-center justify-start gap-[var(--vn-gap)] w-full">
            <div className="flex flex-col items-center justify-center gap-[var(--vn-gap-min)] w-full">
              {/* 如果登录失败，显示重试按钮 */}
              {loginFailed ? (
                <div className="flex flex-col items-center justify-center gap-[var(--vn-gap-min)] w-full">
                  <div className="text-[0.75rem] text-[var(--vn-text-color-secondary)] text-center mb-2">
                    {intl.formatMessage({
                      id: 'context.accessProvider.loginFailed',
                      defaultMessage: 'Login failed. Please try again.',
                    })}
                  </div>
                  <BorderButton
                    block
                    className="p-[var(--vn-gap-min)] [&>span]:text-[0.75rem]"
                    icon={{
                      asset: MdOutlineAccountBalanceWallet,
                    }}
                    label={{
                      text: intl.formatMessage({
                        id: 'context.accessProvider.retryLogin',
                        defaultMessage: 'Retry Login',
                      }),
                    }}
                    loading={isLoggingIn}
                    onClick={() => {
                      retryLogin();
                      handleWalletLogin();
                    }}
                  />
                </div>
              ) : (
                /* 正常的登录流程 */
                <WalletProvider
                  buttonType='primary'
                  connectButton={{
                    text: intl.formatMessage({
                      id: 'context.accessProvider.loginInWithWallet',
                      defaultMessage: 'Log In With Wallet',
                    }),
                    icon: MdOutlineAccountBalanceWallet,
                  }}
                  manageButton={{
                    icon: MdOutlineAccountBalanceWallet,
                  }}
                  callback={handleWalletLogin}
                >
                  <BorderButton
                    block
                    className="p-[var(--vn-gap-min)] [&>span]:text-[0.75rem]"
                    icon={{
                      asset: MdOutlineAccountBalanceWallet,
                    }}
                    label={{
                      text: intl.formatMessage({
                        id: 'context.accessProvider.loginInWithWallet',
                        defaultMessage: 'Log In With Wallet',
                      }),
                    }}
                    loading={isLoggingIn}
                    onClick={handleWalletLogin}
                  />
                </WalletProvider>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 底部連結和版權資訊 */}
      <div className="flex flex-col items-center justify-end w-full pb-6 z-10 px-6">
        {/* 底部連結 */}
        <div className="flex flex-wrap items-center justify-center gap-4 mb-4">
          <a
            href="#"
            className="text-[var(--vn-text-color-secondary)] hover:text-[var(--vn-text-color-primary)] text-sm transition-colors duration-200"
          >
            {intl.formatMessage({
              id: 'context.accessProvider.about',
              defaultMessage: 'About',
            })}
          </a>
          <span className="text-[var(--vn-text-color-secondary)] text-xs">•</span>
          <a
            href="#"
            className="text-[var(--vn-text-color-secondary)] hover:text-[var(--vn-text-color-primary)] text-sm transition-colors duration-200"
          >
            {intl.formatMessage({
              id: 'context.accessProvider.privacy',
              defaultMessage: 'Privacy',
            })}
          </a>
          <span className="text-[var(--vn-text-color-secondary)] text-xs">•</span>
          <a
            href="#"
            className="text-[var(--vn-text-color-secondary)] hover:text-[var(--vn-text-color-primary)] text-sm transition-colors duration-200"
          >
            {intl.formatMessage({
              id: 'context.accessProvider.terms',
              defaultMessage: 'Terms',
            })}
          </a>
          <span className="text-[var(--vn-text-color-secondary)] text-xs">•</span>
          <a
            href="#"
            className="text-[var(--vn-text-color-secondary)] hover:text-[var(--vn-text-color-primary)] text-sm transition-colors duration-200"
          >
            {intl.formatMessage({
              id: 'context.accessProvider.help',
              defaultMessage: 'Help',
            })}
          </a>
          <span className="text-[var(--vn-text-color-secondary)] text-xs">•</span>
          <a
            href="#"
            className="text-[var(--vn-text-color-secondary)] hover:text-[var(--vn-text-color-primary)] text-sm transition-colors duration-200"
          >
            {intl.formatMessage({
              id: 'context.accessProvider.contact',
              defaultMessage: 'Contact',
            })}
          </a>
        </div>

        {/* 版權資訊 */}
        <div className="text-center">
          <p className="text-[var(--vn-text-color-secondary)] text-xs">
            © {new Date().getFullYear()} {PROJECT_NAME}. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  )
};

export default Entry;