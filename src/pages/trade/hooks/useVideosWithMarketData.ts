import { useQueries } from '@tanstack/react-query';
import { apiService } from '@/services/http/vn';
import { VideoTypes, TradingTypes } from '@/types';

export const useVideosWithMarketDataOptimized = () => {
  // 使用单个 useQueries 处理所有查询
  const allQueries = useQueries({
    queries: [
      // 第一个查询：获取视频列表
      {
        queryKey: ['video-with-marketcap-rank'],
        queryFn: async (): Promise<VideoTypes.VideoRank[]> => {
          try {
            const data = await apiService.trading.getTopMarketCapVideos();
            return data;
          } catch (error) {
            console.error('Failed to fetch videos:', error);
            return [];
          }
        },
        staleTime: 30000,
        refetchInterval: 30000,
      },
    ],
  });

  const videosQuery = allQueries[0];
  const hotVideos = videosQuery?.data || [];
  const isLoadingVideos = videosQuery?.isLoading || false;

  // 动态添加市场数据查询
  const marketDataQueries = useQueries({
    queries: hotVideos.map((video: VideoTypes.VideoRank) => ({
      queryKey: ['market-data', video.address],
      queryFn: async (): Promise<TradingTypes.MarketData> => {
        const data = await apiService.trading.getMarketData(video.address);
        return data;
      },
      enabled: !!video.address && !isLoadingVideos,
      staleTime: 30000,
      refetchInterval: 60000,
      retry: 2,
    })),
  });

  // 组合数据
  const combinedData = hotVideos.map((video: VideoTypes.VideoRank, index: number) => ({
    ...video,
    marketData: marketDataQueries[index]?.data,
    isLoadingMarketData: marketDataQueries[index]?.isLoading,
    marketDataError: marketDataQueries[index]?.error,
  }));

  const isLoadingAnyMarketData = marketDataQueries.some(query => query.isLoading);

  return {
    combinedData,
    isLoading: isLoadingVideos || isLoadingAnyMarketData,
    isAllDataLoaded: !isLoadingVideos && !isLoadingAnyMarketData,
    hotVideos,
    isLoadingVideos,
  };
};

