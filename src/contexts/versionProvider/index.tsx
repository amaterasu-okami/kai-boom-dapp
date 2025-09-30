import { DEBUG, ENV } from '@/constants/env';
import { LOCAL_VERSION, LOCAL_VERSION_DISMISSED } from '@/constants/stroage';
import React from 'react';
import { useEffect, useState } from 'react';
import classNames from 'classnames';
import { useIntl } from '@umijs/max';
import DefaultButton from '@/components/buttons/default';

interface VersionInfo {
  version: string;
  buildTime: string;
};

export const VersionProvider = ({ children }: { children: React.ReactNode }) => {
  const [currentVersion, setCurrentVersion] = useState<string | null>(null);
  const [newVersionAvailable, setNewVersionAvailable] = useState<boolean>(false);
  const [showUpdatePrompt, setShowUpdatePrompt] = useState<boolean>(false);
  const [isUpdating, setIsUpdating] = useState<boolean>(false);

  const intl = useIntl();

  useEffect(() => {
    const checkVersion = async () => {
      try {
        // Get the cached version from localStorage
        const cachedVersion = localStorage.getItem(LOCAL_VERSION);

        // Fetch current version from server
        const response = await fetch('/version.json?' + Date.now());
        const versionInfo: VersionInfo = await response.json();

        setCurrentVersion(versionInfo.version);

        // Check if version has changed
        if (cachedVersion && cachedVersion !== versionInfo.version) {
          DEBUG && console.log('🆕 [VERSION] New version detected:', versionInfo.version);
          setNewVersionAvailable(true);
          setShowUpdatePrompt(true);
        }

        // Update cached version
        localStorage.setItem(LOCAL_VERSION, versionInfo.version);
      } catch (error) {
        DEBUG && console.error('❌ [VERSION] Failed to check version:', error);
      }
    }

    // Check version on load
    checkVersion();

    // Check for updates every 5 minutes in production
    if (ENV === 'production') {
      const interval = setInterval(checkVersion, 5 * 60 * 1000);
      return () => clearInterval(interval);
    };
  }, []);

  const handleUpdate = async () => {
    setIsUpdating(true);
    DEBUG && console.log('🔄 [VERSION] Starting cache clearing process...');

    try {
      // Step 1: Clear service worker registrations
      DEBUG && console.log('🗑️ [VERSION] Clearing service workers...')
      if ('serviceWorker' in navigator) {
        const registrations = await navigator.serviceWorker.getRegistrations();
        await Promise.all(
          registrations.map((registration) => {
            DEBUG && console.log('🗑️ [VERSION] Unregistering SW:', registration.scope)
            return registration.unregister()
          }),
        );
      };

      // Step 2: Clear all browser caches
      DEBUG && console.log('🗑️ [VERSION] Clearing browser caches...');
      if ('caches' in window) {
        const cacheNames = await caches.keys();
        await Promise.all(
          cacheNames.map((cacheName) => {
            DEBUG && console.log('🗑️ [VERSION] Deleting cache:', cacheName);
            return caches.delete(cacheName);
          }),
        );
      };

      // Step 3: Clear localStorage and sessionStorage
      DEBUG && console.log('🗑️ [VERSION] Clearing storage...');
      try {
        localStorage.clear();
        sessionStorage.clear();
      } catch (e) {
        DEBUG && console.warn('⚠️ [VERSION] Could not clear storage:', e);
      };

      // Step 4: Wait a moment for cleanup to complete
      await new Promise((resolve) => setTimeout(resolve, 500));

      DEBUG && console.log('✅ [VERSION] Cache clearing complete, reloading...');

      // Step 5: Force reload with cache bypass
      window.location.reload();
    } catch (error) {
      DEBUG && console.error('❌ [VERSION] Error during update:', error);
      // Fallback: just reload anyway
      window.location.reload();
    };
  };

  const dismissUpdate = () => {
    setShowUpdatePrompt(false);
    // Don't show again for this session
    sessionStorage.setItem(LOCAL_VERSION_DISMISSED, 'true');
  };

  // Don't show if dismissed in this session
  useEffect(() => {
    const dismissed = sessionStorage.getItem(LOCAL_VERSION_DISMISSED);
    if (dismissed) {
      setShowUpdatePrompt(false);
    };
  }, []);

  return (
    <VersionProviderContext.Provider value={{
      currentVersion,
      newVersionAvailable,
      showUpdatePrompt,
      isUpdating,
      handleUpdate,
      dismissUpdate
    }}>
      {/* 版本更新提示 */}
      {showUpdatePrompt && (
        <div className="fixed top-0 left-0 right-0 z-50 animate-fadeIn">
          {/* 漸變背景 */}
          <div className="bg-gradient-to-r from-purple-600 via-blue-600 to-indigo-600 text-white shadow-2xl backdrop-blur-md">
            <div className="max-w-md mx-auto px-6 py-4">
              {/* 上半部分：圖標和文字 */}
              <div className="flex items-center gap-4 mb-4">
                {/* 狀態圖標 */}
                <div className={classNames(
                  "w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0",
                  "bg-white/20 backdrop-blur-sm border border-white/30",
                  "transition-all duration-300 ease-in-out"
                )}>
                  {isUpdating ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <div className="w-5 h-5 flex items-center justify-center">
                      <div className="w-3 h-3 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full animate-pulse"></div>
                    </div>
                  )}
                </div>

                {/* 文字內容 */}
                <div className="flex-1">
                  <h3 className="font-semibold text-base mb-1">
                    {isUpdating
                      ? intl.formatMessage({
                        id: 'version.updating',
                        defaultMessage: 'Updating app...'
                      })
                      : intl.formatMessage({
                        id: 'version.newVersionAvailable',
                        defaultMessage: 'New version available!'
                      })
                    }
                  </h3>
                  <p className="text-sm text-white/80 leading-tight">
                    {isUpdating
                      ? intl.formatMessage({
                        id: 'version.clearingCaches',
                        defaultMessage: 'Clearing caches and reloading...'
                      })
                      : intl.formatMessage({
                        id: 'version.refreshToUpdate',
                        defaultMessage: 'Refresh to get the latest features and improvements'
                      })
                    }
                  </p>
                </div>
              </div>

              {/* 下半部分：按鈕組 */}
              <div className="flex gap-3 justify-end">
                {!isUpdating && (
                  <button
                    onClick={dismissUpdate}
                    className={classNames(
                      "px-5 py-2.5 text-sm font-medium rounded-full",
                      "bg-white/20 text-white border border-white/30",
                      "hover:bg-white/30 active:bg-white/40",
                      "transition-all duration-200 ease-in-out",
                      "backdrop-blur-sm min-w-[80px]"
                    )}
                  >
                    {intl.formatMessage({
                      id: 'version.later',
                      defaultMessage: 'Later'
                    })}
                  </button>
                )}

                <DefaultButton
                  label={{
                    text:
                      isUpdating
                        ? intl.formatMessage({
                          id: 'version.updating',
                          defaultMessage: 'Updating...'
                        })
                        : intl.formatMessage({
                          id: 'version.update',
                          defaultMessage: 'Update'
                        })
                  }}
                  onClick={handleUpdate}
                  disabled={isUpdating}
                />
              </div>
            </div>
          </div>

          {/* 底部漸變陰影 */}
          <div className="h-2 bg-gradient-to-b from-black/20 to-transparent" />
        </div>
      )}

      {children}
    </VersionProviderContext.Provider>
  )
};

export const VersionProviderContext = React.createContext<{
  currentVersion: string | null;
  newVersionAvailable: boolean;
  showUpdatePrompt: boolean;
  isUpdating: boolean;
  handleUpdate: () => Promise<void>;
  dismissUpdate: () => void;
}>({
  currentVersion: null,
  newVersionAvailable: false,
  showUpdatePrompt: false,
  isUpdating: false,
  handleUpdate: async () => { },
  dismissUpdate: () => { }
});

export const useVersion = () => React.useContext(VersionProviderContext);