import { useQuery } from '@tanstack/react-query';
import { TradingTypes } from '@/types/trading';
import { apiService } from '@/services/http/vn';

export function useMarketData(contractAddress: string) {
  return useQuery({
    queryKey: ['market-data', contractAddress],
    queryFn: async (): Promise<TradingTypes.MarketData> => {
      try {
        const data = await apiService.trading.getMarketData(contractAddress);
        return data;
      } catch (error) {
        return {
          address: contractAddress,
          symbol: 'UNKNOWN',
          marketCap: '0',
          price: '0',
          priceChange1h: "0",
          priceChange1d: "0",
          totalSupply: '0',
          holders: 0,
          totalTransfers: 0,
          ks: null,
          transfers: [],
        };
      };
    },
    enabled: !!contractAddress,
    refetchInterval: 30000,
    staleTime: 15000,
  });
};

export function useChartData(
  contractAddress: string,
  timeframe: TradingTypes.ChartTimeframe,
  marketCap?: number,
  videoId?: string,
  tradeChannel?: string,
) {
  return useQuery({
    queryKey: ['chart-data', contractAddress, timeframe, marketCap],
    queryFn: async (): Promise<TradingTypes.ChartData[]> => {
      try {
        const data = await apiService.trading.getKLineDataByToken(
          contractAddress,
          timeframe,
          marketCap,
          videoId,
          tradeChannel,
        );
        return data || [];
      } catch (error) {
        return [];
      };
    },
    enabled: !!contractAddress,
    refetchInterval: 10000,
    staleTime: 5000,
  });
};

export function useChartDataWithMarketCap(
  contractAddress: string,
  timeframe: TradingTypes.ChartTimeframe,
  videoId?: string,
  tradeChannel?: string,
) {
  const { data: marketData } = useMarketData(contractAddress);
  const marketCap = marketData?.marketCap ? parseFloat(marketData.marketCap) : undefined;

  return useQuery({
    queryKey: ['chart-data-with-marketcap', contractAddress, timeframe, marketCap],
    queryFn: async (): Promise<TradingTypes.ChartData[]> => {
      try {
        const data = await apiService.trading.getKLineDataByToken(
          contractAddress,
          timeframe,
          marketCap,
          videoId,
          tradeChannel
        )
        return data || []
      } catch (error) {
        return []
      }
    },
    enabled: !!contractAddress && marketCap !== undefined,
    refetchInterval: 10000,
    staleTime: 5000,
  });
};

export function useTradingActivity(contractAddress: string, pageSize: number = 50) {
  return useQuery({
    queryKey: ['trading-activity', contractAddress, pageSize],
    queryFn: async (): Promise<TradingTypes.TransferRecord[]> => {
      try {
        const data = await apiService.trading.getTradingRecords(contractAddress, 1, pageSize);
        return data || [];
      } catch (error) {
        return [];
      };
    },
    enabled: !!contractAddress,
    refetchInterval: 15000,
    staleTime: 10000,
  });
};

export function useAllTokenPrices() {
  return useQuery({
    queryKey: ['token-prices'],
    queryFn: async () => {
      try {
        const data = await apiService.trading.getAllTokenPrices();
        return data || [];
      } catch (error) {
        return [];
      }
    },
    refetchInterval: 30000,
    staleTime: 20000,
  });
};

export function useTradingPageData(
  contractAddress: string,
  timeframe: TradingTypes.ChartTimeframe = '1d',
  videoId?: string,
  tradeChannel?: string,
) {
  const marketData = useMarketData(contractAddress);
  const chartData = useChartDataWithMarketCap(contractAddress, timeframe, videoId, tradeChannel);
  const tradingActivity = useTradingActivity(contractAddress);

  return {
    marketData: marketData.data,
    chartData: chartData.data,
    tradingActivity: tradingActivity.data,
    isLoading: marketData.isLoading || chartData.isLoading || tradingActivity.isLoading,
    error: marketData.error || chartData.error || tradingActivity.error,
    refetch: () => {
      marketData.refetch();
      chartData.refetch();
      tradingActivity.refetch();
    }
  };
};