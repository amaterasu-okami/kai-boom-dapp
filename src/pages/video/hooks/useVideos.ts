import { apiService } from '@/services/http/vn'
import { useInfiniteQuery } from '@tanstack/react-query'

export function useVideos() {
  const query = useInfiniteQuery({
    queryKey: ['videos'],
    queryFn: ({ pageParam = 1 }) => apiService.video.fetchVideos({ pageNum: pageParam }),
    getNextPageParam: (lastPage) => {
      const currentPage = lastPage.data.pageNum;
      const maxPage = lastPage.data.maxPage;

      if (currentPage < maxPage) {
        return currentPage + 1;
      }
      return undefined;
    },
    initialPageParam: 1,
  })

  return query;
}
