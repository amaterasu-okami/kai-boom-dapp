import React, { useState } from 'react';
import { useIntl, history } from '@umijs/max';
import { NavBar } from '@/layouts/navbar';
import LoadImage from '@/components/loadImage';
import PurplePodium from '@/components/podium/PurplePodium';
import { IoSearchOutline } from 'react-icons/io5';
import './style.less';

// 战争排行榜数据接口
interface VolumeWarUser {
  id: string;
  rank: number;
  name: string;
  username: string;
  avatar: string;
  volume: number;
  volumeFormatted: string;
  solEarned: string;
  isCurrentUser?: boolean;
}

// 生成 mock 排行榜数据
const generateMockRankingData = (): VolumeWarUser[] => {
  const users: VolumeWarUser[] = [
    // 前三名（领奖台）
    {
      id: '1',
      rank: 2,
      name: 'Bonk',
      username: '@1...74o',
      avatar: 'https://ui-avatars.com/api/?name=Bonk&background=3b82f6&color=fff',
      volume: 7474,
      volumeFormatted: '7.474',
      solEarned: '1450744582'
    },
    {
      id: '2',
      rank: 1,
      name: 'Aybe',
      username: '@Aybe.vn',
      avatar: 'https://ui-avatars.com/api/?name=Aybe&background=8b5cf6&color=fff',
      volume: 9310,
      volumeFormatted: '9.310',
      solEarned: '1450744582'
    },
    {
      id: '3',
      rank: 3,
      name: 'Bonk',
      username: '@4...7ah8',
      avatar: 'https://ui-avatars.com/api/?name=Bonk&background=f59e0b&color=fff',
      volume: 7474,
      volumeFormatted: '7.474',
      solEarned: '1450744582'
    },
    // 后续排名
    ...Array.from({ length: 8 }, (_, i) => ({
      id: (i + 4).toString(),
      rank: i + 4,
      name: 'Bonk',
      username: 'Bonk',
      avatar: 'https://ui-avatars.com/api/?name=Bonk&background=6366f1&color=fff',
      volume: 9309,
      volumeFormatted: '9.309',
      solEarned: '1450744582'
    }))
  ];

  return users;
};

// 当前用户数据
const currentUserData: VolumeWarUser = {
  id: 'current',
  rank: 0,
  name: '这个是我的名字',
  username: '@current_user',
  avatar: 'https://ui-avatars.com/api/?name=User&background=ec4899&color=fff',
  volume: 31000,
  volumeFormatted: '31.0000',
  solEarned: '88',
  isCurrentUser: true
};

const VolumeWarPage: React.FC = () => {
  const intl = useIntl();
  const [searchValue, setSearchValue] = useState<string>('');
  const [rankingData] = useState<VolumeWarUser[]>(generateMockRankingData());

  // 3D领奖台组件
  const Podium = () => {
    // 按排名排序获取前三名
    const topThree = rankingData.slice(0, 3).sort((a, b) => a.rank - b.rank);
    const first = topThree.find(user => user.rank === 1);
    const second = topThree.find(user => user.rank === 2);
    const third = topThree.find(user => user.rank === 3);

    return (
      <div className="relative w-full px-4 mb-8">
        {/* 3D领奖台容器 */}
        <div className="relative flex items-end justify-center w-full h-80">
          
          {/* 第二名台子（左侧） */}
          {second && (
            <div className="flex flex-col items-center">
              {/* 皇冠 */}
              <div className="mb-2">
                <div className="text-2xl">👑</div>
              </div>
              
              {/* 头像 */}
              <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-purple-400 mb-2">
                <LoadImage
                  image={second.avatar}
                  className="w-full h-full"
                />
              </div>
              
              {/* 用户名 */}
              <div className="text-white text-xs font-medium mb-2 text-center">
                {second.username}
              </div>
              
              {/* 台子和数据 */}
              <div className="relative">
                <PurplePodium height="medium" width={80} className="podium-hover" />
                {/* 数据显示在台子上 */}
                <div className="absolute inset-0 flex flex-col items-center justify-center text-white pointer-events-none">
                  <div className="text-lg font-bold mt-2">{second.volumeFormatted}</div>
                  <div className="text-xs opacity-80">{second.solEarned}</div>
                </div>
              </div>
            </div>
          )}

          {/* 第一名台子（中间，最高） */}
          {first && (
            <div className="flex flex-col items-center mx-6">
              {/* 皇冠 */}
              <div className="mb-2">
                <div className="text-3xl">👑</div>
              </div>
              
              {/* 头像 */}
              <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-yellow-400 mb-2">
                <LoadImage
                  image={first.avatar}
                  className="w-full h-full"
                />
              </div>
              
              {/* 用户名 */}
              <div className="text-white text-sm font-medium mb-2 text-center">
                {first.username}
              </div>
              
              {/* 台子和数据 */}
              <div className="relative">
                <PurplePodium height="tall" width={100} className="podium-hover" />
                {/* 数据显示在台子上 */}
                <div className="absolute inset-0 flex flex-col items-center justify-center text-white pointer-events-none">
                  <div className="text-xl font-bold mt-4">{first.volumeFormatted}</div>
                  <div className="text-sm opacity-80">{first.solEarned}</div>
                </div>
              </div>
            </div>
          )}

          {/* 第三名台子（右侧） */}
          {third && (
            <div className="flex flex-col items-center">
              {/* 皇冠 */}
              <div className="mb-2">
                <div className="text-2xl">👑</div>
              </div>
              
              {/* 头像 */}
              <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-orange-400 mb-2">
                <LoadImage
                  image={third.avatar}
                  className="w-full h-full"
                />
              </div>
              
              {/* 用户名 */}
              <div className="text-white text-xs font-medium mb-2 text-center">
                {third.username}
              </div>
              
              {/* 台子和数据 */}
              <div className="relative">
                <PurplePodium height="short" width={80} className="podium-hover" />
                {/* 数据显示在台子上 */}
                <div className="absolute inset-0 flex flex-col items-center justify-center text-white pointer-events-none">
                  <div className="text-lg font-bold mt-1">{third.volumeFormatted}</div>
                  <div className="text-xs opacity-80">{third.solEarned}</div>
                </div>
              </div>
            </div>
          )}
          
        </div>
      </div>
    );
  };

  // 排行榜项组件
  const RankingItem: React.FC<{ user: VolumeWarUser }> = ({ user }) => (
    <div className="ranking-item flex items-center px-4 py-3 hover:bg-gray-900/30 transition-colors duration-200">
      {/* 排名 */}
      <div className="w-8 text-center">
        <span className="text-gray-400 text-sm font-medium">
          {user.rank}
        </span>
      </div>

      {/* 头像 */}
      <div className="w-10 h-10 rounded-full overflow-hidden mx-3">
        <LoadImage
          image={user.avatar}
          className="w-full h-full"
        />
      </div>

      {/* 用户信息 */}
      <div className="flex-1">
        <div className="text-white font-medium">{user.name}</div>
        <div className="text-gray-400 text-sm">{user.solEarned}</div>
      </div>

      {/* 交易量 */}
      <div className="text-right">
        <div className="text-white font-bold">{user.volumeFormatted} SOL</div>
      </div>
    </div>
  );

  // 搜索处理
  const filteredRanking = rankingData.filter(user =>
    user.name.toLowerCase().includes(searchValue.toLowerCase()) ||
    user.username.toLowerCase().includes(searchValue.toLowerCase())
  );

  return (
    <NavBar>
      <div className="volume-war-page flex flex-col h-full bg-black text-white overflow-hidden">
        {/* 可滚动的主要内容区域 */}
        <div className="flex-1 overflow-y-auto war-ranking-list">
          <div className="pb-24"> {/* 为底部搜索框留出空间 */}
            {/* 标题区域 */}
            <div className="text-center py-6 px-4">
              <h1 className="text-green-400 text-2xl font-bold mb-1">
                Vibes Volume Wars
              </h1>
              <p className="text-gray-400 text-sm">
                APR 28- MAY9
              </p>
            </div>

            {/* 3D领奖台 */}
            <Podium />

            {/* 当前用户卡片 */}
            <div className="mx-4 mb-4">
              <div className="current-user-card bg-gray-800/50 rounded-2xl p-4 border border-gray-700/50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full overflow-hidden">
                      <LoadImage
                        image={currentUserData.avatar}
                        className="w-full h-full"
                      />
                    </div>
                    <div>
                      <div className="text-white font-medium">{currentUserData.name}</div>
                      <div className="text-gray-400 text-sm">{currentUserData.volumeFormatted}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-white font-bold">{currentUserData.solEarned} SOL</div>
                    <div className="text-gray-400 text-sm">→</div>
                  </div>
                </div>
              </div>
            </div>

            {/* 奖池卡片 */}
            <div className="mx-4 mb-4">
              <div className="prize-pool-card bg-gray-800/50 rounded-2xl p-4 border border-gray-700/50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-yellow-500/20 border border-yellow-500/30 flex items-center justify-center">
                      <span className="text-2xl">🏆</span>
                    </div>
                    <div>
                      <div className="text-white font-medium">
                        {intl.formatMessage({
                          id: 'page.war.prizePool',
                          defaultMessage: '奖池'
                        })}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-white font-bold">5 SOL</div>
                    <div className="text-gray-400 text-sm">→</div>
                  </div>
                </div>
              </div>
            </div>

            {/* 描述文字 */}
            <div className="px-4 mb-4">
              <div className="text-gray-400 text-sm leading-relaxed">
                <div className="font-medium text-white mb-2">DESCRIPTION</div>
                <p>
                  Volume War 1 has officially ended! The top traders battled from April 28-May 9, 
                  <span className="text-blue-400 cursor-pointer"> Show More</span>
                </p>
              </div>
            </div>

            {/* 排行榜列表 */}
            <div className="mx-4">
              {filteredRanking.slice(3).map((user) => (
                <RankingItem key={user.id} user={user} />
              ))}
            </div>
          </div>
        </div>

        {/* 底部搜索框 */}
        <div className="absolute bottom-0 left-0 right-0 bg-black/95 backdrop-blur-sm border-t border-gray-800 p-4">
          <div className="relative">
            <div className="absolute left-4 top-1/2 transform -translate-y-1/2 z-10">
              <IoSearchOutline className="w-5 h-5 text-gray-400" />
            </div>
            <input
              type="text"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              placeholder={intl.formatMessage({
                id: 'page.war.searchPlaceholder',
                defaultMessage: 'Search token'
              })}
              className="search-input-war w-full bg-gray-700 border border-gray-600 rounded-2xl pl-12 pr-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20"
            />
          </div>
        </div>
      </div>
    </NavBar>
  );
};

export default VolumeWarPage;