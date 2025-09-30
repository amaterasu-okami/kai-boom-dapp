import { TradingTypes } from '@/types/trading';
import { MdBarChart, MdCandlestickChart } from 'react-icons/md';

interface TimeframeSelectorProps {
  selectedTimeframe: TradingTypes.ChartTimeframe;
  onTimeframeChange: (timeframe: TradingTypes.ChartTimeframe) => void;
  chartType: TradingTypes.ChartType;
  onChartTypeChange: (type: TradingTypes.ChartType) => void;
  showMarketCap: boolean;
  onShowMarketCapChange: (show: boolean) => void;
};

// Unified timeframe options that match API capabilities
const timeframeOptions: {
  value: TradingTypes.ChartTimeframe;
  label: string;
  description: string;
  apiValue: string;
}[] = [
    // { value: '1h', label: 'H', description: 'Hourly candles', apiValue: '1h' },
    // { value: '4h', label: '4H', description: '4-hour candles', apiValue: '4h' },
    { value: '1d', label: 'D', description: 'Daily candles', apiValue: '1d' },
    { value: '1w', label: 'W', description: 'Weekly candles', apiValue: '1w' },
    { value: '1M', label: 'M', description: 'Monthly candles', apiValue: '1m' },
    // { value: '1y', label: '1Y', description: 'Yearly candles', apiValue: '1y' },
  ];

const TimeframeSelector: React.FC<TimeframeSelectorProps> = ({
  selectedTimeframe,
  onTimeframeChange,
  chartType,
  onChartTypeChange,
  showMarketCap,
  onShowMarketCapChange,
}) => {
  return (
    <div className="bg-black px-4 h-7 mb-4">
      <div className="flex items-center justify-between">
        {/* Timeframe Selector */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1">
            {timeframeOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => onTimeframeChange(option.value)}
                title={option.description}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${selectedTimeframe === option.value
                  ? 'bg-[#8B00FF33] text-[#8B00FF]'
                  : 'text-[#919299] hover:text-white'
                  }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {/* Show Market Cap Selector */}
        <div className="flex items-center gap-2 bg-[#212125] rounded-full">
          <button
            onClick={() => onShowMarketCapChange(true)}
            title="Show MarketCap"
            className={`py-[3px] rounded-full transition-colors ${showMarketCap
              ? 'bg-[#8B00FF26] text-[#8B00FF] px-2'
              : 'text-[#919299] hover:text-white pl-3'
              }`}
          >
            <div className="text-[14px] font-normal">MC</div>
          </button>
          <button
            onClick={() => onShowMarketCapChange(false)}
            title="Show Token Price"
            className={`py-[3px] rounded-full transition-colors ${!showMarketCap
              ? 'bg-[#8B00FF26] text-[#8B00FF] px-2'
              : 'text-[#919299] hover:text-white pr-3'
              }`}
          >
            <div className='text-[14px] font-normal'>$</div>
          </button>
        </div>

        {/* Chart Type Selector */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-[#212125] rounded-full">
            <button
              onClick={() => onChartTypeChange('candlestick')}
              title="Candlestick Chart"
              className={`py-[7px] rounded-full transition-colors ${chartType === 'candlestick'
                ? 'bg-[#8B00FF26] text-[#8B00FF] px-4'
                : 'text-[#919299] hover:text-white pl-3'
                }`}
            >
              <MdCandlestickChart className="w-4 h-4" />
            </button>
            <button
              onClick={() => onChartTypeChange('line')}
              title="Line Chart"
              className={`py-[7px] rounded-full transition-colors ${chartType === 'line'
                ? 'bg-[#8B00FF26] text-[#8B00FF] px-4'
                : 'text-[#919299] hover:text-white pr-3'
                }`}
            >
              <MdBarChart className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
};

// Helper function to get API timeframe value
export function getApiTimeframe(timeframe: TradingTypes.ChartTimeframe): string {
  const option = timeframeOptions.find(opt => opt.value === timeframe);
  return option?.apiValue || '1d';
};

// Helper function to get timeframe description
export function getTimeframeDescription(timeframe: TradingTypes.ChartTimeframe): string {
  const option = timeframeOptions.find(opt => opt.value === timeframe);
  return option?.description || 'Unknown timeframe';
};

// Helper function to get time interval in milliseconds
export function getTimeInterval(timeframe: TradingTypes.ChartTimeframe): number {
  switch (timeframe) {
    case '1h': return 60 * 60 * 1000; // 1 hour
    case '4h': return 4 * 60 * 60 * 1000; // 4 hours
    case '1d': return 24 * 60 * 60 * 1000; // 1 day
    case '1w': return 7 * 24 * 60 * 60 * 1000; // 1 week
    case '1M': return 30 * 24 * 60 * 60 * 1000; // 1 month (approx)
    case '1y': return 365 * 24 * 60 * 60 * 1000; // 1 year
    default: return 24 * 60 * 60 * 1000; // default to 1 day
  }
};

export default TimeframeSelector;