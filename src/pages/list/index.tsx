import React from "react";
import { useInView } from 'react-intersection-observer';
import { NavBar } from "@/layouts/navbar";
import { useListVideos } from "./hooks/useListVideos";
import { useKolVideos } from "./hooks/useKolVideos";
import { DEBUG } from "@/constants/env";
import { presetLeftButtons, presetRightButtons } from "@/components/tabHeader/presets";
import { ListItemCreator } from "./components/listItemCreator";
import { history, Link, useIntl } from "@umijs/max";
import { ListItemVideo } from "./components/listItemVideo";
import TabHeader from "@/components/tabHeader";

const ListPage: React.FC = () => {
  const { data, isLoading, error, fetchNextPage, hasNextPage, isFetchingNextPage } = useListVideos();
  const { data: kolVideos = [], isLoading: isKolVideoLoading, error: kolVideoError } = useKolVideos();
  const intl = useIntl();

  // Intersection observer for infinite scroll
  const { ref: loadMoreRef } = useInView({
    threshold: 0,
    onChange: (inView) => {
      DEBUG && console.log('👁️ [LIST-SCROLL] Load more area inView:', inView);
      DEBUG && console.log('📊 [LIST-SCROLL] hasNextPage:', hasNextPage, 'isFetchingNextPage:', isFetchingNextPage);

      if (inView && hasNextPage && !isFetchingNextPage) {
        DEBUG && console.log('🚀 [LIST-SCROLL] Triggering fetchNextPage!');
        fetchNextPage()
      } else if (inView && !hasNextPage) {
        DEBUG && console.log('🏁 [LIST-SCROLL] Reached end of content - no more pages');
      } else if (inView && isFetchingNextPage) {
        DEBUG && console.log('⏳ [LIST-SCROLL] Already fetching next page, skipping...');
      }
    },
  });

  // 處理搜索按鈕點擊
  const handleSearchClick = () => {
    console.log('Search button clicked');
  };

  // 處理錢包按鈕點擊
  const handleWalletClick = () => {
    history.push('/wallet');
    DEBUG && console.log('Wallet button clicked');
  };

  // List 頁面的標籤配置
  const tabs = [
    {
      key: 'hot',
      label: intl.formatMessage({
        id: 'page.list.tabs.hot',
        defaultMessage: 'Hot'
      }),
    }
  ];

  // Get all videos from all pages
  const allVideos = data?.pages.flatMap((page) => page.data.list) || [];

  // Get popular creators (top creators by token amount)
  const popularCreators = allVideos
    .reduce((acc, video) => {
      const existing = acc.find(creator => creator.kolDid === video.kolDid || creator.kolName === video.kolName);
      if (existing) {
        existing.totalTokens += video.tokenAmount;
        existing.videos += 1;
      } else {
        acc.push({
          kolId: video.userId,
          kolDid: video.kolDid,
          kolName: video.kolName,
          kolImageUrl: video.kolImageUrl,
          totalTokens: video.tokenAmount,
          videos: 1,
        });
      }
      return acc;
    }, [] as any[])
    .sort((a, b) => b.totalTokens - a.totalTokens)
    .slice(0, 10);

  // Get trending videos based on engagement (show all loaded videos)
  const trendingVideos = allVideos
    .sort((a, b) => (b.likeCount + b.commentCount + b.shareCount) - (a.likeCount + a.commentCount + a.shareCount));

  // Log current state for debugging
  DEBUG && console.log('📊 [LIST-PAGE] Current state:', {
    totalVideos: allVideos.length,
    trendingVideos: trendingVideos.length,
    popularCreators: popularCreators.length,
    isLoading,
    hasNextPage,
    isFetchingNextPage,
    pagesLoaded: data?.pages.length || 0,
  });

  return (
    <NavBar>
      <div className="flex flex-col h-full bg-black text-white">
        {/* 使用 TabHeader 組件，但用 solid 背景保持原有效果 */}
        <TabHeader
          tabs={tabs}
          activeTab="hot"
          onTabChange={() => { }} // List 頁面當前只有一個標籤
          // leftButton={presetLeftButtons.search(handleSearchClick)}
          rightButton={presetRightButtons.wallet(handleWalletClick)}
          background="solid"
          activeIndicatorColor="#8B00FF"
          showSafeArea={true}
          fixed={false} // List 頁面不需要固定頂部
        />

        {/* Content */}
        <main className="flex-1 overflow-y-auto">
          <div className="space-y-6">
            {/* Popular Creators Section */}
            <div className="px-4">
              {/* Creators Horizontal Scroll */}
              <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, index) => (
                    <div key={index} className="flex-shrink-0 text-center">
                      <div className="w-16 h-16 bg-gray-700 rounded-full mb-2 animate-pulse"></div>
                      <div className="h-3 bg-gray-700 rounded w-16 mb-1 animate-pulse"></div>
                      <div className="h-3 bg-gray-700 rounded w-12 animate-pulse"></div>
                    </div>
                  ))
                ) : (
                  popularCreators.map((creator) => (
                    <Link
                      key={creator.kolId}
                      to={`/user/${creator.kolId}`}
                    >
                      <ListItemCreator
                        key={creator.kolId}
                        creator={creator}
                      />
                    </Link>
                  ))
                )}
              </div>
            </div>

            {/* Trending Videos Section */}
            <div className="px-4">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-white">{intl.formatMessage({
                  id: 'page.list.sections.trending',
                  defaultMessage: 'Trending Videos'
                })}</h2>
                {/* <button className="text-gray-400 text-sm flex items-center gap-1">
                  {intl.formatMessage({
                    id: 'page.list.buttons.viewAll',
                    defaultMessage: 'View All'
                  })}
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button> */}
              </div>

              {isLoading ? (
                <div className="space-y-4">
                  {Array.from({ length: 4 }).map((_, index) => (
                    <div key={index} className="flex gap-3">
                      <div className="w-32 h-48 bg-gray-700 rounded-lg animate-pulse" />
                      <div className="flex-1">
                        <div className="h-4 bg-gray-700 rounded mb-2 animate-pulse" />
                        <div className="h-3 bg-gray-700 rounded w-2/3 mb-2 animate-pulse" />
                        <div className="h-3 bg-gray-700 rounded w-1/2 animate-pulse" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : error ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <div className="text-gray-400 text-center">
                    <svg
                      className="w-12 h-12 mx-auto mb-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    <p className="text-lg font-medium">{intl.formatMessage({
                      id: 'page.list.errors.failedToLoad',
                      defaultMessage: 'Failed to load videos'
                    })}</p>
                    <p className="text-sm">{intl.formatMessage({
                      id: 'page.list.errors.tryAgain',
                      defaultMessage: 'Please try again later'
                    })}</p>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-2">
                  {trendingVideos.map((video) => (
                    <Link
                      key={video.id}
                      to={`/video/${video.id}`}
                    >
                      <ListItemVideo video={video} />
                    </Link>
                  ))}
                </div>
              )}

              {/* Infinite Scroll Trigger */}
              {!isLoading && !error && (
                <div ref={loadMoreRef} className="flex justify-center py-8">
                  {isFetchingNextPage ? (
                    <div className="flex items-center gap-2 text-gray-400">
                      <div className="w-5 h-5 border-2 border-gray-400 border-t-transparent rounded-full animate-spin"></div>
                      <span className="text-sm">{intl.formatMessage({
                        id: 'page.list.loading.more',
                        defaultMessage: 'Loading more videos...'
                      })}</span>
                    </div>
                  ) : hasNextPage ? (
                    <div className="text-gray-500 text-sm">{intl.formatMessage({
                      id: 'page.list.instructions.scroll',
                      defaultMessage: 'Scroll down for more videos'
                    })}</div>
                  ) : (
                    <div className="text-gray-500 text-sm">{intl.formatMessage({
                      id: 'page.list.endMessage',
                      defaultMessage: '🎉 You\'ve reached the end!'
                    })}</div>
                  )}
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </NavBar>
  );
};

export default ListPage;