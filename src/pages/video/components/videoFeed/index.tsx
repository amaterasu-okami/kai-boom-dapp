import { useParams } from '@umijs/max';
import React, { useEffect, useRef, useState } from 'react';
import { useInView } from 'react-intersection-observer';
import { useVideos } from '../../hooks/useVideos';
import { DEBUG } from '@/constants/env';
import { NetworkStatus } from '@/components/network/networkStatus';
import { useVideoPreloader } from '../../hooks/useVideoPreloader';
import { VideoPlayer } from '../videoPlayer';

const VideoFeed: React.FC = () => {
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [hasInitializedFromUrl, setHasInitializedFromUrl] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(true); // Global mute state for all videos
  const [showStats, setShowStats] = useState<boolean>(false); // Global stats state for all videos
  const [showPoster, setShowPoster] = useState<boolean>(false);

  const containerRef = useRef<HTMLDivElement>(null);

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage } = useVideos();

  const { id: targetVideoId } = useParams<{
    id: string;
  }>();

  // Intersection observer for infinite scroll
  const { ref: loadMoreRef } = useInView({
    threshold: 0,
    onChange: (inView) => {
      DEBUG && console.log('👁️ [SCROLL] Load more area inView:', inView)
      DEBUG && console.log(
        '📊 [SCROLL] hasNextPage:',
        hasNextPage,
        'isFetchingNextPage:',
        isFetchingNextPage,
      );

      if (inView && hasNextPage && !isFetchingNextPage) {
        DEBUG && console.log('🚀 [SCROLL] Triggering fetchNextPage!');
        fetchNextPage();
      } else if (inView && !hasNextPage) {
        DEBUG && console.log('🏁 [SCROLL] Reached end of content - no more pages');
      } else if (inView && isFetchingNextPage) {
        DEBUG && console.log('⏳ [SCROLL] Already fetching next page, skipping...');
      }
    },
  });

  // Flatten all pages of videos into a single array
  const allVideos = data?.pages.flatMap((page) => page.data.list) || [];

  // Handle navigation to specific video from URL
  useEffect(() => {
    if (targetVideoId && allVideos.length > 0 && !hasInitializedFromUrl) {
      const targetVideoIdNumber = parseInt(targetVideoId, 10);
      console.log('🔍 [NAVIGATION] Target video ID from URL:', targetVideoIdNumber);
      const targetIndex = allVideos.findIndex(video => video.id === targetVideoIdNumber);
      if (targetIndex !== -1) {
        DEBUG && console.log('🎯 [NAVIGATION] Found target video at index:', targetIndex);
        setCurrentIndex(targetIndex);
        setHasInitializedFromUrl(true);

        // Scroll to the target video
        setTimeout(() => {
          const container = containerRef.current;
          if (container) {
            const targetScrollTop = targetIndex * container.clientHeight;
            container.scrollTo({
              top: targetScrollTop,
              behavior: 'smooth'
            });
          }
        }, 100);
      } else {
        DEBUG && console.log('⚠️ [NAVIGATION] Target video not found in current data, will check again when more data loads');
      }
    }
  }, [targetVideoId, allVideos, hasInitializedFromUrl]);

  if (targetVideoId) {
    DEBUG && console.log('🎯 [FEED] Target video ID from URL:', targetVideoId);
  };

  // Use advanced video preloader
  const { getVideoPreloadInfo } = useVideoPreloader(
    allVideos,
    currentIndex,
    {
      maxPreloadCount: 5,
      preloadStrategy: 'balanced',
      bufferTime: 5,
    },
  );

  // Toggle mute for all videos
  const toggleMute = () => {
    setIsMuted((prev) => !prev);
  };

  // Toggle stats for all videos
  const toggleStats = () => {
    setShowStats((prev) => !prev);
  };

  // Toggle poster for all videos
  const togglePoster = () => {
    setShowPoster((prev) => !prev);
  };

  // Handle scroll snap behavior to detect current video
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleScroll = () => {
      const scrollTop = container.scrollTop
      const containerHeight = container.clientHeight
      const newIndex = Math.round(scrollTop / containerHeight)
      if (newIndex !== currentIndex && newIndex < allVideos.length) {
        DEBUG && console.log(
          '📍 [SCROLL] Video index changed:',
          currentIndex,
          '->',
          newIndex,
        );
        DEBUG && console.log(
          '🎥 [SCROLL] Now playing video ID:',
          allVideos[newIndex]?.id,
        );
        setCurrentIndex(newIndex);
      }
    }

    container.addEventListener('scroll', handleScroll, { passive: true });
    return () => container.removeEventListener('scroll', handleScroll);
  }, [currentIndex, allVideos.length]);

  // Set viewport height CSS variable for mobile browsers
  useEffect(() => {
    const setViewportHeight = () => {
      const vh = window.innerHeight * 0.01;
      document.documentElement.style.setProperty('--vh', `${vh}px`);
    };

    setViewportHeight();
    window.addEventListener('resize', setViewportHeight);
    window.addEventListener('orientationchange', setViewportHeight);

    return () => {
      window.removeEventListener('resize', setViewportHeight);
      window.removeEventListener('orientationchange', setViewportHeight);
    };
  }, []);

  return (
    <div className="h-full w-full bg-black video-feed-active relative">
      <div
        ref={containerRef}
        className="h-full w-full overflow-y-scroll snap-y snap-mandatory scrollbar-hide"
        style={{
          scrollBehavior: 'smooth',
        }}
      >
        {allVideos.map((video, index) => {
          const preloadInfo = getVideoPreloadInfo(index)

          // Log preload info for videos near current index
          if (Math.abs(index - currentIndex) <= 2) {
            DEBUG && console.log(`🎯 [RENDER] Video ${video.id} (index: ${index}):`, {
              preload: preloadInfo.preload,
              priority: preloadInfo.priority,
              preloadType: preloadInfo.preloadType,
              isActive: index === currentIndex,
            })
          }

          return (
            <div
              key={`${video.id}-${index}`}
              className="w-full h-full snap-start snap-always relative flex-shrink-0"
            >
              <VideoPlayer
                video={video}
                isActive={index === currentIndex}
                preload={preloadInfo.preload}
                priority={preloadInfo.priority}
                isMuted={isMuted}
                onToggleMute={toggleMute}
                showStats={showStats}
                onToggleStats={toggleStats}
                showPoster={showPoster}
                onTogglePoster={togglePoster}
              />
            </div>
          )
        })}

        {/* Load more trigger */}
        {hasNextPage && (
          <div
            ref={loadMoreRef}
            className="flex items-center justify-center bg-black h-full w-full flex-shrink-0"
          >
            {isFetchingNextPage && (
              <div className="text-white text-center">
                <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin mb-2 mx-auto" />
                <p className="text-sm">Loading more videos...</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Network Status */}
      <div className="absolute top-16 right-4 z-40">
        <NetworkStatus
          showInProduction={true}
          position="custom"
          compact={true}
        />
      </div>
    </div>
  )
};

export default VideoFeed;