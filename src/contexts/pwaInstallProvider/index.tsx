import React, { createContext, useContext, useEffect, useState } from 'react';
import { useIntl } from '@umijs/max';
import { PROJECT_NAME } from '@/constants/env';
import classNames from 'classnames';
import { PWA_INSTALL_DISMISSED } from '@/constants/stroage';

interface PWAInstallContextType {
  showInstallPrompt: boolean;
  isIOS: boolean;
  isInstalled: boolean;
  canInstall: boolean;
  handleInstall: () => Promise<void>;
  dismissInstall: () => void;
}

const PWAInstallContext = createContext<PWAInstallContextType | undefined>(undefined);

interface PWAInstallProviderProps {
  children: React.ReactNode;
}

const isIos = (): boolean => {
  const userAgent = window.navigator.userAgent.toLowerCase();
  return /iphone|ipad|ipod/.test(userAgent);
};

const isAndroid = (): boolean => {
  const userAgent = window.navigator.userAgent.toLowerCase();
  return /android/.test(userAgent);
};

const isInStandaloneMode = (): boolean => {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as any).standalone ||
    document.referrer.includes('android-app://')
  );
};

// Check if app is already installed (for Android)
const isAppInstalled = async (): Promise<boolean> => {
  try {
    // 先检查是否在 standalone 模式下（已安装）
    if (isInStandaloneMode()) {
      return true;
    }

    // 使用 getInstalledRelatedApps API（需要 manifest 配置）
    if ('getInstalledRelatedApps' in navigator) {
      const relatedApps = await (navigator as any).getInstalledRelatedApps();
      return relatedApps.length > 0;
    }

    return false;
  } catch (error) {
    console.warn('Error checking if app is installed:', error);
    return false;
  }
};

export const PWAInstallProvider: React.FC<PWAInstallProviderProps> = ({ children }) => {
  const [showInstallPrompt, setShowInstallPrompt] = useState<boolean>(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isIOS, setIsIOS] = useState<boolean>(false);
  const [isInstalled, setIsInstalled] = useState<boolean>(false);
  const [canInstall, setCanInstall] = useState<boolean>(false);

  const intl = useIntl();

  useEffect(() => {
    let cleanup: (() => void) | null = null;

    const checkInstallState = async () => {
      try {
        console.log('PWA Install: Checking install state...');

        // 调试 PWA 条件
        debugPWAConditions();

        // Check if already installed
        const installed = await isAppInstalled();
        console.log('PWA Install: App installed?', installed);
        setIsInstalled(installed);

        if (installed) {
          setShowInstallPrompt(false);
          return;
        }

        // Check if dismissed in this session
        const dismissed = sessionStorage.getItem(PWA_INSTALL_DISMISSED);
        console.log('PWA Install: Dismissed in session?', dismissed);
        if (dismissed) {
          setShowInstallPrompt(false);
          return;
        }

        const isIOSDevice = isIos();
        const isAndroidDevice = isAndroid();
        console.log('PWA Install: Device type - iOS:', isIOSDevice, 'Android:', isAndroidDevice);

        if (isIOSDevice) {
          // iOS 处理逻辑
          setIsIOS(true);
          if (!isInStandaloneMode()) {
            setCanInstall(true);
            setShowInstallPrompt(true);
            console.log('PWA Install: Showing iOS install prompt');
          } else {
            setIsInstalled(true);
            setShowInstallPrompt(false);
            console.log('PWA Install: iOS app already in standalone mode');
          }
        } else if (isAndroidDevice) {
          // Android 处理逻辑
          setIsIOS(false);

          // 监听 beforeinstallprompt 事件
          const handler = (e: any) => {
            console.log('PWA Install: beforeinstallprompt event triggered');
            e.preventDefault();
            setDeferredPrompt(e);
            setCanInstall(true);
            setShowInstallPrompt(true);
          };

          window.addEventListener('beforeinstallprompt', handler);

          cleanup = () => {
            window.removeEventListener('beforeinstallprompt', handler);
          };

          // 如果 beforeinstallprompt 事件没有触发，可能需要手动检查
          // 延迟检查，给事件一些时间触发
          setTimeout(() => {
            if (!deferredPrompt && !installed) {
              console.log('PWA Install: beforeinstallprompt not triggered, checking conditions...');

              // 检查基本的 PWA 条件
              if (window.location.protocol === 'https:' || window.location.hostname === 'localhost') {
                console.log('PWA Install: HTTPS/localhost condition met');
                // 如果满足基本条件但没有 beforeinstallprompt，可能已经安装或不满足其他条件
                // 这里可以选择显示自定义安装提示或者不显示
              }
            }
          }, 1000);
        } else {
          // 桌面端或其他设备
          console.log('PWA Install: Non-mobile device, checking for beforeinstallprompt...');

          const handler = (e: any) => {
            console.log('PWA Install: beforeinstallprompt event triggered on desktop');
            e.preventDefault();
            setDeferredPrompt(e);
            setCanInstall(true);
            setShowInstallPrompt(true);
          };

          window.addEventListener('beforeinstallprompt', handler);

          cleanup = () => {
            window.removeEventListener('beforeinstallprompt', handler);
          };
        }

      } catch (error) {
        console.error('PWA Install: Error in checkInstallState:', error);
      }
    };

    checkInstallState();

    return () => {
      if (cleanup) {
        cleanup();
      }
    };
  }, []);

  const handleInstall = async () => {
    try {
      console.log('PWA Install: Attempting to install...');
      if (deferredPrompt) {
        deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        console.log('PWA Install: User choice outcome:', outcome);
        if (outcome === 'accepted') {
          setShowInstallPrompt(false);
          setIsInstalled(true);
        }
        setDeferredPrompt(null);
      } else {
        console.warn('PWA Install: No deferred prompt available');
      }
    } catch (error) {
      console.error('PWA Install: Error during installation:', error);
    }
  };

  const dismissInstall = () => {
    console.log('PWA Install: Dismissing install prompt');
    setShowInstallPrompt(false);
    // Don't show again for this session
    sessionStorage.setItem(PWA_INSTALL_DISMISSED, 'true');
  };

  // 监听应用安装事件
  useEffect(() => {
    const handleAppInstalled = () => {
      console.log('PWA Install: App installed event triggered');
      setIsInstalled(true);
      setShowInstallPrompt(false);
    };

    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const contextValue: PWAInstallContextType = {
    showInstallPrompt,
    isIOS,
    isInstalled,
    canInstall,
    handleInstall,
    dismissInstall,
  };

  return (
    <PWAInstallContext.Provider value={contextValue}>
      {/* PWA 安装提示 */}
      {showInstallPrompt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-gradient-to-br from-gray-900 via-gray-800 to-black rounded-3xl shadow-2xl border border-gray-700/50 backdrop-blur-md max-w-sm w-full mx-4 overflow-hidden">
            {/* 头部装饰 */}
            <div className="bg-gradient-to-r from-purple-600 via-blue-600 to-indigo-600 h-1"></div>

            <div className="p-6">
              {/* 应用图标和标题 */}
              <div className="flex flex-col items-center gap-4 mb-6">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500 to-blue-600 flex items-center justify-center shadow-lg">
                  <img
                    src="/icon.png"
                    alt="App Icon"
                    className="w-12 h-12 rounded-xl"
                    onError={(e) => {
                      // 如果图标加载失败，显示默认图标
                      (e.target as HTMLImageElement).style.display = 'none';
                      const parent = (e.target as HTMLImageElement).parentElement;
                      if (parent) {
                        parent.innerHTML = `
                          <div class="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
                            <svg class="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 20 20">
                              <path d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zM3 10a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H4a1 1 0 01-1-1v-6zM14 9a1 1 0 00-1 1v6a1 1 0 001 1h2a1 1 0 001-1v-6a1 1 0 00-1-1h-2z"/>
                            </svg>
                          </div>
                        `;
                      }
                    }}
                  />
                </div>

                <div className="text-center">
                  <h2 className="text-xl font-bold text-white mb-2">
                    {intl.formatMessage({
                      id: 'pwa.install.title',
                      defaultMessage: `Add ${PROJECT_NAME} to Home Screen`
                    }, { projectName: PROJECT_NAME })}
                  </h2>
                  <p className="text-gray-300 text-sm leading-relaxed">
                    {intl.formatMessage({
                      id: 'pwa.install.description',
                      defaultMessage: 'Install this app for a better experience and offline access.'
                    })}
                  </p>
                </div>
              </div>

              {/* iOS 特殊说明 */}
              {isIOS && (
                <div className="bg-blue-500/10 border border-blue-500/20 rounded-2xl p-4 mb-6">
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-blue-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <svg className="w-4 h-4 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <div className="text-sm text-blue-300 leading-relaxed break-words">
                      {intl.formatMessage({
                        id: 'pwa.install.iosInstructions',
                        defaultMessage: 'To install this app on your iPhone/iPad, tap the Share button in Safari, then select "Add to Home Screen".'
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* 按钮组 */}
              <div className="flex gap-3">
                <button
                  onClick={dismissInstall}
                  className={classNames(
                    "flex-1 py-3 px-4 text-sm font-medium rounded-2xl",
                    "bg-gray-700/50 text-gray-300 border border-gray-600/50",
                    "hover:bg-gray-600/50 active:bg-gray-500/50",
                    "transition-all duration-200 ease-in-out",
                    "backdrop-blur-sm"
                  )}
                >
                  {intl.formatMessage({
                    id: 'pwa.install.cancel',
                    defaultMessage: 'Cancel'
                  })}
                </button>

                {!isIOS && (
                  <button
                    onClick={handleInstall}
                    className={classNames(
                      "flex-1 py-3 px-4 text-sm font-semibold rounded-2xl",
                      "bg-gradient-to-r from-purple-600 to-blue-600 text-white",
                      "hover:from-purple-500 hover:to-blue-500",
                      "active:from-purple-700 active:to-blue-700",
                      "transition-all duration-200 ease-in-out",
                      "shadow-lg"
                    )}
                  >
                    {intl.formatMessage({
                      id: 'pwa.install.install',
                      defaultMessage: 'Install'
                    })}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {children}
    </PWAInstallContext.Provider>
  );
};

// 调试工具函数（如果不出现 PWA 安装提示，可以使用此函数检查 PWA 条件）
const debugPWAConditions = () => {
  const conditions = {
    isHTTPS: window.location.protocol === 'https:' || window.location.hostname === 'localhost',
    hasServiceWorker: 'serviceWorker' in navigator,
    hasManifest: document.querySelector('link[rel="manifest"]') !== null,
    isStandalone: isInStandaloneMode(),
    userAgent: navigator.userAgent,
    isIOS: isIos(),
    isAndroid: isAndroid(),
    hasBeforeInstallPrompt: 'BeforeInstallPromptEvent' in window,
    hasGetInstalledRelatedApps: 'getInstalledRelatedApps' in navigator,
  };

  console.log('PWA Conditions Debug:', conditions);
  return conditions;
};

// 导出调试函数供外部使用
export { debugPWAConditions };

export const usePWAInstall = (): PWAInstallContextType => {
  const context = useContext(PWAInstallContext);
  if (context === undefined) {
    throw new Error('usePWAInstall must be used within a PWAInstallProvider');
  }
  return context;
};