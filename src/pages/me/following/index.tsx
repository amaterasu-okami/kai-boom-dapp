import React, { useState } from 'react';
import { history, useIntl, useSearchParams } from '@umijs/max';
import { NavBar } from '@/layouts/navbar';
import PageHeader from '@/components/pageHeader';
import { MdArrowBackIos } from 'react-icons/md';
import FollowerItem, { FollowerItemProps } from './components/item';
import { useFollowList } from '../hooks/useFollowList';
import { UserTypes } from '@/types/user';

const FollowingPage: React.FC = () => {
  const intl = useIntl();
  const [searchParams] = useSearchParams();
  const { followList, total, isLoading: isLoadingFollowList } = useFollowList({
    visitUid: searchParams.get('visitUid') || undefined,
    type: UserTypes.FollowListType.Following,
    pageNo: '1',
    pageSize: '10',
    sort: '1',
  });

  const handleFollowingClick = (followingId: string) => {
    history.push(`/user/${followingId}`);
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
              id: 'page.me.following',
              defaultMessage: 'Following'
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
              {followList.map((following) => (
                <FollowerItem
                  key={following.userId}
                  follower={
                    {
                    id: following.userId.toString(),
                    avatar: following.headImg,
                    displayName: following.nickname,
                    username: `@${following.nickname}`,
                    isFollowing: following.isFollowing === 1,
                  }
                  }
                  onClick={handleFollowingClick}
                />
              ))}
            </div>
          ) : (
            // 空狀態
            <div className="flex flex-col items-center justify-center h-96 px-6">
              <div className="text-gray-500 text-6xl mb-4">👥</div>
              <div className="text-white text-lg font-medium mb-2">
                {intl.formatMessage({
                  id: 'page.me.following.empty',
                  defaultMessage: 'No following yet'
                })}
              </div>
              <div className="text-gray-400 text-sm text-center">
                {intl.formatMessage({
                  id: 'page.me.following.empty.description',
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

export default FollowingPage;