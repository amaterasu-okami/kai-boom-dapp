import { history, useIntl } from '@umijs/max';
import { useEffect, useRef, useState, useCallback } from 'react';
import { VideoTypes } from '@/types/video';
import { RiTokenSwapFill } from 'react-icons/ri';
import { formatNumber, formatPercentage, normalizePriceChange, getVideoDisplayTitle, getVideoDisplayTags } from '@/utils/dataFormatter';
import { DEBUG } from '@/constants/env';
import { useVideoLike } from '@/pages/video/hooks/useVideoLike';
import ShareModal from '@/components/shareModal';
import { useVideoFollow } from '../../hooks/useVideoFollow';
import { FaShare, FaHeart, FaPlus, FaCheck } from 'react-icons/fa6';
import { message } from 'antd';
import { LoadVideo, LoadVideoRef } from '@/components';
import { useMarketData } from '@/pages/trade/hooks/useChartData';

interface VideoPlayerProps {
  video: VideoTypes.Video;
  isActive: boolean;
  preload?: boolean;
  priority?: number;
  isMuted: boolean;
  onToggleMute: () => void;
  showStats: boolean;
  onToggleStats: () => void;
  showPoster: boolean;
  onTogglePoster: () => void;
}

export function VideoPlayer({
  video,
  isActive,
  preload = false,
  priority = 0,
  isMuted,
  onToggleMute,
  showStats,
  onToggleStats,
  showPoster,
  onTogglePoster,
}: VideoPlayerProps) {
  const videoRef = useRef<LoadVideoRef>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isBuffering, setIsBuffering] = useState<boolean>(false);
  const [bufferProgress, setBufferProgress] = useState<number>(0);
  const [mediaInfo, setMediaInfo] = useState<{
    type: string;
    codec: string;
    container: string;
    canPlay: string;
    isSupported: boolean;
    userAgent: string;
    mimeType: string;
  }>({
    type: 'unknown',
    codec: 'unknown',
    container: 'unknown',
    canPlay: 'unknown',
    isSupported: false,
    userAgent: navigator.userAgent,
    mimeType: 'unknown',
  });
  const [videoStats, setVideoStats] = useState({
    resolution: '',
    duration: '',
    fileSize: '',
    currentTime: '',
    bufferHealth: '',
    fps: '',
    bitrate: '',
    networkState: '',
    readyState: '',
  });
  const [isTitleExpanded, setIsTitleExpanded] = useState<boolean>(false);
  const [isTagsExpanded, setIsTagsExpanded] = useState<boolean>(false);
  const [shareModalOpen, setShareModalOpen] = useState<boolean>(false);
  const [isFollowing, setIsFollowing] = useState<boolean>(false);
  const [isFollowPending, setIsFollowPending] = useState<boolean>(false);
  const [isLandscape, setIsLandscape] = useState<boolean>(false);

  const intl = useIntl();

  // Video Like Hook
  const {
    isLiked,
    likeCount,
    isPending: isLikePending,
    handleLike,
  } = useVideoLike({ video });

  const {
    followState,
    handleOptimisticFollow,
  } = useVideoFollow(video.userId);
  // Detect if device is in landscape mode or iPad
  useEffect(() => {
    const checkOrientation = () => {
      const isCurrentlyLandscape = window.innerWidth > window.innerHeight;
      setIsLandscape(isCurrentlyLandscape);
    };

    // Initial check
    checkOrientation();

    // Listen for orientation changes
    window.addEventListener('resize', checkOrientation);
    window.addEventListener('orientationchange', checkOrientation);

    return () => {
      window.removeEventListener('resize', checkOrientation);
      window.removeEventListener('orientationchange', checkOrientation);
    };
  }, []);

  // Determine if we should use contain mode (show full video with letterboxing)
  const isIPad = typeof window !== 'undefined' && /iPad/.test(navigator.userAgent);
  const shouldUseContainMode = isLandscape || isIPad;

  // Helper functions for title
  const getTitleText = () => {
    return getVideoDisplayTitle(video);
  }

  const shouldShowTitleFoldButton = () => {
    const titleText = getTitleText();
    // More accurate estimation for mobile screens:
    // Assuming ~35-40 characters per line on mobile with current font size
    // 2 lines = ~70-80 characters
    return titleText.length > 70;
  };

  // Helper functions for tags
  const getTagsText = () => {
    const tags = getVideoDisplayTags(video);
    return tags.join(' ');
  };

  const shouldShowTagsFoldButton = () => {
    const tagsText = getTagsText();
    // Tags should fold if they exceed approximately 1 line worth of content
    // Assuming ~40-45 characters per line for smaller tag text
    return tagsText.length > 45;
  };

  // Reset poster visibility when video changes
  useEffect(() => {
    setIsLoading(true);
    setIsPlaying(false);
    setIsTitleExpanded(false); // Reset title expansion when video changes
    setIsTagsExpanded(false); // Reset tags expansion when video changes
  }, [video.id]);



  // Auto-play/pause based on visibility
  useEffect(() => {
    if (videoRef.current) {
      const videoElement = videoRef.current;

      if (isActive) {
        // Enhanced mobile video handling
        if (/Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)) {
          // Force inline attributes on mobile
          videoElement.getVideoElement()?.setAttribute('webkit-playsinline', 'true');
          videoElement.getVideoElement()?.setAttribute('playsinline', 'true');
          videoElement.getVideoElement()?.setAttribute('x5-playsinline', 'true');
          videoElement.getVideoElement()?.setAttribute('x5-video-player-type', 'h5');
          videoElement.getVideoElement()?.setAttribute('x5-video-player-fullscreen', 'false');

          // Additional safety for problematic browsers
          const userAgent = navigator.userAgent;
          if (/MIUI|HarmonyOS|ColorOS|FuntouchOS|OxygenOS|XiaoMi|Redmi/.test(userAgent)) {
            console.log('📱 [VIDEO] Applying MIUI/Custom ROM fixes');

            // Prevent video from entering fullscreen mode
            const preventFullscreen = (e: Event) => {
              e.preventDefault();
              e.stopPropagation();
              console.log('🚫 [VIDEO] Prevented fullscreen attempt');
              return false;
            };

            videoElement.getVideoElement()?.addEventListener('webkitbeginfullscreen', preventFullscreen);
            videoElement.getVideoElement()?.addEventListener('webkitendfullscreen', preventFullscreen);
            videoElement.getVideoElement()?.addEventListener('enterpictureinpicture', preventFullscreen);
          }
        }

        // Ensure video is loaded before playing
        const playVideo = async () => {
          try {
            await videoRef.current!.play();
            setIsPlaying(true);
            setIsBuffering(false);
          } catch (error) {
            DEBUG && console.error('Error playing video:', error);
          }
        }
        playVideo();
      } else {
        videoRef.current.pause();
        setIsPlaying(false);
      }
    }
  }, [isActive]);

  // Apply mute state changes to video element
  useEffect(() => {
    const videoElement = videoRef.current?.getVideoElement();
    if (videoElement) {
      videoElement.muted = isMuted;
    }
  }, [isMuted]);

  // Monitor buffering state
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleWaiting = () => setIsBuffering(true);
    const handleCanPlay = () => setIsBuffering(false);
    const handlePlaying = () => setIsBuffering(false);

    video.getVideoElement()?.addEventListener('waiting', handleWaiting);
    video.getVideoElement()?.addEventListener('canplay', handleCanPlay);
    video.getVideoElement()?.addEventListener('playing', handlePlaying);

    return () => {
      video.getVideoElement()?.removeEventListener('waiting', handleWaiting);
      video.getVideoElement()?.removeEventListener('canplay', handleCanPlay);
      video.getVideoElement()?.removeEventListener('playing', handlePlaying);
    };
  }, [])

  // Monitor buffer progress
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const updateBufferProgress = () => {
      const videoElement = video.getVideoElement();
      if (videoElement && videoElement.duration > 0) {
        const buffered = videoElement.buffered;
        if (buffered.length > 0) {
          const bufferedEnd = buffered.end(buffered.length - 1);
          const progress = (bufferedEnd / videoElement.duration) * 100;
          setBufferProgress(progress);
        };
      };
    };

    const interval = setInterval(updateBufferProgress, 500);
    const videoElement = video.getVideoElement();
    if (videoElement) {
      videoElement.addEventListener('progress', updateBufferProgress);
    }

    return () => {
      clearInterval(interval);
      if (videoElement) {
        videoElement.removeEventListener('progress', updateBufferProgress);
      }
    };
  }, []);

  // Monitor video stats
  useEffect(() => {
    if (!videoRef.current || !isActive) return;

    const updateStats = () => {
      const videoElement = videoRef.current?.getVideoElement();
      if (!videoElement) return;

      // Get video resolution
      const resolution = `${videoElement.videoWidth}x${videoElement.videoHeight}`;

      // Format duration
      const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
      };

      // Calculate approximate bitrate if available
      const fileSize = videoElement.src ? 'Loading...' : 'N/A';

      // Get buffer health
      let bufferHealth = '0s';
      if (videoElement.buffered.length > 0) {
        const bufferedEnd = videoElement.buffered.end(
          videoElement.buffered.length - 1,
        );
        const bufferAhead = bufferedEnd - videoElement.currentTime;
        bufferHealth = `${bufferAhead.toFixed(1)}s`;
      }

      // Network and ready states
      const networkStates = ['EMPTY', 'IDLE', 'LOADING', 'NO_SOURCE'];
      const readyStates = ['NOTHING', 'METADATA', 'CURRENT', 'FUTURE', 'ENOUGH'];

      setVideoStats({
        resolution: videoElement.videoWidth > 0 ? resolution : 'Loading...',
        duration: videoElement.duration
          ? formatTime(videoElement.duration)
          : 'Loading...',
        fileSize: fileSize,
        currentTime: videoElement.currentTime
          ? formatTime(videoElement.currentTime)
          : '0:00',
        bufferHealth: bufferHealth,
        fps: '30', // Most videos are 30fps, could be detected with more complex logic
        bitrate: videoElement.playbackRate
          ? `${videoElement.playbackRate}x`
          : '1x',
        networkState: networkStates[videoElement.networkState] || 'UNKNOWN',
        readyState: readyStates[videoElement.readyState] || 'UNKNOWN',
      });
    };

    // Initial update
    updateStats();

    // Update stats every 500ms
    const interval = setInterval(updateStats, 500);

    // Also update on various video events
    const videoElement = videoRef.current?.getVideoElement();
    if (videoElement) {
      videoElement.addEventListener('loadedmetadata', updateStats);
      videoElement.addEventListener('progress', updateStats);
      videoElement.addEventListener('timeupdate', updateStats);
    }

    return () => {
      clearInterval(interval);
      if (videoElement) {
        videoElement.removeEventListener('loadedmetadata', updateStats);
        videoElement.removeEventListener('progress', updateStats);
        videoElement.removeEventListener('timeupdate', updateStats);
      }
    }
  }, [isActive]);

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play().catch(console.error);
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleLoadedData = () => {
    setIsLoading(false);

    // Detect media info when video loads
    if (videoRef.current) {
      const actualVideoElement = videoRef.current.getVideoElement();
      if (actualVideoElement) {
        detectMediaInfo(actualVideoElement, video.url);

        // Force inline playback for mobile devices
        actualVideoElement.setAttribute('webkit-playsinline', 'true');
        actualVideoElement.setAttribute('playsinline', 'true');
        actualVideoElement.setAttribute('x5-playsinline', 'true');
        actualVideoElement.setAttribute('x5-video-player-type', 'h5');
        actualVideoElement.setAttribute('x5-video-player-fullscreen', 'false');

        // Prevent default fullscreen behavior
        actualVideoElement.addEventListener('webkitbeginfullscreen', (e: Event) => {
          e.preventDefault();
          console.log('🚫 [VIDEO] Prevented webkit fullscreen');
        });

        actualVideoElement.addEventListener('webkitendfullscreen', (e: Event) => {
          e.preventDefault();
          console.log('🚫 [VIDEO] Prevented webkit end fullscreen');
        });

        // For MIUI and other Android custom ROMs
        if (/MIUI|HarmonyOS|ColorOS|FuntouchOS|OxygenOS/.test(navigator.userAgent)) {
          console.log('📱 [VIDEO] Detected custom Android ROM, applying fixes');

          // Force video to stay in container
          actualVideoElement.style.position = 'relative';
          actualVideoElement.style.zIndex = '1';
          actualVideoElement.style.width = '100%';
          actualVideoElement.style.height = '100%';
          actualVideoElement.style.objectFit = 'cover';

          // Disable context menu to prevent native player
          actualVideoElement.addEventListener('contextmenu', (e: Event) => {
            e.preventDefault();
          });

          // Override any fullscreen attempts
          if (actualVideoElement.requestFullscreen) {
            actualVideoElement.requestFullscreen = () => Promise.reject(new Error('Fullscreen disabled'));
          }
          if ((actualVideoElement as any).webkitRequestFullscreen) {
            (actualVideoElement as any).webkitRequestFullscreen = () => Promise.reject(new Error('Webkit fullscreen disabled'));
          }
        }
      }
    }
  };

  const handleBoom = () => {
    // Navigate to trade page with video's contract address and video ID
    const tradeUrl = `/trade/market?address=${encodeURIComponent(video.contractAddress)}&videoId=${video.id}`;
    DEBUG && console.log('🚀 [BOOM] Navigating to trade page:', tradeUrl);
    DEBUG && console.log('📄 [BOOM] Video contract address:', video.contractAddress);
    DEBUG && console.log('🎬 [BOOM] Video ID:', video.id);
    history.push(tradeUrl);
  };

  const handlePlay = () => {
    setIsPlaying(true);
  };

  const handlePause = () => {
    setIsPlaying(false);
  };

  // Toggle stats with double tap
  const handleDoubleTap = (e: React.MouseEvent) => {
    e.preventDefault();
    onToggleStats();
  };

  // Handle share button click
  const handleShare = () => {
    setShareModalOpen(true);
  };

  // Handle share modal close
  const handleShareModalClose = () => {
    setShareModalOpen(false);
  };

  // Handle follow button click
  const handleFollow = async (e: React.MouseEvent) => {
    e.stopPropagation(); // 防止觸發父元素的點擊事件

    if (isFollowPending) return;

    setIsFollowPending(true);

    try {
      // 模擬 API 調用
      await new Promise(resolve => setTimeout(resolve, 1000));

      setIsFollowing(!isFollowing);

      message.success(
        isFollowing
          ? intl.formatMessage({
            id: 'page.video.unfollowed',
            defaultMessage: 'Unfollowed @{username}'
          }, { username: video.kolName })
          : intl.formatMessage({
            id: 'page.video.followed',
            defaultMessage: 'Followed @{username}'
          }, { username: video.kolName })
      );

      DEBUG && console.log(`${isFollowing ? 'Unfollowed' : 'Followed'} user:`, video.kolName);
    } catch (error) {
      console.error('Follow action failed:', error);
      message.error(intl.formatMessage({
        id: 'page.video.follow.error',
        defaultMessage: 'Operation failed, please try again later'
      }));
    } finally {
      setIsFollowPending(false);
    }
  };

  // Handle profile click
  const handleProfileClick = () => {
    history.push(`/user/${video.userId}`);
  };

  // Detect media type and codec information
  const detectMediaInfo = useCallback((videoElement: HTMLVideoElement, videoUrl: string) => {
    try {
      // Extract file extension and container format
      const url = new URL(videoUrl);
      const pathname = url.pathname.toLowerCase();
      const extension = pathname.split('.').pop() || 'unknown';

      // Determine container format
      let container = 'unknown';
      let expectedMimeType = 'unknown';

      switch (extension) {
        case 'mp4':
          container = 'MP4';
          expectedMimeType = 'video/mp4';
          break;
        case 'webm':
          container = 'WebM';
          expectedMimeType = 'video/webm';
          break;
        case 'mov':
          container = 'QuickTime';
          expectedMimeType = 'video/quicktime';
          break;
        case 'avi':
          container = 'AVI';
          expectedMimeType = 'video/avi';
          break;
        case 'm3u8':
          container = 'HLS';
          expectedMimeType = 'application/x-mpegURL';
          break;
        case 'mpd':
          container = 'DASH';
          expectedMimeType = 'application/dash+xml';
          break;
        default:
          container = extension.toUpperCase();
          expectedMimeType = `video/${extension}`;
      }

      // Test browser support for different codecs
      const testCodecs = [
        'video/mp4; codecs="avc1.42E01E"', // H.264 Baseline
        'video/mp4; codecs="avc1.4D401F"', // H.264 Main
        'video/mp4; codecs="avc1.64001F"', // H.264 High
        'video/mp4; codecs="hev1.1.6.L93.B0"', // H.265/HEVC
        'video/webm; codecs="vp8"', // VP8
        'video/webm; codecs="vp9"', // VP9
        'video/webm; codecs="av01.0.05M.08"', // AV1
      ];

      let detectedCodec = 'unknown';
      let canPlayResult = 'unknown';

      // Test the expected MIME type
      if (videoElement.canPlayType) {
        canPlayResult = videoElement.canPlayType(expectedMimeType);

        // Test specific codecs
        for (const codecTest of testCodecs) {
          const support = videoElement.canPlayType(codecTest);
          if (support === 'probably' || support === 'maybe') {
            detectedCodec = codecTest.split('codecs="')[1]?.split('"')[0] || 'unknown';
            break;
          }
        }
      }

      // Detect iOS specific issues
      const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
      const isSafari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent);

      let isSupported = true;
      const supportIssues: string[] = [];

      if (isIOS) {
        // iOS has specific requirements
        if (container === 'WebM') {
          isSupported = false;
          supportIssues.push('WebM not supported on iOS');
        };
        if (container === 'AVI') {
          isSupported = false;
          supportIssues.push('AVI not supported on iOS');
        };
        if (detectedCodec.includes('vp8') || detectedCodec.includes('vp9')) {
          isSupported = false;
          supportIssues.push('VP8/VP9 codecs not supported on iOS');
        };
      };

      const newMediaInfo = {
        url: videoUrl,
        type: extension,
        codec: detectedCodec,
        container,
        canPlay: canPlayResult,
        isSupported,
        userAgent: navigator.userAgent,
        mimeType: expectedMimeType,
      };

      console.log('📱 [MEDIA-DETECT] Media info for video:', video.id, {
        ...newMediaInfo,
        supportIssues: supportIssues.join(', ') || 'none',
        isIOS,
        isSafari,
      });

      setMediaInfo(newMediaInfo);
      return newMediaInfo;
    } catch (error) {
      DEBUG && console.error('📱 [MEDIA-DETECT] Failed to detect media info:', error);
      return null;
    }
  }, [video.id]);

  return (
    <div
      className="relative h-full w-full bg-black flex items-center justify-center"
      style={{
        // Force container to maintain position
        position: 'relative',
        overflow: 'hidden',
        isolation: 'isolate',
        // Prevent scrolling on touch devices
        touchAction: 'pan-y pinch-zoom',
        WebkitTouchCallout: 'none',
        WebkitUserSelect: 'none',
        userSelect: 'none',
      }}
    >
      {/* Background blur effect for landscape/iPad mode */}
      {shouldUseContainMode && (
        <LoadVideo
          video={video.url}
          fallback={require("@/assets/skeleton/video.png")}
          aspectRatio="16/9"
          controls={true}
          enableCache={true}
          loop={true}
          playsInline={true}
          className="absolute inset-0 h-full w-full object-cover opacity-30 blur-xl scale-110"
          style={{
            filter: 'blur(20px) brightness(0.3) saturate(1.2)',
            transform: 'scale(1.1)',
            zIndex: 1,
          }}
        />
      )}

      <LoadVideo
        ref={videoRef}
        video={video.url}
        poster={showPoster ? video.tokenImageUrl : undefined}
        fallback={require("@/assets/skeleton/video.png")}
        aspectRatio={shouldUseContainMode ? "16/9" : "9/16"}
        autoPlay={isActive}
        muted={isMuted}
        loop={true}
        controls={false}
        playsInline={true}
        enableCache={true}
        preload={priority <= 1}
        onLoadedData={handleLoadedData}
        onPlay={handlePlay}
        onPause={handlePause}
        onClick={togglePlay}
        className={`h-full w-full ${shouldUseContainMode ? 'object-contain' : 'object-cover'}`}
        style={{
          objectFit: shouldUseContainMode ? 'contain' : 'cover',
          WebkitTransform: 'translateZ(0)',
          transform: 'translateZ(0)',
          zIndex: shouldUseContainMode ? 2 : 1,
          position: 'relative',
          maxHeight: '100%',
          maxWidth: '100%',
        }}
      />

      {/* Video Stats Overlay (Debug Mode) */}
      {showStats && isActive && (
        <div className="absolute top-30 right-4 bg-black/80 backdrop-blur-sm text-white text-xs font-mono p-3 rounded-lg max-w-[300px] z-20">
          <div className="mb-2 font-bold text-green-400">Video Stats</div>
          <div className="space-y-1">
            <div className="flex justify-between gap-4">
              <span className="text-gray-400">Resolution:</span>
              <span className="text-green-400">{videoStats.resolution}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-gray-400">Duration:</span>
              <span>{videoStats.duration}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-gray-400">Current:</span>
              <span>{videoStats.currentTime}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-gray-400">Buffer:</span>
              <span
                className={
                  parseFloat(videoStats.bufferHealth) > 2
                    ? 'text-green-400'
                    : 'text-yellow-400'
                }
              >
                {videoStats.bufferHealth}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-gray-400">Network:</span>
              <span
                className={
                  videoStats.networkState === 'LOADING'
                    ? 'text-yellow-400'
                    : 'text-green-400'
                }
              >
                {videoStats.networkState}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-gray-400">Ready:</span>
              <span
                className={
                  videoStats.readyState === 'ENOUGH'
                    ? 'text-green-400'
                    : 'text-yellow-400'
                }
              >
                {videoStats.readyState}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-gray-400">Playback:</span>
              <span>{videoStats.bitrate}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-gray-400">Video ID:</span>
              <span>{video.id}</span>
            </div>
          </div>

          {/* Media Info Section */}
          <div className="mt-2 pt-2 border-t border-gray-600">
            <div className="mb-2 font-bold text-blue-400">Media Info</div>
            <div className="space-y-1">
              <div className="flex justify-between gap-4">
                <span className="text-gray-400">Container:</span>
                <span className={mediaInfo.isSupported ? 'text-green-400' : 'text-red-400'}>
                  {mediaInfo.container}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-gray-400">Type:</span>
                <span>{mediaInfo.type}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-gray-400">MIME:</span>
                <span className="text-xs">{mediaInfo.mimeType}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-gray-400">Codec:</span>
                <span className="text-xs">{mediaInfo.codec}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-gray-400">Can Play:</span>
                <span className={
                  mediaInfo.canPlay === 'probably' ? 'text-green-400' :
                    mediaInfo.canPlay === 'maybe' ? 'text-yellow-400' : 'text-red-400'
                }>
                  {mediaInfo.canPlay}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-gray-400">iOS Support:</span>
                <span className={mediaInfo.isSupported ? 'text-green-400' : 'text-red-400'}>
                  {mediaInfo.isSupported ? 'YES' : 'NO'}
                </span>
              </div>
              {!mediaInfo.isSupported && (
                <div className="text-red-400 text-xs mt-1 p-2 bg-red-500/10 rounded">
                  ⚠️ This video format may not play on iOS devices
                </div>
              )}
            </div>
          </div>

          <div className="mt-2 pt-2 border-t border-gray-600 text-[10px] text-gray-400">
            Double tap to toggle stats
          </div>
        </div>
      )}

      {/* Loading indicator */}
      {(isLoading || isBuffering) && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/50">
          <div className="flex flex-col items-center gap-2">
            <div className="w-12 h-12 border-3 border-white border-t-transparent rounded-full animate-spin" />
            {/* Buffer progress */}
            {bufferProgress > 0 && bufferProgress < 100 && (
              <div className="w-24 h-1 bg-white/20 rounded-full overflow-hidden">
                <div
                  className="h-full bg-white transition-all duration-300"
                  style={{ width: `${bufferProgress}%` }}
                />
              </div>
            )}
          </div>
        </div>
      )}

      {/* Right side actions */}
      <div className={`absolute right-4 flex flex-col items-center gap-10 ${shouldUseContainMode ? 'top-1/2 -translate-y-1/2' : 'top-1/2'} z-10`}>
        {/* Profile */}
        <div className='relative'>
          <button onClick={() => history.push(`/user/${video.userId}`)}>
            <div className="w-11 h-11 rounded-full bg-gray-500 border-2 border-white overflow-hidden">
              <img
                src={video.kolImageUrl}
                alt={video.kolDid || video.kolName}
                className="w-full h-full object-cover"
              />
            </div>
          </button>
          <button
            onClick={handleOptimisticFollow}
            // disabled={isFollowing}
          >
            <div className={`absolute -bottom-2 left-1/2 transform -translate-x-1/2 rounded-full p-[6px] ${
              followState ? 'bg-purple-500' : 'bg-purple-500'
            }`}>
              {followState ? (
                <FaCheck className="w-2 h-2 text-white" />
              ) : (
                <FaPlus className="w-2 h-2 text-white" />
              )}
            </div>
          </button>
        </div>


        {/* Like */}
        <div className="flex flex-col items-center">
          <button
            onClick={handleLike}
            className={`p-2 transition-all duration-300 ${isLikePending
              ? 'scale-110 animate-pulse'
              : 'active:scale-95 hover:scale-105'
              }`}
            disabled={isLikePending}
          >
            <div className="relative">
              <FaHeart
                className={`w-8 h-8 transition-all duration-300 ${isLikePending ? 'opacity-70' : 'opacity-100'
                  }`}
                fill={isLiked ? '#ef4444' : 'white'}
              />
            </div>
          </button>
          <span className={`text-white text-sm transition-all duration-300 ${isLikePending ? 'text-white/70' : 'text-white'
            }`}>
            {formatNumber(likeCount)}
          </span>
        </div>

        {/* Comment */}
        {/* <div className="flex flex-col items-center">
          <button className="p-2">
            <CommentIcon className="w-8 h-8" />
          </button>
          <span className="text-white text-sm">
            {formatNumber(video.commentCount)}
          </span>
        </div> */}

        {/* Share */}
        <div className="flex flex-col items-center">
          <button onClick={handleShare}>
            <FaShare className="w-[30px] h-[30px] text-shadow-2xs" />
          </button>
          <span className="text-white font-normal text-xs text-shadow-2xs">
            {formatNumber(video.shareCount).split('.')[0]}
          </span>
        </div>

        {/* Boom */}
        <div className="flex flex-col items-center">
          <button
            className="rounded-lg hover:scale-110 transition-transform duration-200 active:scale-95"
            onClick={handleBoom}
            title={intl.formatMessage({
              id: 'page.video.tooltips.trade',
              defaultMessage: 'Trade ${symbol} token'
            }, { symbol: video.tokenSymbol })}
          >
            <RiTokenSwapFill className="w-[30px] h-[30px] text-shadow-2xs" />
          </button>
          <span className="text-white font-normal text-xs text-shadow-2xs">
            Bo&om
          </span>
        </div>
      </div>

      {/* Bottom info */}
      <div className={`absolute bottom-0 left-0 pt-8 pb-4 px-4 ${shouldUseContainMode ? 'right-20' : 'right-16'} z-10`}>
        {/* Trading badges */}
        <div className="flex gap-3 mb-3">
          <div className="flex items-center gap-2 border border-[#7F35FF] rounded-full px-3 py-1">
            <svg
              className="w-4 h-4 text-green-500"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zM8 7a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zM14 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z" />
            </svg>
            <span className="text-green-500 text-sm font-medium">
              {/* MC: {Number(video.basicTokenInfo?.marketCap || 0) < 1 ? "<1$" : '$' + formatNumber(video.basicTokenInfo?.marketCap || 0)} */}
              MC: ${formatNumber(video.basicTokenInfo?.marketCap || 0)}
            </span>
          </div>
          <div className="flex items-center gap-2 border border-[#7F35FF] rounded-full px-3 py-1">
            <svg
              className="w-4 h-4 text-green-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 1-4 1-4s.343 1.657 2.657 4C15 12.343 16.657 14 16.657 14z"
              />
            </svg>
            <span className="text-green-500 text-sm font-medium">{formatPercentage(normalizePriceChange(video.basicTokenInfo?.priceChange1d))}</span>
          </div>
        </div>

        {/* User info */}
        <div className="mb-2 z-10">
          <p className="text-white text-lg font-semibold drop-shadow-lg">
            @{video.kolDid || video.kolName}
          </p>
          {/* Title Section */}
          <div className="text-white text-base drop-shadow-md leading-5">
            <div className="flex items-end gap-2 relative">
              <div className="flex-1 min-w-0">
                <p
                  className={`transition-all duration-300 ease-in-out ${!isTitleExpanded && shouldShowTitleFoldButton()
                    ? 'line-clamp-2 overflow-hidden'
                    : ''
                    }`}
                  style={{
                    display: '-webkit-box',
                    WebkitLineClamp: !isTitleExpanded && shouldShowTitleFoldButton() ? 2 : 'unset',
                    WebkitBoxOrient: 'vertical',
                    overflow: !isTitleExpanded && shouldShowTitleFoldButton() ? 'hidden' : 'visible'
                  }}
                >
                  {getTitleText()}
                </p>
              </div>
              {shouldShowTitleFoldButton() && (
                <button
                  onClick={() => setIsTitleExpanded(!isTitleExpanded)}
                  className=" text-white/70 hover:text-white text-xs font-bold px-2 py-1 transition-all duration-200 flex-shrink-0"
                  title={isTitleExpanded
                    ? intl.formatMessage({ id: 'page.video.tooltips.foldTitle', defaultMessage: 'Fold title' })
                    : intl.formatMessage({ id: 'page.video.tooltips.unfoldTitle', defaultMessage: 'Unfold title' })
                  }
                >
                  {isTitleExpanded ? 'less' : 'more'}
                </button>
              )}
            </div>
          </div>

          {/* TODO: FIX the TAG FOLD UNFOLD */}

          {/* Tags Section */}
          {video.tagInfos && video.tagInfos.length > 0 && (
            <div className="text-white/80 text-sm mt-2">
              <div className="flex items-start gap-2">
                <div className="flex-1 min-w-0">
                  <p
                    className={`transition-all duration-300 ease-in-out ${!isTagsExpanded && shouldShowTagsFoldButton()
                      ? 'line-clamp-1 overflow-hidden'
                      : ''
                      }`}
                    style={{
                      display: '-webkit-box',
                      WebkitLineClamp: !isTagsExpanded && shouldShowTagsFoldButton() ? 1 : 'unset',
                      WebkitBoxOrient: 'vertical',
                      overflow: !isTagsExpanded && shouldShowTagsFoldButton() ? 'hidden' : 'visible'
                    }}
                  >
                    {getTagsText()}
                  </p>
                </div>
                {shouldShowTagsFoldButton() && (
                  <button
                    onClick={() => setIsTagsExpanded(!isTagsExpanded)}
                    className="text-white/70 hover:text-white text-xs px-2 py-1 rounded-md transition-all duration-200 flex-shrink-0 bg-black/30 backdrop-blur-sm border border-white/10 hover:bg-black/50"
                    title={isTagsExpanded
                      ? intl.formatMessage({ id: 'page.video.tooltips.foldTags', defaultMessage: 'Fold tags' })
                      : intl.formatMessage({ id: 'page.video.tooltips.unfoldTags', defaultMessage: 'Unfold tags' })
                    }
                  >
                    {isTagsExpanded ? '↑' : '↓'}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Control buttons on left side */}
      <div className="absolute left-4 top-20 flex flex-col gap-4 z-10">
        {/* Sound indicator */}
        <button
          onClick={onToggleMute}
          onDoubleClick={handleDoubleTap}
          className="w-10 h-10 rounded-full bg-black/30 backdrop-blur-sm flex items-center justify-center"
          title={isMuted
            ? intl.formatMessage({ id: 'page.video.tooltips.unmute', defaultMessage: 'Unmute video' })
            : intl.formatMessage({ id: 'page.video.tooltips.mute', defaultMessage: 'Mute video' })
          }
        >
          {isMuted ? (
            <svg
              className="w-5 h-5 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2"
              />
            </svg>
          ) : (
            <svg
              className="w-5 h-5 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z"
              />
            </svg>
          )}
        </button>

        {/* Stats Switch Button - Dev Only */}
        {DEBUG && (
          <button
            onClick={onToggleStats}
            className="flex items-center gap-2 bg-black/30 backdrop-blur-sm px-3 py-2 rounded-full"
            title={showStats
              ? intl.formatMessage({ id: 'page.video.tooltips.hideStats', defaultMessage: 'Hide video statistics' })
              : intl.formatMessage({ id: 'page.video.tooltips.showStats', defaultMessage: 'Show video statistics' })
            }
          >
            <span className="text-white text-sm">Stats</span>
            <div
              className={`relative w-10 h-6 rounded-full transition-colors duration-200 ${showStats ? 'bg-green-500' : 'bg-gray-600'
                }`}
            >
              <div
                className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform duration-200 ${showStats ? 'left-5' : 'left-1'
                  }`}
              />
            </div>
          </button>
        )}

        {/* Show Poster Switch Button - Dev Only */}
        {DEBUG && (
          <button
            onClick={onTogglePoster}
            className="flex items-center gap-2 bg-black/30 backdrop-blur-sm px-3 py-2 rounded-full"
            title={showPoster
              ? intl.formatMessage({ id: 'page.video.tooltips.hideCover', defaultMessage: 'Hide video cover' })
              : intl.formatMessage({ id: 'page.video.tooltips.showCover', defaultMessage: 'Show video cover' })
            }
          >
            <span className="text-white text-sm">Video Cover</span>
            <div
              className={`relative w-10 h-6 rounded-full transition-colors duration-200 ${showPoster ? 'bg-green-500' : 'bg-gray-600'
                }`}
            >
              <div
                className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform duration-200 ${showPoster ? 'left-5' : 'left-1'
                  }`}
              />
            </div>
          </button>
        )}
      </div>

      {/* Share Modal */}
      <ShareModal
        open={shareModalOpen}
        onClose={handleShareModalClose}
        video={video}
      />
    </div>
  )
}


