import { useInfiniteQuery } from '@tanstack/react-query';
import { apiService } from '@/services/http/vn';

export function useListVideos() {
	const query = useInfiniteQuery({
		queryKey: ['list-videos'],
		queryFn: ({ pageParam = 1 }) => apiService.video.fetchTrendingVideos({ pageNum: pageParam, pageSize: 20 }),
		getNextPageParam: (lastPage) => {
			const currentPage = lastPage.data.pageNum;
			const maxPage = lastPage.data.maxPage;

			if (currentPage < maxPage) {
				return currentPage + 1;
			};
			return undefined;
		},
		initialPageParam: 1,
	});

	return query;
};
