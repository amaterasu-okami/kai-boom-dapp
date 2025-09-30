import React, { useState, useEffect } from 'react';
import { history, useIntl, useSearchParams } from '@umijs/max';
import { NavBar } from '@/layouts/navbar';
import PageHeader from '@/components/pageHeader';
import { MdArrowBackIos } from 'react-icons/md';
import FollowerItem, { FollowerItemProps } from './components/item';
import { UserTypes } from '@/types/user';
import { useFollowList } from '../hooks/useFollowList';

const FollowersPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { followList} = useFollowList({
    visitUid: searchParams.get('visitUid') || undefined,
    type: UserTypes.FollowListType.Followers,
    pageNo: '1',
    pageSize: '10',
    sort: '1',
  });

  const intl = useIntl();

  const handleFollowerClick = (followerId: string) => {
    console.log('點擊關注者:', followerId);
    history.push(`/user/${followerId}`);
  };

  const handleGoBack = () => {
    window.history.back();
  };

  return (
    <NavBar>
      <div className="h-full bg-black text-white">
        <PageHeader
          title={{
            title: intl.formatMessage({
              id: 'page.me.followers',
              defaultMessage: 'Followers'
            }),
            leftIcon: {
              asset: MdArrowBackIos,
              onClick: handleGoBack,
            }
          }}
        />

        {/* 關注者列表 */}
        <div className="flex-1 overflow-y-auto">
          {followList?.length && followList?.length > 0 ? (
            <div className="divide-y divide-gray-800/30">
              {followList.map((follower) => (
                <FollowerItem
                  key={follower.userId}
                  follower={{
                    id: follower.userId.toString(),
                    avatar: follower.headImg,
                    displayName: follower.nickname,
                    username: `@${follower.nickname}`,
                    isFollowing: follower.isFollowing === 1,
                  }}
                  onClick={handleFollowerClick}
                />
              ))}
            </div>
          ) : (
            // 空狀態
            <div className="flex flex-col items-center justify-center h-96 px-6">
              <div className="text-gray-500 text-6xl mb-4">👥</div>
              <div className="text-white text-lg font-medium mb-2">
                {intl.formatMessage({
                  id: 'page.me.followers.empty',
                  defaultMessage: 'No followers yet'
                })}
              </div>
              <div className="text-gray-400 text-sm text-center">
                {intl.formatMessage({
                  id: 'page.me.followers.empty.description',
                  defaultMessage: 'Start following other users, they will appear here'
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </NavBar>
  );
};

export default FollowersPage;