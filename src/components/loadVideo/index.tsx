import React, { useEffect, useState, useCallback, useRef, forwardRef, useImperativeHandle } from "react";
import styles from "./style.less";
import classNames from "classnames";
import { useMediaCache } from "@/hooks/useMediaCache";

// LoadVideo 组件暴露给父组件的方法接口
export interface LoadVideoRef {
  // 视频控制方法
  play: () => Promise<void>;
  pause: () => void;
  getCurrentTime: () => number;
  setCurrentTime: (time: number) => void;
  getDuration: () => number;
  getVolume: () => number;
  setVolume: (volume: number) => void;

  // 状态获取方法
  isPaused: () => boolean;
  isEnded: () => boolean;
  isMuted: () => boolean;

  // 视频元素访问
  getVideoElement: () => HTMLVideoElement | null;

  // 缓存相关方法
  reloadVideo: () => void;
  clearCache: () => void;
}

interface LoadVideoProps {
  fallback?: string | null | undefined; // 回退图片或视频
  video?: string; // 视频URL
  poster?: string; // 视频封面图片
  className?: string;
  style?: React.CSSProperties;
  onClick?: (e: React.MouseEvent<HTMLDivElement>) => void;
  // 视频播放控制
  autoPlay?: boolean; // 是否自动播放
  muted?: boolean; // 是否静音
  loop?: boolean; // 是否循环播放
  controls?: boolean; // 是否显示控制栏
  playsInline?: boolean; // 是否内联播放
  // 缓存相关选项
  enableCache?: boolean; // 是否启用缓存，默认true
  preload?: boolean; // 是否预加载，默认false
  // 视频回调
  onLoadStart?: () => void;
  onLoadedData?: () => void;
  onCanPlay?: () => void;
  onPlay?: () => void;
  onPause?: () => void;
  onEnded?: () => void;
  onError?: (error: any) => void;
  // 显示选项
  showPoster?: boolean; // 是否显示封面
  aspectRatio?: string; // 宽高比，如 "16/9", "1/1", "9/16"
}

const LoadVideo = forwardRef<LoadVideoRef, LoadVideoProps>(({
  fallback,
  video,
  poster,
  className,
  style,
  onClick,
  autoPlay = false,
  muted = true, // 默认静音以支持自动播放
  loop = false,
  controls = false,
  playsInline = true,
  enableCache = true, // 默认启用缓存
  preload = false, // 默认不预加载
  onLoadStart,
  onLoadedData,
  onCanPlay,
  onPlay,
  onPause,
  onEnded,
  onError,
  showPoster = true,
  aspectRatio = "16/9",
}, ref) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [visible, setVisible] = useState<boolean>(false);
  const [loaded, setLoaded] = useState<boolean>(false);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [cachedVideoSrc, setCachedVideoSrc] = useState<string>('');
  const [cachedPosterSrc, setCachedPosterSrc] = useState<string>('');
  const [cacheError, setCacheError] = useState<boolean>(false);
  const [hasError, setHasError] = useState<boolean>(false);

  // 使用缓存hook
  const { getMedia, preloadMedia, isLoading: isCacheLoading, error: cacheHookError } = useMediaCache();

  // 缓存视频加载逻辑
  const loadCachedVideo = useCallback(async (videoUrl: string) => {
    if (!enableCache) {
      setCachedVideoSrc(videoUrl);
      return;
    }

    try {
      setCacheError(false);
      setIsLoading(true);
      const cachedSrc = await getMedia(videoUrl, 'video');
      setCachedVideoSrc(cachedSrc);
    } catch (error) {
      console.warn('LoadVideo: 视频缓存加载失败，回退到原始URL:', error);
      setCacheError(true);
      setCachedVideoSrc(videoUrl); // 回退到原始URL
    } finally {
      setIsLoading(false);
    }
  }, [enableCache, getMedia]);

  // 缓存封面图片加载逻辑
  const loadCachedPoster = useCallback(async (posterUrl: string) => {
    if (!enableCache) {
      setCachedPosterSrc(posterUrl);
      return;
    }

    try {
      const cachedSrc = await getMedia(posterUrl, 'image');
      setCachedPosterSrc(cachedSrc);
    } catch (error) {
      console.warn('LoadVideo: 封面图片缓存加载失败，回退到原始URL:', error);
      setCachedPosterSrc(posterUrl); // 回退到原始URL
    }
  }, [enableCache, getMedia]);

  // 使用 useImperativeHandle 暴露方法给父组件
  useImperativeHandle(ref, () => ({
    // 视频控制方法
    play: async () => {
      if (videoRef.current) {
        return await videoRef.current.play();
      }
      return Promise.reject(new Error('Video element not available'));
    },

    pause: () => {
      if (videoRef.current) {
        videoRef.current.pause();
      }
    },

    getCurrentTime: () => {
      return videoRef.current?.currentTime || 0;
    },

    setCurrentTime: (time: number) => {
      if (videoRef.current) {
        videoRef.current.currentTime = time;
      }
    },

    getDuration: () => {
      return videoRef.current?.duration || 0;
    },

    getVolume: () => {
      return videoRef.current?.volume || 0;
    },

    setVolume: (volume: number) => {
      if (videoRef.current) {
        videoRef.current.volume = Math.max(0, Math.min(1, volume));
      }
    },

    // 状态获取方法
    isPaused: () => {
      return videoRef.current?.paused ?? true;
    },

    isEnded: () => {
      return videoRef.current?.ended ?? false;
    },

    isMuted: () => {
      return videoRef.current?.muted ?? true;
    },

    // 视频元素访问
    getVideoElement: () => {
      return videoRef.current;
    },

    // 缓存相关方法
    reloadVideo: () => {
      if (video) {
        setCachedVideoSrc('');
        setCacheError(false);
        setHasError(false);
        setLoaded(false);
        loadCachedVideo(video);
      }
    },

    clearCache: () => {
      setCachedVideoSrc('');
      setCachedPosterSrc('');
      setCacheError(false);
    },
  }), [video, loadCachedVideo]);

  // 预加载逻辑
  useEffect(() => {
    if (preload && video && enableCache) {
      preloadMedia(video, 'video').catch(error => {
        console.warn('LoadVideo: 视频预加载失败:', error);
      });
    }
    if (preload && poster && enableCache) {
      preloadMedia(poster, 'image').catch(error => {
        console.warn('LoadVideo: 封面预加载失败:', error);
      });
    }
  }, [preload, video, poster, enableCache, preloadMedia]);

  // 主视频加载逻辑
  useEffect(() => {
    if (video) {
      loadCachedVideo(video);
    }
  }, [video, loadCachedVideo]);

  // 封面图片加载逻辑
  useEffect(() => {
    if (poster) {
      loadCachedPoster(poster);
    }
  }, [poster, loadCachedPoster]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(true);
    }, 100);

    return () => {
      clearTimeout(timer);
    };
  }, []);

  // 视频事件处理
  const handleLoadStart = () => {
    setIsLoading(true);
    setHasError(false);
    onLoadStart?.();
  };

  const handleLoadedData = () => {
    setLoaded(true);
    setIsLoading(false);
    onLoadedData?.();
  };

  const handleCanPlay = () => {
    setIsLoading(false);
    onCanPlay?.();
  };

  const handlePlay = () => {
    setIsPlaying(true);
    onPlay?.();
  };

  const handlePause = () => {
    setIsPlaying(false);
    onPause?.();
  };

  const handleEnded = () => {
    setIsPlaying(false);
    onEnded?.();
  };

  const handleError = (error: any) => {
    setHasError(true);
    setIsLoading(false);
    setLoaded(false);

    // 如果缓存视频加载失败且不是缓存错误，尝试使用原始URL
    if (enableCache && cachedVideoSrc && !cacheError && video && cachedVideoSrc !== video) {
      console.warn('LoadVideo: 缓存视频加载失败，尝试原始URL');
      setCachedVideoSrc(video);
      setCacheError(true);
      setHasError(false);
      return;
    }

    onError?.(error);
  };

  const handleVideoClick = (e: React.MouseEvent<HTMLDivElement>) => {
    // 如果点击了视频本身且没有显示控制栏，则切换播放状态
    if (!controls && videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play().catch(console.error);
      }
    }
    onClick?.(e);
  };

  // 确定要显示的视频源和封面源
  const videoSource = cachedVideoSrc || video;
  const posterSource = cachedPosterSrc || poster;

  // 缓存状态指示器 (仅在开发环境显示)
  const showCacheIndicator = process.env.NODE_ENV === 'development' && enableCache;

  // 如果还没有显示，显示回退内容
  if (!visible) {
    return (
      <div
        className={classNames(styles.loadVideoContainer, className)}
        style={{
          ...style,
          aspectRatio: aspectRatio
        }}
      >
        {fallback && (
          <div className={classNames(styles.loadVideoFallback)}>
            {fallback.match(/\.(mp4|webm|ogg|mov)$/i) ? (
              <video
                src={fallback}
                muted
                loop
                playsInline
                className="w-full h-full object-cover"
              />
            ) : (
              <img
                src={fallback}
                alt="loading"
                className="w-full h-full object-cover"
              />
            )}
          </div>
        )}
        {!fallback && (
          <div className={classNames(styles.loadVideoFallback)}>
            <img
              src={require("@/assets/skeleton/video.png")}
              alt="loading"
              className="w-full h-full object-cover"
            />
          </div>
        )}
        {/* 缓存状态指示器 - 加载中 */}
        {showCacheIndicator && isCacheLoading && (
          <div className="absolute top-1 right-1 w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
        )}
      </div>
    );
  }

  return (
    <div
      className={classNames(styles.loadVideoContainer, className)}
      style={{
        ...style,
        aspectRatio: aspectRatio
      }}
      onClick={handleVideoClick}
    >
      {/* 回退内容 */}
      {fallback && (
        <div className={classNames(styles.loadVideoFallback)}>
          {fallback.match(/\.(mp4|webm|ogg|mov)$/i) ? (
            <video
              src={fallback}
              muted
              loop
              playsInline
              className="w-full h-full object-cover"
            />
          ) : (
            <img
              src={fallback}
              alt="fallback"
              className="w-full h-full object-cover"
            />
          )}
        </div>
      )}
      {!fallback && (
        <div className={classNames(styles.loadVideoFallback)}>
          <img
            src={require("@/assets/skeleton/video.png")}
            alt="fallback"
            className="w-full h-full object-cover"
          />
        </div>
      )}

      {/* 主视频 */}
      {videoSource && (
        <video
          ref={videoRef}
          src={videoSource}
          poster={showPoster ? posterSource : undefined}
          autoPlay={autoPlay}
          muted={muted}
          loop={loop}
          controls={controls}
          playsInline={playsInline}
          preload={preload ? "auto" : "metadata"}
          className={classNames(
            styles.loadVideo,
            loaded && !hasError ? styles.loadVideoVisible : "",
          )}
          onLoadStart={handleLoadStart}
          onLoadedData={handleLoadedData}
          onCanPlay={handleCanPlay}
          onPlay={handlePlay}
          onPause={handlePause}
          onEnded={handleEnded}
          onError={handleError}
          webkit-playsinline="true"
          x5-playsinline="true"
          x5-video-player-type="h5"
          x5-video-player-fullscreen="false"
        />
      )}

      {/* 加载指示器 */}
      {isLoading && !hasError && (
        <div className={classNames(styles.loadingIndicator)}>
          <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {/* 错误指示器 */}
      {hasError && (
        <div className={classNames(styles.errorIndicator)}>
          <div className="text-white text-sm bg-red-500/80 px-2 py-1 rounded">
            Video load failed
          </div>
        </div>
      )}

      {/* 播放指示器 */}
      {!controls && !isLoading && !hasError && (
        <div className={classNames(styles.playIndicator, isPlaying ? styles.playing : '')}>
          {!isPlaying && (
            <div className="w-12 h-12 bg-black/50 rounded-full flex items-center justify-center">
              <div className="w-0 h-0 border-l-[8px] border-l-white border-y-[6px] border-y-transparent ml-1" />
            </div>
          )}
        </div>
      )}

      {/* 缓存状态指示器 (仅开发环境) */}
      {showCacheIndicator && (
        <div className="absolute top-1 right-1 flex flex-col space-y-1">
          {/* 缓存加载中 */}
          {isCacheLoading && (
            <div
              className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"
              title="Caching video"
            />
          )}

          {/* 缓存成功 */}
          {!isCacheLoading && cachedVideoSrc && !cacheError && cachedVideoSrc.startsWith('blob:') && (
            <div
              className="w-2 h-2 bg-green-500 rounded-full"
              title="Loaded from cache"
            />
          )}

          {/* 缓存失败 */}
          {cacheError && (
            <div
              className="w-2 h-2 bg-yellow-500 rounded-full"
              title="Cache failed, using original URL"
            />
          )}

          {/* Hook错误 */}
          {cacheHookError && (
            <div
              className="w-2 h-2 bg-red-500 rounded-full"
              title="Cache hook error"
            />
          )}
        </div>
      )}
    </div>
  );
});

LoadVideo.displayName = 'LoadVideo';

export default LoadVideo;
