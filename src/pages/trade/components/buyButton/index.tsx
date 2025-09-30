interface BuyButtonProps {
  onBuy: () => void;
  disabled?: boolean;
  loading?: boolean;
};

export const BuyButton: React.FC<BuyButtonProps> = ({ onBuy, disabled = false, loading = false }) => {
  return (
    <div className="bg-black px-4 py-4">
      <button
        onClick={onBuy}
        disabled={disabled || loading}
        className="w-full bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-700 hover:to-purple-600 disabled:from-gray-600 disabled:to-gray-500 text-white font-semibold py-4 rounded-xl transition-all duration-200 transform active:scale-95"
      >
        {loading ? (
          <div className="flex items-center justify-center gap-2">
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            <p>
              Processing...
            </p>
          </div>
        ) : (
          'Buy'
        )}
      </button>
    </div>
  );
}

export default BuyButton;