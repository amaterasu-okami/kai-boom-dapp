import React from 'react';
import LoadImage from '@/components/loadImage';
import { FaAngleRight } from 'react-icons/fa';


// 關注者數據類型
export interface FollowerItemProps {
  id: string;
  avatar: string;
  displayName: string;
  username: string;
  isFollowing?: boolean;
}

const FollowerItem: React.FC<{
  follower: FollowerItemProps;
  onClick: (id: string) => void;
}> = ({ follower, onClick }) => {
  return (
    <div
      className="flex items-center px-6 py-4 hover:bg-gray-900/30 active:bg-gray-800/50 transition-colors duration-200 cursor-pointer border-b border-gray-800/30"
      onClick={() => onClick(follower.id)}
    >
      {/* 頭像 */}
      <div className="flex-shrink-0 mr-4">
        <div
          className="w-14 h-14 rounded-full overflow-hidden bg-gray-700 p-0.5"
          style={{
            background: 'linear-gradient(180deg, #8B00FF 0%, #FE2B54 45.67%, #00F2EA 100%)'
          }}
        >
          <LoadImage
            image={follower.avatar}
            className="w-full h-full"
          />
        </div>
      </div>

      {/* 用戶信息 */}
      <div className="flex-1 min-w-0">
        <div className="text-white font-medium text-base mb-1 truncate">
          {follower.displayName}
        </div>
        <div className="text-gray-400 text-sm truncate">
          {follower.username}
        </div>
      </div>

      {/* 右側箭頭 */}
      <div className="flex-shrink-0 ml-3">
        <FaAngleRight
          className="text-gray-500 w-5 h-5"
          aria-hidden="true"
        />
      </div>
    </div>
  );
};

export default FollowerItem;