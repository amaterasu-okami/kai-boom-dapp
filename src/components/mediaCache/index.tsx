import React, { useState, useEffect } from 'react';
import { useMediaCache } from '../../hooks/useMediaCache';

// 示例組件：使用 MediaCache Hook 的圖片組件
interface CachedImageProps {
  src: string;
  alt: string;
  className?: string;
  onLoad?: () => void;
  onError?: (error: Error) => void;
}

export const CachedImage: React.FC<CachedImageProps> = ({
  src,
  alt,
  className,
  onLoad,
  onError,
}) => {
  const { getMedia, isLoading, error } = useMediaCache();
  const [imageSrc, setImageSrc] = useState<string>('');
  const [imageError, setImageError] = useState<string>('');

  useEffect(() => {
    if (!src) return;

    const loadImage = async () => {
      try {
        setImageError('');
        const cachedSrc = await getMedia(src, 'image');
        setImageSrc(cachedSrc);
        onLoad?.();
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : '加載圖片失敗';
        setImageError(errorMessage);
        onError?.(err instanceof Error ? err : new Error(errorMessage));
      }
    };

    loadImage();
  }, [src, getMedia, onLoad, onError]);

  if (isLoading) {
    return (
      <div className={`flex items-center justify-center bg-gray-200 ${className}`}>
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error || imageError) {
    return (
      <div className={`flex items-center justify-center bg-gray-200 ${className}`}>
        <span className="text-red-500 text-sm">加載失敗</span>
      </div>
    );
  }

  if (!imageSrc) {
    return (
      <div className={`flex items-center justify-center bg-gray-200 ${className}`}>
        <span className="text-gray-500 text-sm">加載中...</span>
      </div>
    );
  }

  return (
    <img
      src={imageSrc}
      alt={alt}
      className={className}
      onLoad={onLoad}
      onError={() => setImageError('圖片加載失敗')}
    />
  );
};

// 示例組件：使用 MediaCache Hook 的視頻組件
interface CachedVideoProps {
  src: string;
  className?: string;
  controls?: boolean;
  autoPlay?: boolean;
  loop?: boolean;
  muted?: boolean;
  onLoad?: () => void;
  onError?: (error: Error) => void;
}

export const CachedVideo: React.FC<CachedVideoProps> = ({
  src,
  className,
  controls = true,
  autoPlay = false,
  loop = false,
  muted = false,
  onLoad,
  onError,
}) => {
  const { getMedia, isLoading, error } = useMediaCache();
  const [videoSrc, setVideoSrc] = useState<string>('');
  const [videoError, setVideoError] = useState<string>('');

  useEffect(() => {
    if (!src) return;

    const loadVideo = async () => {
      try {
        setVideoError('');
        const cachedSrc = await getMedia(src, 'video');
        setVideoSrc(cachedSrc);
        onLoad?.();
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : '加載視頻失敗';
        setVideoError(errorMessage);
        onError?.(err instanceof Error ? err : new Error(errorMessage));
      }
    };

    loadVideo();
  }, [src, getMedia, onLoad, onError]);

  if (isLoading) {
    return (
      <div className={`flex items-center justify-center bg-gray-200 ${className}`}>
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error || videoError) {
    return (
      <div className={`flex items-center justify-center bg-gray-200 ${className}`}>
        <span className="text-red-500 text-sm">加載失敗</span>
      </div>
    );
  }

  if (!videoSrc) {
    return (
      <div className={`flex items-center justify-center bg-gray-200 ${className}`}>
        <span className="text-gray-500 text-sm">加載中...</span>
      </div>
    );
  }

  return (
    <video
      src={videoSrc}
      className={className}
      controls={controls}
      autoPlay={autoPlay}
      loop={loop}
      muted={muted}
      onLoadedData={onLoad}
      onError={() => setVideoError('視頻加載失敗')}
    />
  );
};

// 示例組件：緩存管理面板
export const CacheManagementPanel: React.FC = () => {
  const { getCacheStats, clearCache, preloadMedia } = useMediaCache();
  const [stats, setStats] = useState({
    totalSize: 0,
    itemCount: 0,
    maxSize: 0,
    usagePercentage: 0,
  });
  const [isClearing, setIsClearing] = useState(false);

  const refreshStats = async () => {
    try {
      const newStats = await getCacheStats();
      setStats(newStats);
    } catch (error) {
      console.error('獲取緩存統計失敗:', error);
    }
  };

  const handleClearCache = async () => {
    try {
      setIsClearing(true);
      await clearCache();
      await refreshStats();
    } catch (error) {
      console.error('清除緩存失敗:', error);
    } finally {
      setIsClearing(false);
    }
  };

  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  useEffect(() => {
    refreshStats();
  }, []);

  return (
    <div className="p-6 bg-white rounded-lg shadow-md">
      <h3 className="text-lg font-semibold mb-4">媒體緩存管理</h3>

      <div className="space-y-4">
        {/* 緩存統計 */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-blue-50 p-4 rounded">
            <div className="text-sm text-blue-600">緩存項目數</div>
            <div className="text-2xl font-bold text-blue-800">{stats.itemCount}</div>
          </div>
          <div className="bg-green-50 p-4 rounded">
            <div className="text-sm text-green-600">已使用空間</div>
            <div className="text-2xl font-bold text-green-800">
              {formatBytes(stats.totalSize)}
            </div>
          </div>
        </div>

        {/* 使用率進度條 */}
        <div>
          <div className="flex justify-between text-sm mb-2">
            <span>存儲使用率</span>
            <span>{stats.usagePercentage.toFixed(1)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${Math.min(stats.usagePercentage, 100)}%` }}
            ></div>
          </div>
          <div className="text-xs text-gray-500 mt-1">
            {formatBytes(stats.totalSize)} / {formatBytes(stats.maxSize)}
          </div>
        </div>

        {/* 操作按鈕 */}
        <div className="flex space-x-4">
          <button
            onClick={refreshStats}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
          >
            刷新統計
          </button>
          <button
            onClick={handleClearCache}
            disabled={isClearing}
            className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition-colors disabled:opacity-50"
          >
            {isClearing ? '清除中...' : '清除緩存'}
          </button>
        </div>
      </div>
    </div>
  );
};

// 使用示例
export const MediaCacheExample: React.FC = () => {
  const { preloadMedia } = useMediaCache();

  // 預加載一些媒體文件
  useEffect(() => {
    const preloadFiles = async () => {
      const mediaFiles = [
        { url: 'https://example.com/image1.jpg', type: 'image' as const },
        { url: 'https://example.com/image2.jpg', type: 'image' as const },
        { url: 'https://example.com/video1.mp4', type: 'video' as const },
      ];

      for (const file of mediaFiles) {
        try {
          await preloadMedia(file.url, file.type);
        } catch (error) {
          console.error(`預加載失敗: ${file.url}`, error);
        }
      }
    };

    preloadFiles();
  }, [preloadMedia]);

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-bold">媒體緩存示例</h2>

      {/* 緩存管理面板 */}
      <CacheManagementPanel />

      {/* 圖片示例 */}
      <div>
        <h3 className="text-xl font-semibold mb-4">緩存圖片示例</h3>
        <div className="grid grid-cols-3 gap-4">
          <CachedImage
            src="https://via.placeholder.com/300x200/0066CC/FFFFFF?text=Image+1"
            alt="示例圖片 1"
            className="w-full h-48 object-cover rounded"
          />
          <CachedImage
            src="https://via.placeholder.com/300x200/CC6600/FFFFFF?text=Image+2"
            alt="示例圖片 2"
            className="w-full h-48 object-cover rounded"
          />
          <CachedImage
            src="https://via.placeholder.com/300x200/006600/FFFFFF?text=Image+3"
            alt="示例圖片 3"
            className="w-full h-48 object-cover rounded"
          />
        </div>
      </div>

      {/* 視頻示例 */}
      <div>
        <h3 className="text-xl font-semibold mb-4">緩存視頻示例</h3>
        <CachedVideo
          src="https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_1mb.mp4"
          className="w-full max-w-md rounded"
          controls
          muted
        />
      </div>
    </div>
  );
};
