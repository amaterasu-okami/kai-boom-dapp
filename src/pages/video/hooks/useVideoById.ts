import { apiService } from "@/services/http/vn";
import { useQuery } from "@tanstack/react-query";

export function useVideoById(videoId: string) {
  return useQuery({
    queryKey: ['video', videoId],
    queryFn: async () => {
      try {
        const data = await apiService.video.fetchVideoById(videoId);
        return data;
      } catch (error) {
        throw error;
      }
    },
    enabled: !!videoId,
  });
}
