import { LoadImage } from '@/components';
import React from 'react';
import { VideoTypes } from '@/types/video';
import { formatNumber, formatPercentage, getVideoDisplayTitle } from '@/utils/dataFormatter';
import { PiCoinsFill, PiHeartFill } from 'react-icons/pi';

export interface VideoItemProps {
  video: VideoTypes.Video;
  onClick?: (id: string) => void;
}

const VideoItem: React.FC<VideoItemProps> = ({ video, onClick }) => {
  console.log('video on personal page', video);
  return (
    <div
      className="relative aspect-[3/4] rounded-lg overflow-hidden cursor-pointer group transition-all duration-300 hover:scale-105 hover:shadow-xl bg-gray-900"
      onClick={() => onClick?.(video.id.toString())}
      role="button"
      tabIndex={0}
      aria-label={`Video: ${getVideoDisplayTitle(video)} by ${video.kolDid || video.kolName}`}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick?.(video.id.toString());
        }
      }}
    >
      {/* Video thumbnail */}
      <LoadImage
        image={video.tokenImageUrl || video.url}
        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
      />

      {/* Overlay gradient */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />

      {/* Market performance badge - top right */}
      {video.basicTokenInfo?.priceChange1d && (
        <div className="absolute top-2 right-2 z-20">
          <div className="bg-gradient-to-r from-pink-500 to-purple-500 text-white text-xs px-2 py-1 rounded-full flex items-center gap-1 backdrop-blur-sm border border-white/20">
            <span role="img" aria-label="fire">🔥</span>
            <span className="font-semibold">{formatPercentage(video.basicTokenInfo?.priceChange1d)}</span>
          </div>
        </div>
      )}

      {/* Market cap badge - top left */}
      {video.basicTokenInfo?.marketCap && (
        <div className="absolute top-2 right-2 z-20">
          <div className="bg-black/70 backdrop-blur-sm text-white text-xs px-2 py-1 rounded-full flex items-center gap-1 border border-gray-500/30">
            <PiCoinsFill className="text-yellow-400" />
            <span className="font-medium">{formatNumber(video.basicTokenInfo.marketCap)}</span>
          </div>
        </div>
      )}

      {/* Video stats - bottom right corner on hover */}
      <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10">
        <div className="flex flex-col gap-1 text-white text-xs">
          <div className="flex items-center gap-1 bg-black/70 backdrop-blur-sm px-2 py-1 rounded-full border border-white/20">
            <PiHeartFill className="text-red-400" />
            <span>{formatNumber(video.likeCount)}</span>
          </div>
        </div>
      </div>

      {/* Bottom info overlay */}
      <div className="absolute bottom-0 left-0 right-0 z-10">
        {/* Enhanced background for better readability */}
        <div className="bg-gradient-to-t from-black/95 via-black/80 to-transparent p-3">
          {/* Creator and token info */}
          <div className="flex items-center justify-between">
            {/* Token info with enhanced visibility */}
            <div className="flex items-center gap-1 bg-black/60 backdrop-blur-sm px-2 py-1 rounded-full border border-gray-400/30 flex-shrink-0">
              <span className="text-yellow-400 text-xs font-bold">
                ${video.tokenSymbol}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Focus outline for accessibility */}
      <div className="absolute inset-0 ring-2 ring-purple-500 ring-opacity-0 group-focus:ring-opacity-100 rounded-lg transition-all duration-200" />
    </div>
  );
};

export default VideoItem;