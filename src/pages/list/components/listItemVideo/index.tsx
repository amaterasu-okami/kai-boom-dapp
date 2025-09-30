import { VideoTypes } from '@/types/video';
import { formatNumber, formatPercentage, getVideoDisplayTitle, normalizePriceChange } from '@/utils/dataFormatter';
import LoadImage from '@/components/loadImage';
import { PiCoinsFill } from 'react-icons/pi';

interface ListItemVideoProps {
  video: VideoTypes.Video;
}

export const ListItemVideo = ({ video }: ListItemVideoProps) => {

  console.log("video", video)

  {/* Video Card */ }
  return (
    <div className="relative aspect-[9/16] bg-gray-900 rounded-lg overflow-hidden">
      <LoadImage
        image={video.tokenImageUrl || video.url}
        fallback={require("@/assets/skeleton/video.png")}
        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
      />

      {/* Overlay gradient */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20 z-10" />

      {/* Engagement badge - top right */}
      <div className="absolute top-1 right-1 bg-gradient-to-r from-pink-500 to-purple-500 text-white text-xs px-1 py-1 rounded-full flex items-center gap-1 z-20" >
        <span>🔥</span>
        <span>{formatPercentage(normalizePriceChange(video.basicTokenInfo?.priceChange1d))}</span>
      </div >

      {/* Video Info - bottom overlay */}
      <div className="absolute bottom-0 left-0 right-0 p-3" >
        <h3 className="text-white text-sm font-semibold line-clamp-2 mb-2">
          {getVideoDisplayTitle(video)}
        </h3>

        {/* Stats */}
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-1 w-3/5">
            <div className="w-4 h-4 rounded-full overflow-hidden flex-shrink-0">
              <LoadImage
                image={video.kolImageUrl || `https://ui-avatars.com/api/?name=${video.kolDid || video.kolName}&background=6366f1&color=fff`}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="text-gray-300 text-xs truncate w-16" title={video.kolDid || video.kolName}>@{video.kolDid || video.kolName}</div>
          </div>
          <div className="flex items-center justify-end gap-1 text-gray-300 w-2/5">
            <span>
              {formatNumber(video.basicTokenInfo?.marketCap || 0)}
            </span>

            <span className="text-gray-300 text-xs font-medium">
              {formatNumber(video.basicTokenInfo?.priceChange1d || 0)}
            </span>
            <PiCoinsFill className="text-[#F2B53F]" />
          </div>
        </div>
      </div>
    </div>
  )
}
