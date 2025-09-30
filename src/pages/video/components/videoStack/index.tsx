import { useEffect, useRef, useState } from 'react';
import { useInView } from 'react-intersection-observer';
import { VideoTypes } from '@/types/video';
import { useVideoById } from '../../hooks/useVideoById';
import { useVideos } from '../../hooks/useVideos';
import { useVideoPreloader } from '../../hooks/useVideoPreloader';
import { VideoPlayer } from '../../components/videoPlayer';
import { useSimilarVideos } from '../../hooks/useSimilarVideos';
import { DEBUG } from '@/constants/env';

interface VideoStackProps {
  targetVideoId: string;
}

export function VideoStack({ targetVideoId }: VideoStackProps) {
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [hasInitialized, setHasInitialized] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(true);
  const [showStats, setShowStats] = useState<boolean>(false);
  const [showPoster, setShowPoster] = useState<boolean>(false);

  const containerRef = useRef<HTMLDivElement>(null);

  // Fetch the target video by ID
  const { data: targetVideo, isLoading: isTargetVideoLoading } = useVideoById(targetVideoId);

  // Fetch similar videos based on the target video
  const { data: similarVideosData, fetchNextPage, hasNextPage, isFetchingNextPage } = useSimilarVideos({
    targetVideo,
    enabled: !!targetVideo
  });

  // Fallback to general videos if similar videos are not available
  const { data: fallbackVideosData } = useVideos();

  // Combine target video with similar/other videos
  const allVideos: VideoTypes.Video[] = (() => {
    // Use similar videos if available, otherwise fallback to general videos
    const videosData = similarVideosData || fallbackVideosData;
    const otherVideos = videosData?.pages.flatMap((page) => page.data.list) || [];

    if (!targetVideo) return otherVideos;

    // Remove target video from other videos if it exists to avoid duplicates
    const filteredOtherVideos = otherVideos.filter(video => video.id !== targetVideo.id);

    // Put target video first, then add other videos
    return [targetVideo, ...filteredOtherVideos];
  })();

  DEBUG && console.log('🎯 [VIDEO-STACK] Target video ID:', targetVideoId);
  DEBUG && console.log('📊 [VIDEO-STACK] Total videos loaded:', allVideos.length);
  DEBUG && console.log('🎬 [VIDEO-STACK] Target video loaded:', !!targetVideo);

  // Initialize to target video when data is ready
  useEffect(() => {
    if (targetVideo && !hasInitialized) {
      DEBUG && console.log('🎯 [VIDEO-STACK] Initializing with target video');
      setCurrentIndex(0); // Target video is always at index 0
      setHasInitialized(true);
    }
  }, [targetVideo, hasInitialized]);

  // Intersection observer for tracking current video
  const { ref: intersectionRef } = useInView({
    threshold: 0.5,
    onChange: (inView, entry) => {
      if (inView && entry.target) {
        const videoElement = entry.target as HTMLElement
        const index = parseInt(videoElement.dataset.index || '0', 10)
        if (index !== currentIndex) {
          DEBUG && console.log('👁️ [VIDEO-STACK] Video in view changed to index:', index);
          setCurrentIndex(index);
        };
      };
    },
  });

  // Intersection observer for infinite scroll
  const { ref: loadMoreRef } = useInView({
    threshold: 0,
    onChange: (inView) => {
      if (inView && hasNextPage && !isFetchingNextPage) {
        DEBUG && console.log('🚀 [VIDEO-STACK] Loading more videos...');
        fetchNextPage();
      };
    },
  });

  // Use video preloader
  const { getVideoPreloadInfo } = useVideoPreloader(
    allVideos,
    currentIndex,
    {
      maxPreloadCount: 5,
      preloadStrategy: 'balanced',
      bufferTime: 5,
    },
  );

  // Toggle functions
  const toggleMute = () => setIsMuted(!isMuted);
  const toggleStats = () => setShowStats(!showStats);
  const togglePoster = () => setShowPoster(!showPoster);

  // Show loading state while target video is loading
  if (isTargetVideoLoading || !hasInitialized) {
    return (
      <div className="h-full w-full bg-black flex items-center justify-center">
        <div className="flex items-center gap-2 text-white">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4" />
          <p>
            Loading video...
          </p>
        </div>
      </div>
    )
  }

  if (!targetVideo) {
    return (
      <div className="h-full w-full bg-black flex items-center justify-center">
        <div className="text-white text-center">
          <p className="text-lg font-medium">Video not found</p>
          <p className="text-sm text-gray-400">The requested video could not be loaded</p>
        </div>
      </div>
    )
  }

  return (
    <div className="h-full w-full bg-black relative">
      <div
        ref={containerRef}
        className="h-full w-full overflow-y-scroll snap-y snap-mandatory scrollbar-hide"
        style={{
          scrollBehavior: 'smooth',
        }}
      >
        {allVideos.map((video, index) => {
          const preloadInfo = getVideoPreloadInfo(index)

          return (
            <div
              key={`${video.id}-${index}`}
              data-index={index}
              ref={index === currentIndex ? intersectionRef : undefined}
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

        {/* Infinite Scroll Trigger */}
        {allVideos.length > 0 && (
          <div ref={loadMoreRef} className="h-20 flex items-center justify-center">
            {isFetchingNextPage ? (
              <div className="flex items-center gap-2 text-white">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span className="text-sm">Loading more videos...</span>
              </div>
            ) : hasNextPage ? (
              <div className="text-gray-500 text-sm">Loading more videos...</div>
            ) : (
              <div className="text-gray-500 text-sm">🎉 You've reached the end!</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
