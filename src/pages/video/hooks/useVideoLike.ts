/**
 * 视频点赞 Hook
 *
 * Features:
 * - Optimistic UI updates for instant feedback.
 * - Debounces API calls to prevent spamming.
 * - Reverts state on API error.
 * - Automatically syncs with server data.
 */

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState, useEffect, useRef, useCallback } from 'react';
import { tradingService } from '@/services/http/vn/trading.service';
import { VideoTypes } from '@/types/video';

interface UseVideoLikeParams {
  video: VideoTypes.Video;
}

export const useVideoLike = ({ video }: UseVideoLikeParams) => {
  const queryClient = useQueryClient();

  const [optimisticState, setOptimisticState] = useState({
    isLiked: video.isLike || false,
    likeCount: video.likeCount || 0,
  });

  const debounceTimer = useRef<NodeJS.Timeout | null>(null);

  // Sync with server state when video prop changes
  useEffect(() => {
    setOptimisticState({
      isLiked: video.isLike || false,
      likeCount: video.likeCount || 0,
    });
  }, [video.id, video.isLike, video.likeCount]);

  const { mutate, isPending } = useMutation({
    mutationFn: () => {
      return tradingService.like(video.id.toString());
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['video', video.id.toString()] });
      queryClient.invalidateQueries({ queryKey: ['videos'] });
    },
    onError: (error) => {
      console.error('❌ Like request failed:', error);
      // Revert the optimistic update on failure
      setOptimisticState({
        isLiked: video.isLike || false,
        likeCount: video.likeCount || 0,
      });
    },
  });

  const handleLike = useCallback(() => {
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }

    // Perform optimistic update
    setOptimisticState(prevState => {
      const newIsLiked = !prevState.isLiked;
      // Adjust count based on the new like status
      const newLikeCount = newIsLiked
        ? (prevState.likeCount || 0) + 1
        : Math.max(0, (prevState.likeCount || 0) - 1); // Prevent going below 0
        
      return { isLiked: newIsLiked, likeCount: newLikeCount };
    });

    debounceTimer.current = setTimeout(() => {
      mutate();
    }, 500); // 500ms debounce
  }, [mutate]);

  // Cleanup timer on component unmount
  useEffect(() => {
    return () => {
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }
    };
  }, []);

  return {
    isLiked: optimisticState.isLiked,
    likeCount: optimisticState.likeCount,
    isPending,
    handleLike,
  };
}; 