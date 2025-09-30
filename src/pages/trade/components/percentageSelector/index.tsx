import { IoSwapVertical } from "react-icons/io5";

interface PercentageSelectorProps {
  selectedPercentage: number;
  onPercentageChange: (percentage: number) => void;
  onSwap?: () => void;
};

const percentages = [25, 50, 75, 100];

export const PercentageSelector: React.FC<PercentageSelectorProps> = ({
  selectedPercentage,
  onPercentageChange,
  onSwap,
}) => {
  return (
    <div className="flex items-center justify-between">
      {/* Percentage buttons */}
      <div className="flex items-center bg-[#FFFFFF0D] rounded-xl">
        {percentages.map((percentage) => (
          <button
            key={percentage}
            onClick={() => onPercentageChange(percentage)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${selectedPercentage === percentage
              ? 'bg-[#8B00FF26] text-[#8B00FF]'
              : ' text-white hover:bg-gray-700'
              }`}
          >
            {percentage}%
          </button>
        ))}
      </div>

      {/* Swap button */}
      {onSwap && (
        <button
          onClick={onSwap}
          className="p-2 bg-purple-600 rounded-full hover:bg-purple-700 transition-colors"
        >
          <IoSwapVertical className="w-5 h-5 text-white" />
        </button>
      )}
    </div>
  )
};

export default PercentageSelector;