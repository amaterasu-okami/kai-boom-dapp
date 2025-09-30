import React, { useEffect, useState, useCallback } from "react";
import styles from "./style.less";
import { Image } from "antd";
import classNames from "classnames";
import { ImagePreviewType } from "rc-image";
import { useMediaCache } from "@/hooks/useMediaCache";

interface LoadImageProps {
  fallback?: string | null | undefined;
  image?: string;
  bgBlack?: boolean;
  className?: string;
  style?: React.CSSProperties;
  preview?: boolean | ImagePreviewType;
  onClick?: (e: React.MouseEvent<HTMLDivElement>) => void;
  // 新增缓存相关选项
  enableCache?: boolean; // 是否启用缓存，默认true
  preload?: boolean; // 是否预加载，默认false
}

const LoadImage: React.FC<LoadImageProps> = ({
  fallback,
  image,
  bgBlack = false,
  className,
  style,
  preview = false,
  onClick,
  enableCache = true, // 默认启用缓存
  preload = false, // 默认不预加载
}) => {
  const [visible, setVisible] = useState<boolean>(false);
  const [loaded, setLoaded] = useState<boolean>(false);
  const [cachedImageSrc, setCachedImageSrc] = useState<string>('');
  const [cacheError, setCacheError] = useState<boolean>(false);

  // 使用缓存hook
  const { getMedia, preloadMedia, isLoading: isCacheLoading, error: cacheHookError } = useMediaCache();

  // 缓存图片加载逻辑
  const loadCachedImage = useCallback(async (imageUrl: string) => {
    if (!enableCache) {
      setCachedImageSrc(imageUrl);
      return;
    }

    try {
      setCacheError(false);
      const cachedSrc = await getMedia(imageUrl, 'image');
      setCachedImageSrc(cachedSrc);
    } catch (error) {
      console.warn('LoadImage: 缓存加载失败，回退到原始URL:', error);
      setCacheError(true);
      setCachedImageSrc(imageUrl); // 回退到原始URL
    }
  }, [enableCache, getMedia]);

  // 预加载逻辑
  useEffect(() => {
    if (preload && image && enableCache) {
      preloadMedia(image, 'image').catch(error => {
        console.warn('LoadImage: 预加载失败:', error);
      });
    }
  }, [preload, image, enableCache, preloadMedia]);

  // 主图片加载逻辑
  useEffect(() => {
    if (image) {
      loadCachedImage(image);
    }
  }, [image, loadCachedImage]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(true);
    }, 100);

    return () => {
      clearTimeout(timer);
    };
  }, []);

  // 确定要显示的图片源
  const imageSource = cachedImageSrc || image;

  // 缓存状态指示器 (仅在开发环境显示)
  const showCacheIndicator = process.env.NODE_ENV === 'development' && enableCache;

  if (!visible) {
    return (
      <div
        className={classNames(styles.loadImageContainer, className)}
        style={style}
      >
        <Image
          src={fallback ? fallback : require("@/assets/skeleton/avatar.png")}
          preview={false}
          rootClassName={classNames(
            styles.loadImageFallback,
            bgBlack ? styles.loadImageBlack : "",
          )}
        />
        {/* 缓存状态指示器 - 加载中 */}
        {showCacheIndicator && isCacheLoading && (
          <div className="absolute top-1 right-1 w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
        )}
      </div>
    );
  }

  return (
    <div className={classNames(styles.loadImageContainer, className)} style={style}>
      {/* 回退图片 */}
      <Image
        src={fallback ? fallback : require("@/assets/skeleton/avatar.png")}
        preview={false}
        rootClassName={classNames(
          styles.loadImageFallback,
          bgBlack ? styles.loadImageBlack : "",
        )}
        loading="lazy"
      />

      {/* 主图片 */}
      {imageSource && (
        <Image
          preview={preview}
          src={imageSource}
          rootClassName={classNames(
            styles.loadImage,
            loaded ? styles.loadImageVisible : "",
          )}
          loading="lazy"
          onLoad={() => {
            setLoaded(true);
          }}
          onError={() => {
            setLoaded(false);
            // 如果缓存图片加载失败且不是缓存错误，尝试使用原始URL
            if (enableCache && cachedImageSrc && !cacheError && image && cachedImageSrc !== image) {
              console.warn('LoadImage: 缓存图片加载失败，尝试原始URL');
              setCachedImageSrc(image);
              setCacheError(true);
            }
          }}
          onEmptied={() => {
            setLoaded(false);
          }}
          onClick={onClick}
        />
      )}

      {/* 缓存状态指示器 (仅开发环境) */}
      {showCacheIndicator && (
        <div className="absolute top-1 right-1 flex flex-col space-y-1">
          {/* 缓存加载中 */}
          {isCacheLoading && (
            <div
              className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"
              title="缓存加载中"
            ></div>
          )}

          {/* 缓存成功 */}
          {!isCacheLoading && cachedImageSrc && !cacheError && cachedImageSrc.startsWith('blob:') && (
            <div
              className="w-2 h-2 bg-green-500 rounded-full"
              title="从缓存加载"
            ></div>
          )}

          {/* 缓存失败 */}
          {cacheError && (
            <div
              className="w-2 h-2 bg-yellow-500 rounded-full"
              title="缓存失败，使用原始URL"
            ></div>
          )}

          {/* Hook错误 */}
          {cacheHookError && (
            <div
              className="w-2 h-2 bg-red-500 rounded-full"
              title="缓存Hook错误"
            ></div>
          )}
        </div>
      )}
    </div>
  );
};

export default LoadImage;