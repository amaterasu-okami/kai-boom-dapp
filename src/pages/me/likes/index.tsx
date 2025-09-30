import React, { useState } from 'react';
import { useIntl } from '@umijs/max';
import { NavBar } from '@/layouts/navbar';
import PageHeader from '@/components/pageHeader';
import { MdArrowBackIos } from 'react-icons/md';
import { LikedVideoItem, LikedVideoProps } from './components/item';

// 模擬數據
const likedVideosData: LikedVideoProps[] = [
  {
    id: '1',
    thumbnail: 'https://picsum.photos/200/300?random=1',
    duration: '2',
    viewCount: '1.2K',
    isLiked: true,
  },
  {
    id: '2',
    thumbnail: 'https://picsum.photos/200/300?random=2',
    duration: '15',
    viewCount: '850',
    isLiked: true,
  },
  {
    id: '3',
    thumbnail: 'https://picsum.photos/200/300?random=3',
    duration: '8',
    viewCount: '2.1K',
    isLiked: true,
  },
  {
    id: '4',
    thumbnail: 'https://picsum.photos/200/300?random=4',
    duration: '12',
    viewCount: '950',
    isLiked: true,
  },
  {
    id: '5',
    thumbnail: 'https://picsum.photos/200/300?random=5',
    duration: '6',
    viewCount: '1.8K',
    isLiked: true,
  },
  {
    id: '6',
    thumbnail: 'https://picsum.photos/200/300?random=6',
    duration: '20',
    viewCount: '3.2K',
    isLiked: true,
  },
  {
    id: '7',
    thumbnail: 'https://picsum.photos/200/300?random=7',
    duration: '4',
    viewCount: '620',
    isLiked: true,
  },
  {
    id: '8',
    thumbnail: 'https://picsum.photos/200/300?random=8',
    duration: '18',
    viewCount: '1.5K',
    isLiked: true,
  },
  {
    id: '9',
    thumbnail: 'https://picsum.photos/200/300?random=9',
    duration: '10',
    viewCount: '2.8K',
    isLiked: true,
  },
  {
    id: '10',
    thumbnail: 'https://picsum.photos/200/300?random=10',
    duration: '7',
    viewCount: '1.1K',
    isLiked: true,
  },
  {
    id: '11',
    thumbnail: 'https://picsum.photos/200/300?random=11',
    duration: '14',
    viewCount: '760',
    isLiked: true,
  },
  {
    id: '12',
    thumbnail: 'https://picsum.photos/200/300?random=12',
    duration: '9',
    viewCount: '1.9K',
    isLiked: true,
  },
  {
    id: '13',
    thumbnail: 'https://picsum.photos/200/300?random=13',
    duration: '22',
    viewCount: '4.1K',
    isLiked: true,
  },
  {
    id: '14',
    thumbnail: 'https://picsum.photos/200/300?random=14',
    duration: '5',
    viewCount: '890',
    isLiked: true,
  },
  {
    id: '15',
    thumbnail: 'https://picsum.photos/200/300?random=15',
    duration: '16',
    viewCount: '2.3K',
    isLiked: true,
  },
];

const LikesPage: React.FC = () => {
  const intl = useIntl();
  const [likedVideos, setLikedVideos] = useState<LikedVideoProps[]>(likedVideosData);

  const handleVideoClick = (videoId: string) => {
    console.log('點擊喜歡的視頻:', videoId);
    // 處理跳轉到視頻播放頁邏輯
  };

  const handleGoBack = () => {
    window.history.back();
  };

  return (
    <NavBar>
      <div className="h-full bg-black text-white">
        {/* 頁面頭部 */}
        <PageHeader
          title={{
            title: intl.formatMessage({
              id: 'page.me.likes',
              defaultMessage: 'Likes'
            }),
            leftIcon: {
              asset: MdArrowBackIos,
              onClick: handleGoBack,
              size: 20
            }
          }}
          className="border-b border-gray-800/50"
        />

        {/* 喜歡的視頻網格 */}
        <div className="flex-1 overflow-y-auto p-2">
          {likedVideos.length > 0 ? (
            <div className="grid grid-cols-3 gap-1">
              {likedVideos.map((video) => (
                <LikedVideoItem
                  key={video.id}
                  video={video}
                  onClick={handleVideoClick}
                />
              ))}
            </div>
          ) : (
            // 空狀態
            <div className="flex flex-col items-center justify-center h-96 px-6">
              <div className="text-gray-500 text-6xl mb-4">❤️</div>
              <div className="text-white text-lg font-medium mb-2">
                {intl.formatMessage({
                  id: 'page.me.likes.empty',
                  defaultMessage: 'No liked videos yet'
                })}
              </div>
              <div className="text-gray-400 text-sm text-center">
                {intl.formatMessage({
                  id: 'page.me.likes.empty.description',
                  defaultMessage: 'Start liking videos, they will appear here'
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </NavBar>
  );
};

export default LikesPage;