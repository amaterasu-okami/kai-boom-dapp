import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

export type ChartTimeframe = '1h' | '4h' | '1d' | '1w' | '1M' | '1y';
export type ChartType = 'candlestick' | 'area' | 'line';
export type ActionTab = 'Buy' | 'Sell' | 'Info';

interface TradingUIState {
  // Chart configuration state
  chartTimeframe: ChartTimeframe;
  setChartTimeframe: (timeframe: ChartTimeframe) => void;

  chartType: ChartType;
  setChartType: (type: ChartType) => void;

  // Market Cap display state
  isShowMarketCap: boolean;
  setIsShowMarketCap: (show: boolean) => void;

  // Trading form state
  activeTab: ActionTab;
  setActiveTab: (tab: ActionTab) => void;

  inputAmount: string;
  setInputAmount: (amount: string) => void;

  selectedPercentage: number;
  setSelectedPercentage: (percentage: number) => void;

  // Trading execution state
  isTrading: boolean;
  setIsTrading: (trading: boolean) => void;

  lastError: string | null;
  setLastError: (error: string | null) => void;
  clearError: () => void;

  // Reset functions
  resetChartSettings: () => void;
  resetTradingForm: () => void;
};

export const useTradingUIStore = create<TradingUIState>()(
  devtools(
    (set) => ({
      // Initial chart state
      chartTimeframe: '1d',
      chartType: 'candlestick',
      isShowMarketCap: true,

      // Initial trading form state
      activeTab: 'Buy',
      inputAmount: '',
      selectedPercentage: 0,

      // Initial trading execution state
      isTrading: false,
      lastError: null,

      // Chart configuration actions
      setChartTimeframe: (timeframe) => set({ chartTimeframe: timeframe }),
      setChartType: (type) => set({ chartType: type }),
      setIsShowMarketCap: (show) => set({ isShowMarketCap: show }),

      // Trading form actions
      setActiveTab: (tab) => set({ activeTab: tab }),
      setInputAmount: (amount) => set({ inputAmount: amount }),
      setSelectedPercentage: (percentage) => set({ selectedPercentage: percentage }),

      // Trading execution actions
      setIsTrading: (trading) => set({ isTrading: trading }),
      setLastError: (error) => set({ lastError: error }),
      clearError: () => set({ lastError: null }),

      // Reset functions
      resetChartSettings: () => {
        set({
          chartTimeframe: '1d',
          chartType: 'candlestick',
          isShowMarketCap: true,
        });
      },
      resetTradingForm: () => {
        set({
          activeTab: 'Buy',
          inputAmount: '',
          selectedPercentage: 0,
          lastError: null,
        });
      },
    }),
    {
      name: 'trading-ui-store',
    }
  )
);

// Selector hooks for better performance
export const useChartConfig = () => useTradingUIStore((state) => ({
  timeframe: state.chartTimeframe,
  type: state.chartType,
  isShowMarketCap: state.isShowMarketCap,
}));

export const useChartTimeframe = () => useTradingUIStore((state) => state.chartTimeframe);
export const useChartType = () => useTradingUIStore((state) => state.chartType);
export const useIsShowMarketCap = () => useTradingUIStore((state) => state.isShowMarketCap);
