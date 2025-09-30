import { useInfiniteQuery } from '@tanstack/react-query';
import { apiService } from '@/services/http/vn';
import { VideoTypes } from '@/types/video';

interface UseSimilarVideosProps {
  targetVideo?: VideoTypes.Video;
  enabled?: boolean;
};

export function useSimilarVideos({ targetVideo, enabled = true }: UseSimilarVideosProps) {
  const query = useInfiniteQuery({
    queryKey: ['similar-videos', targetVideo?.id],
    queryFn: ({ pageParam = 1 }) => {
      // For now, we'll use the general video fetch
      // In the future, this could be enhanced with a dedicated similar videos endpoint
      // that takes into account the target video's tags, creator, or other metadata
      return apiService.video.fetchVideos({
        pageNum: pageParam,
        pageSize: 20,
        // Could add query based on target video's tags or creator
        query: targetVideo?.tagInfos?.map(tag => tag.name).join(' ') || ''
      })
    },
    getNextPageParam: (lastPage) => {
      const currentPage = lastPage.data.pageNum
      const maxPage = lastPage.data.maxPage

      if (currentPage < maxPage) {
        return currentPage + 1
      }
      return undefined
    },
    initialPageParam: 1,
    enabled: enabled && !!targetVideo,
  });

  return query;
};
