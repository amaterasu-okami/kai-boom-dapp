import React, { useState, Suspense, useCallback, useMemo } from "react";
import { NavBar } from "@/layouts/navbar";
import VideoFeed from "./components/videoFeed";
import { presetLeftButtons, presetRightButtons, presetTabs } from "@/components/tabHeader/presets";
import { history, useIntl } from '@umijs/max';
import TabHeader from "@/components/tabHeader";
import Spinner from "@/components/loading/spinner";
import { DEBUG } from "@/constants/env";

export type VideoPageTab = 'short' | 'drama';

const VideoPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<VideoPageTab>('short');
  const intl = useIntl();

  // 處理搜索按鈕點擊 - 使用 useCallback 優化
  const handleSearchClick = useCallback(() => {
    DEBUG && console.log('Search button clicked');
    // 這裡可以打開搜索模態框或跳轉到搜索頁面
  }, []);

  // 處理錢包按鈕點擊 - 使用 useCallback 優化
  const handleWalletClick = useCallback(() => {
    history.push('/wallet');
    DEBUG && console.log('Wallet button clicked');
    // 這裡可以打開錢包連接或管理界面
  }, []);

  // 轉換標籤配置，添加國際化支持 - 使用 useMemo 優化
  const tabs = useMemo(() => presetTabs.videoTabs.map(tab => ({
    ...tab,
    label: intl.formatMessage({
      id: `page.video.tabs.${tab.key === 'short' ? 'shot' : 'drama'}`,
      defaultMessage: tab.label
    }),
    badge: tab.badge ? {
      ...tab.badge,
      text: intl.formatMessage({
        id: 'page.video.tabs.live',
        defaultMessage: tab.badge?.text
      })
    } : undefined,
  })), [intl]);

  // Loading 組件優化
  const loadingComponent = useMemo(() => (
    <div className="h-full w-full bg-black flex items-center justify-center">
      <Spinner
        size="lg"
        color="white"
        text={intl.formatMessage({
          id: 'page.video.loading',
          defaultMessage: 'Loading videos...'
        })}
      />
    </div>
  ), [intl]);

  return (
    <NavBar>
      <div className="relative h-full bg-black">
        {/* 固定透明頂部 TabHeader 帶黑色遮罩 */}
        <TabHeader
          tabs={tabs}
          activeTab={activeTab}
          onTabChange={(key) => setActiveTab(key as VideoPageTab)}
          // leftButton={presetLeftButtons.search(handleSearchClick)}
          rightButton={presetRightButtons.wallet(handleWalletClick)}
          background="transparent"
          activeIndicatorColor="#8B00FF"
          showSafeArea={true}
          fixed={true}
          zIndex={50}
          showOverlay={true} // 開啟黑色遮罩漸變
        />

        {/* Video Feed - 全屏背景，TabHeader 覆蓋在上面 */}
        <main className="h-full">
          <Suspense fallback={loadingComponent}>
            <VideoFeed />
          </Suspense>
        </main>
      </div>
    </NavBar>
  );
};

export default VideoPage;