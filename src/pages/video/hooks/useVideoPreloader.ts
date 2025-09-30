import { useEffect, useRef, useState } from 'react';
import { VideoTypes } from '@/types/video';
import { useNetworkDetector } from '@/hooks/useNetworkDetector';
import { DEBUG } from '@/constants/env';

interface PreloadConfig {
  maxPreloadCount: number;
  preloadStrategy: 'aggressive' | 'balanced' | 'conservative';
  bufferTime: number; // seconds to buffer
}

export function useVideoPreloader(
  videos: VideoTypes.Video[],
  currentIndex: number,
  config: PreloadConfig = {
    maxPreloadCount: 3,
    preloadStrategy: 'balanced',
    bufferTime: 5,
  },
) {
  const { networkInfo } = useNetworkDetector();
  const videoCache = useRef<Map<string, HTMLVideoElement>>(new Map());
  const [networkSpeed, setNetworkSpeed] = useState<'fast' | 'slow' | 'unknown'>(
    'unknown',
  );

  // Update network speed based on enhanced network detector
  useEffect(() => {
    const speed = networkInfo.downloadSpeed || networkInfo.downlink || 0
    const quality = networkInfo.quality

    if (quality === 'excellent' || quality === 'good' || speed > 5) {
      setNetworkSpeed('fast');
    } else if (quality === 'fair' || speed > 1) {
      setNetworkSpeed('slow');
    } else {
      setNetworkSpeed('unknown');
    };

    DEBUG && console.log('📡 [PRELOAD] Network updated:', {
      quality: networkInfo.quality,
      speed: speed.toFixed(1) + 'Mbps',
      latency: networkInfo.latency + 'ms',
      networkSpeed,
    });
  }, [networkInfo, networkSpeed]);

  // Adjust preload count based on network speed and strategy
  const getPreloadCount = () => {
    const { maxPreloadCount, preloadStrategy } = config;

    if (networkSpeed === 'slow') {
      return Math.max(1, Math.floor(maxPreloadCount / 2));
    };

    switch (preloadStrategy) {
      case 'aggressive':
        return maxPreloadCount + 1;
      case 'conservative':
        return Math.max(1, maxPreloadCount - 1);
      default:
        return maxPreloadCount;
    };
  };

  // Preload videos based on current index
  useEffect(() => {
    const preloadCount = getPreloadCount();
    const preloadIndices: number[] = [];

    // Add current video
    preloadIndices.push(currentIndex);

    // Add next videos
    for (let i = 1; i <= preloadCount; i++) {
      const nextIndex = currentIndex + i;
      if (nextIndex < videos.length) {
        preloadIndices.push(nextIndex);
      };
    };

    // Add previous video (for smooth backward scrolling)
    const prevIndex = currentIndex - 1
    if (prevIndex >= 0) {
      preloadIndices.push(prevIndex);
    };

    // Log preloading strategy
    DEBUG && console.log('🎯 [PRELOAD] Strategy:', config.preloadStrategy);
    DEBUG && console.log('📊 [PRELOAD] Network speed:', networkSpeed);
    DEBUG && console.log('🔢 [PRELOAD] Max preload count:', preloadCount);
    DEBUG && console.log('📍 [PRELOAD] Current video index:', currentIndex);
    DEBUG && console.log('📋 [PRELOAD] Videos to preload:', preloadIndices);

    // Preload videos
    preloadIndices.forEach((index) => {
      const video = videos[index]
      if (!video) {
        DEBUG && console.log(`⚠️ [PRELOAD] Video at index ${index} not found`);
        return;
      };

      const videoUrl = video.url
      if (!videoUrl) {
        DEBUG && console.log(`⚠️ [PRELOAD] Video ${video.id} has no URL`);
        return;
      };

      // Check if already cached
      if (!videoCache.current.has(videoUrl)) {
        const videoElement = document.createElement('video');
        videoElement.src = videoUrl;
        const preloadType = index === currentIndex ? 'auto' : 'metadata';
        videoElement.preload = preloadType;
        videoElement.muted = true;
        videoElement.playsInline = true;

        DEBUG && console.log(`🎬 [PRELOAD] Loading video ${video.id} (index: ${index})`);
        DEBUG && console.log(`   📁 [PRELOAD] Preload type: ${preloadType}`);
        DEBUG && console.log(`   🔗 [PRELOAD] URL: ${videoUrl.substring(0, 50)}...`);
        DEBUG && console.log(
          `   📏 [PRELOAD] Distance from current: ${Math.abs(index - currentIndex)}`,
        );

        // For current and next video, buffer more aggressively
        if (index === currentIndex || index === currentIndex + 1) {
          videoElement.addEventListener('loadeddata', () => {
            DEBUG && console.log(`✅ [PRELOAD] Video ${video.id} loaded data successfully`);
            // Try to buffer specified seconds
            if (videoElement.duration > config.bufferTime) {
              videoElement.currentTime = config.bufferTime;
              videoElement.currentTime = 0;
              DEBUG && console.log(
                `⏩ [PRELOAD] Buffered ${config.bufferTime}s for video ${video.id}`,
              );
            };
          });

          videoElement.addEventListener('error', (e) => {
            DEBUG && console.error(`❌ [PRELOAD] Error loading video ${video.id}:`, e);
          });
        };

        videoCache.current.set(videoUrl, videoElement)
      } else {
        DEBUG && console.log(`♻️ [PRELOAD] Video ${video.id} already cached (index: ${index})`);
      };
    });

    // Clean up old cached videos to save memory
    const maxCacheSize = preloadCount * 2 + 2
    if (videoCache.current.size > maxCacheSize) {
      DEBUG && console.log(
        `🧹 [PRELOAD] Cache cleanup needed. Current size: ${videoCache.current.size}, Max: ${maxCacheSize}`,
      );

      const urlsToKeep = new Set(
        preloadIndices
          .filter((i) => videos[i])
          .map((i) => videos[i].url)
          .filter(Boolean),
      );

      const urlsToDelete: string[] = [];
      videoCache.current.forEach((video, url) => {
        if (!urlsToKeep.has(url)) {
          urlsToDelete.push(url);
          video.src = '';
          video.load();
          videoCache.current.delete(url);
        };
      });

      DEBUG && console.log(`🗑️ [PRELOAD] Cleaned up ${urlsToDelete.length} cached videos`);
      DEBUG && console.log(`📦 [PRELOAD] Cache size after cleanup: ${videoCache.current.size}`);
    };
  }, [currentIndex, videos, config, networkSpeed]);

  // Get preload info for a specific video
  const getVideoPreloadInfo = (index: number) => {
    const distance = Math.abs(index - currentIndex);
    const preloadCount = getPreloadCount();

    if (distance === 0) {
      return {
        preload: true,
        priority: 0,
        preloadType: 'auto' as const,
      };
    } else if (distance === 1) {
      return {
        preload: true,
        priority: 1,
        preloadType: 'auto' as const,
      }
    } else if (distance <= preloadCount) {
      return {
        preload: true,
        priority: distance,
        preloadType: 'metadata' as const,
      };
    };

    return {
      preload: false,
      priority: 999,
      preloadType: 'none' as const,
    };
  };

  // Check if a video is cached
  const isVideoCached = (videoUrl: string) => {
    return videoCache.current.has(videoUrl);
  };

  // Get buffered percentage for a video
  const getBufferedPercentage = (videoElement: HTMLVideoElement) => {
    if (videoElement.duration === 0) return 0;

    const buffered = videoElement.buffered;
    if (buffered.length === 0) return 0;

    const bufferedEnd = buffered.end(buffered.length - 1);
    return (bufferedEnd / videoElement.duration) * 100;
  }

  return {
    getVideoPreloadInfo,
    isVideoCached,
    getBufferedPercentage,
    networkSpeed,
    videoCache: videoCache.current,
  }
}
