import { LoadImage } from "@/components";
import React from "react";

export interface LikedVideoProps {
  id: string;
  thumbnail: string;
  duration?: string;
  viewCount?: string;
  isLiked: boolean;
}

export const LikedVideoItem: React.FC<{
  video: LikedVideoProps;
  onClick: (id: string) => void;
}> = ({ video, onClick }) => {
  return (
    <div
      className="relative aspect-[3/4] rounded-lg overflow-hidden cursor-pointer group transition-transform duration-200 hover:scale-105 bg-gray-800"
      onClick={() => onClick(video.id)}
    >
      {/* 視頻縮圖 */}
      <LoadImage
        image={video.thumbnail}
        fallback={require("@/assets/skeleton/video.png")}
        className="w-full h-full object-cover"
      />

      {/* 時長顯示 */}
      {video.duration && (
        <div className="absolute bottom-2 left-2 flex items-center space-x-1 bg-black/70 rounded-md px-2 py-1 z-10">
          <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 24 24">
            <path d="M8 5v14l11-7z" />
          </svg>
          <span className="text-white text-xs font-medium">{video.duration}</span>
        </div>
      )}
    </div>
  );
};