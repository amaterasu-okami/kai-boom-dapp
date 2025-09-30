import { useMemo } from 'react';
import { VideoTypes } from '@/types/video';
import { useVideos } from '@/pages/video/hooks/useVideos';

export function useFilteredVideos(category: string) {
	const { data, isLoading, error, fetchNextPage, hasNextPage, isFetchingNextPage } = useVideos();

	const filteredVideos = useMemo(() => {
		if (!data) return [];

		const allVideos = data.pages.flatMap((page) => page.data.list);

		if (category === 'All') {
			return allVideos;
		}

		// Simple filtering logic - you can enhance this based on your needs
		return allVideos.filter((video: VideoTypes.Video) => {
			const title = video.title.toLowerCase();
			const tags = video.tagInfos?.map(tag => tag.name.toLowerCase()).join(' ') || '';
			const searchText = `${title} ${tags}`.toLowerCase();

			switch (category) {
				case 'Trending':
					// Filter by high engagement (likes + comments)
					return (video.likeCount + video.commentCount) > 1000;
				case 'Crypto':
					return searchText.includes('crypto') ||
						searchText.includes('bitcoin') ||
						searchText.includes('token') ||
						searchText.includes('pump');
				case 'Gaming':
					return searchText.includes('game') ||
						searchText.includes('gaming') ||
						searchText.includes('play');
				case 'Music':
					return searchText.includes('music') ||
						searchText.includes('song') ||
						searchText.includes('dance');
				case 'Comedy':
					return searchText.includes('funny') ||
						searchText.includes('comedy') ||
						searchText.includes('meme');
				default:
					return true;
			}
		})
	}, [data, category]);

	return {
		videos: filteredVideos,
		isLoading,
		error,
		fetchNextPage,
		hasNextPage,
		isFetchingNextPage,
		totalCount: filteredVideos.length
	};
};
