import { formatNumber } from '@/utils/dataFormatter';
import LoadImage from '@/components/loadImage';
import { PiCoinsFill } from 'react-icons/pi';

interface ListItemCreatorProps {
  creator: Creator;
};

type Creator = {
  kolId: string;
  kolDid?: string | null;
  kolName: string;
  kolImageUrl: string;
  totalTokens: number;
  videos: number;
  address: string;
};

export const ListItemCreator = ({ creator }: ListItemCreatorProps) => {
  return (
    <div
      key={creator.kolDid}
      className="flex-shrink-0 text-center w-16"
    >
      <div className="relative">
        <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-purple-500 p-0.5"
          style={{
            background: 'linear-gradient(180deg, #8B00FF 0%, #FE2B54 45.67%, #00F2EA 100%)'
          }}
        >
          <LoadImage
            image={creator.kolImageUrl || `https://ui-avatars.com/api/?name=${creator.kolDid || creator.kolName}&background=6366f1&color=fff`}
            className="w-full h-full"
          />
        </div>
      </div>
      <p className="text-white text-xs font-medium mt-2 truncate w-16" title={creator.kolDid || creator.kolName}>
        {creator.kolDid ? creator.kolDid : creator.kolName}
      </p>
      <div className="flex items-center justify-center gap-0.5 mt-1">
        <PiCoinsFill className="text-[#F2B53F]" />
        <span className="text-[#00F593] text-xs font-medium">
          {formatNumber(creator.totalTokens)}
        </span>
      </div>
    </div>

  )
}       
