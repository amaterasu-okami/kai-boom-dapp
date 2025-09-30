import { apiService } from "@/services/http/vn";
import { useQuery } from "@tanstack/react-query";

export const useKolVideos = () => {
	const query = useQuery({
		queryKey: ['kol-videos'],
		queryFn: () => apiService.video.fetchKolVideos(),
	});

	return query;
};
