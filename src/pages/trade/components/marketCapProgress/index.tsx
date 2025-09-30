import { formatLargeNumber } from '@/utils/formatUtils';

interface MarketCapProgressProps {
  marketCap: string;
  targetCap: number;
};

export const MarketCapProgress: React.FC<MarketCapProgressProps> = ({ marketCap, targetCap = 10000 }) => {
  // Parse market cap and calculate percentage
  const marketCapValue = parseFloat(marketCap.replace(/[^0-9.]/g, ''));
  const percentage = Math.min(100, Math.round((marketCapValue / targetCap) * 100));

  return (
    <div className="flex flex-col w-[59px] mt-2 mb-3 items-center ">
      {/* Percentage display */}
      <div className="text-xs font-medium text-purple-400">{percentage}%</div>

      {/* Progress bar */}
      <div className="w-full h-0.5 bg-gray-800 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-purple-600 to-blue-500 rounded-full"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

export default MarketCapProgress;