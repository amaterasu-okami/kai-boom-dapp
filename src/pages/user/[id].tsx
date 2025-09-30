import React, { useState } from 'react';
import classNames from 'classnames';
import { Spin, Empty, message, Button } from 'antd';
import PageHeader from '@/components/pageHeader';
import { NavBar } from '@/layouts/navbar';
import VideoItem, { VideoItemProps } from '@/pages/me/components/videoItem';
import TransactionItem, { TransactionItemProps } from '@/pages/me/components/transactionItem';

import { PiUserBold, PiRepeatBold } from 'react-icons/pi';
import { IoArrowBack } from 'react-icons/io5';
import { history, Link, useIntl, useParams } from '@umijs/max';
import LoadImage from '@/components/loadImage';
import { useUserProfile } from '@/pages/me/hooks/useUserProfile';
import { UserTypes } from '@/types/user';
import { VideoTypes } from '@/types/video';
import { TradingTypes } from '@/types/trading';
import { formatNumber } from '@/utils/dataFormatter';
import { useAccount } from 'wagmi';

const UserProfilePage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'videos' | 'transactions'>('videos');
  const params = useParams();
  const { id } = params;
  const { address: currentAddress } = useAccount();

  const {
    userInfo,
    isLoadingUserInfo,
    userMarketCap,
    followUser,
    unfollowUser,
    isFollowing,
    isUnfollowing,
    transactions,
    isLoadingTransactions,
    transactionsPagination,
    refreshTransactions,
    loadMoreTransactions,
    // 用户视频相关
    userVideos,
    userVideosRawData,
    isLoadingUserVideos,
    userVideosPagination,
    refreshUserVideos,
    loadMoreUserVideos
  } = useUserProfile(id);

  const intl = useIntl();

  // Check if the viewing user is the profile owner
  const isOwnProfile = userInfo?.address.toLowerCase() === currentAddress?.toLowerCase();


  const handleVideoClick = (videoId: string) => {
    console.log('點擊視頻:', videoId);
    // 跳转到视频详情页
    history.push(`/video/${videoId}`);
  };

  const handleTransactionClick = (transactionId: string) => {
    console.log('點擊交易記錄:', transactionId);
    // 處理交易記錄點擊邏輯，例如跳轉到交易詳情頁
  };

  const handleFollow = async () => {
    if (!userInfo) return;
    try {
      await followUser({ followUserId: userInfo.uid });
      message.success(intl.formatMessage({
        id: 'success.follow',
        defaultMessage: 'Followed successfully'
      }));
    } catch (error) {
      console.error('關注失敗:', error);
      message.error(intl.formatMessage({
        id: 'error.follow',
        defaultMessage: 'Failed to follow'
      }));
    }
  };

  const handleUnfollow = async () => {
    if (!userInfo) return;
    try {
      await unfollowUser({ followUserId: userInfo.uid });
      message.success(intl.formatMessage({
        id: 'success.unfollow',
        defaultMessage: 'Unfollowed successfully'
      }));
    } catch (error) {
      console.error('取消關注失敗:', error);
      message.error(intl.formatMessage({
        id: 'error.unfollow',
        defaultMessage: 'Failed to unfollow'
      }));
    }
  };

  if (isLoadingUserInfo) {
    return (
      <NavBar>
        <div className="flex items-center justify-center h-screen bg-black">
          <Spin size="large" />
        </div>
      </NavBar>
    );
  }

  if (!userInfo) {
    return (
      <NavBar>
        <div className="flex items-center justify-center h-screen bg-black text-white">
          <Empty description={intl.formatMessage({
            id: 'page.user.notFound',
            defaultMessage: 'User not found'
          })} />
        </div>
      </NavBar>
    );
  }

  return (
    <NavBar>
      <div className="h-full bg-black text-white flex flex-col">
        {/* 固定的页面头部 */}
        <div className="flex-shrink-0">
          <PageHeader
            title={{
              title: userVideosRawData?.pages[0]?.userInfo.did || userVideosRawData?.pages[0]?.userInfo.nickname || userInfo?.did || userInfo?.nickname || intl.formatMessage({
                id: 'page.user.profile',
                defaultMessage: 'User Profile'
              }),
              leftIcon: {
                asset: IoArrowBack,
                onClick: () => history.back(),
              }
            }}
          />
        </div>

        {/* 可滚动的内容区域 */}
        <div className="flex-1 overflow-y-auto">
          <div className="pb-4">
            {/* 用戶資訊區域 */}
            <div className="flex flex-col items-center px-6 pt-4 pb-6">
              {/* 頭像 - 移除編輯功能 */}
              <div className="relative mb-4">
                <div className="w-32 h-32 rounded-full bg-gradient-to-br from-purple-500 via-pink-500 to-red-500 p-1">
                  <div className="w-full h-full rounded-full bg-gray-600 flex items-center justify-center overflow-hidden relative">
                    <LoadImage
                      image={userInfo?.headImg}
                      className="w-full h-full object-cover rounded-full"
                    />
                  </div>
                </div>
              </div>

              {/* 用戶名 - 移除編輯功能 */}
              <div className="flex items-center mb-6">
                <div className="text-xl font-semibold">
                  {userVideosRawData?.pages[0]?.userInfo.did || userVideosRawData?.pages[0]?.userInfo.nickname || userInfo?.did || userInfo?.nickname}
                </div>
              </div>

              {/* 統計數據 */}
              <div className="flex items-center justify-center space-x-8 mb-6">
                <Link to={`/me/following?visitUid=${userInfo?.uid}`}>
                  <div className="text-center">
                    <div className="text-lg font-bold">{userInfo?.followingCount || 0}</div>
                    <div className="text-sm text-gray-400">
                      {intl.formatMessage({
                        id: 'page.me.following',
                        defaultMessage: 'Following'
                      })}
                    </div>
                  </div>
                </Link>
                <div className="w-px h-8 bg-gray-600" />
                <Link to={`/me/followers?visitUid=${userInfo?.uid}`}>
                  <div className="text-center">
                    <div className="text-lg font-bold">{userInfo?.followerCount || 0}</div>
                    <div className="text-sm text-gray-400">
                      {intl.formatMessage({
                        id: 'page.me.followers',
                        defaultMessage: 'Followers'
                      })}
                    </div>
                  </div>
                </Link>

                <div className="w-px h-8 bg-gray-600" />
                <div className="text-center">
                  <div className="text-lg font-bold">{formatNumber(userMarketCap || 0)}</div>
                  <div className="text-sm text-gray-400">
                    {intl.formatMessage({
                      id: 'page.me.marketCap',
                      defaultMessage: 'MC'
                    })}
                  </div>
                </div>
              </div>

              {/* Follow/Unfollow 按鈕 - 只有非本人才显示 */}
              {!isOwnProfile && (
                <div className="w-full max-w-sm">
                  {userInfo.isFollowing ? (
                    <Button
                      type="primary"
                      danger
                      loading={isUnfollowing}
                      onClick={handleUnfollow}
                      className="w-full bg-red-600 hover:bg-red-700 border-red-600 hover:border-red-700 text-white font-semibold py-4 px-6 rounded-2xl transition-colors duration-200 flex items-center justify-center space-x-3 h-auto"
                    >
                      <span>
                        {intl.formatMessage({
                          id: 'page.user.unfollow',
                          defaultMessage: 'Unfollow',
                        })}
                      </span>
                    </Button>
                  ) : (
                    <Button
                      type="primary"
                      loading={isFollowing}
                      onClick={handleFollow}
                      className="w-full bg-purple-600 hover:bg-purple-700 border-purple-600 hover:border-purple-700 text-white font-semibold py-4 px-6 rounded-2xl transition-colors duration-200 flex items-center justify-center space-x-3 h-auto"
                    >
                      <span>
                        {intl.formatMessage({
                          id: 'page.user.follow',
                          defaultMessage: 'Follow',
                        })}
                      </span>
                    </Button>
                  )}
                </div>
              )}
            </div>

            {/* Tab 切換 */}
            <div className="flex items-center px-6 mb-4">
              <button
                onClick={() => setActiveTab('videos')}
                className={classNames(
                  "flex items-center space-x-2 px-4 py-2 transition-colors duration-200",
                  {
                    "text-purple-400 border-b-2 border-purple-400": activeTab === 'videos',
                    "text-gray-400 border-b-2 border-transparent": activeTab !== 'videos'
                  }
                )}
              >
                <PiUserBold
                  className={classNames("text-lg", {
                    "text-purple-400": activeTab === 'videos',
                    "text-gray-400": activeTab !== 'videos'
                  })}
                />
                <span
                  className={classNames("font-medium", {
                    "text-purple-400": activeTab === 'videos',
                    "text-gray-400": activeTab !== 'videos'
                  })}
                >
                  {intl.formatMessage({
                    id: 'page.user.videos',
                    defaultMessage: 'Videos'
                  })}
                </span>
              </button>

              <button
                onClick={() => setActiveTab('transactions')}
                className={classNames(
                  "flex items-center space-x-2 px-4 py-2 transition-colors duration-200 ml-8",
                  {
                    "text-purple-400 border-b-2 border-purple-400": activeTab === 'transactions',
                    "text-gray-400 border-b-2 border-transparent": activeTab !== 'transactions'
                  }
                )}
              >
                <PiRepeatBold
                  className={classNames("text-lg", {
                    "text-purple-400": activeTab === 'transactions',
                    "text-gray-400": activeTab !== 'transactions'
                  })}
                />
                <span
                  className={classNames("font-medium", {
                    "text-purple-400": activeTab === 'transactions',
                    "text-gray-400": activeTab !== 'transactions'
                  })}
                >
                  {intl.formatMessage({
                    id: 'page.user.transactions',
                    defaultMessage: 'Transactions'
                  })}
                </span>
              </button>
            </div>

            {/* Tab 內容 */}
            <div className="px-6 pb-4">
              {activeTab === 'videos' && (
                <div className="space-y-3">
                  {isLoadingUserVideos && userVideos.length === 0 ? (
                    <div className="flex justify-center py-8">
                      <Spin size="large" />
                    </div>
                  ) : userVideos.length > 0 ? (
                    <>
                      {/* <div className="flex justify-between items-center mb-4">
                      <span className="text-sm text-gray-400">
                        {intl.formatMessage({
                          id: 'page.user.videoCount',
                          defaultMessage: 'Total {count} videos'
                        }, { count: userVideosPagination.total })}
                      </span>
                      <button
                        onClick={refreshUserVideos}
                        className="text-sm text-purple-400 hover:text-purple-300 transition-colors"
                        disabled={isLoadingUserVideos}
                      >
                        {intl.formatMessage({
                          id: 'common.refresh',
                          defaultMessage: 'Refresh'
                        })}
                      </button>
                    </div> */}
                      <div className="grid grid-cols-2 gap-2">
                        {userVideos.map((video) => {
                          return (
                            <VideoItem
                              key={video.id}
                              video={video}
                              onClick={handleVideoClick}
                            />
                          );
                        })}
                      </div>

                      {/* 加载更多按钮 */}
                      {userVideosPagination.hasMore && (
                        <div className="flex justify-center pt-4">
                          <button
                            onClick={loadMoreUserVideos}
                            disabled={isLoadingUserVideos}
                            className={`
                            px-6 py-2 rounded-lg text-sm font-medium transition-all duration-200
                            ${isLoadingUserVideos
                                ? 'bg-gray-800 text-gray-500 cursor-not-allowed'
                                : 'bg-purple-600 hover:bg-purple-700 text-white hover:scale-105'
                              }
                          `}
                          >
                            {isLoadingUserVideos ? (
                              <div className="flex items-center space-x-2">
                                <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin"></div>
                                <span>
                                  {intl.formatMessage({
                                    id: 'common.loading',
                                    defaultMessage: 'Loading...'
                                  })}
                                </span>
                              </div>
                            ) : (
                              intl.formatMessage({
                                id: 'common.loadMore',
                                defaultMessage: 'Load More'
                              })
                            )}
                          </button>
                        </div>
                      )}
                    </>
                  ) : (
                    <Empty
                      description={
                        <div className="text-center">
                          <div className="text-gray-400 mb-2">
                            {intl.formatMessage({
                              id: 'page.user.noVideos',
                              defaultMessage: 'No videos yet'
                            })}
                          </div>
                          <div className="text-gray-500 text-sm">
                            {intl.formatMessage({
                              id: 'page.user.videoHint',
                              defaultMessage: 'This user has not created any videos'
                            })}
                          </div>
                        </div>
                      }
                      image={Empty.PRESENTED_IMAGE_SIMPLE}
                    />
                  )}
                </div>
              )}

              {activeTab === 'transactions' && (
                <div className="space-y-3">
                  {isLoadingTransactions ? (
                    <div className="flex justify-center py-8">
                      <Spin size="large" />
                    </div>
                  ) : transactions.length > 0 ? (
                    <>
                      <div className="flex justify-between items-center mb-4">
                        <span className="text-sm text-gray-400">
                          {intl.formatMessage({
                            id: 'page.user.transactionCount',
                            defaultMessage: 'Total {count} transactions'
                          }, { count: transactionsPagination.totalCount })}
                        </span>
                        <button
                          onClick={refreshTransactions}
                          className="text-sm text-purple-400 hover:text-purple-300 transition-colors"
                          disabled={isLoadingTransactions}
                        >
                          {intl.formatMessage({
                            id: 'common.refresh',
                            defaultMessage: 'Refresh'
                          })}
                        </button>
                      </div>
                      {transactions.map((transaction) => {
                        return (
                          <TransactionItem
                            key={transaction.id}
                            transaction={transaction}
                            onClick={handleTransactionClick}
                          />
                        );
                      })}

                      {/* 加载更多按钮 */}
                      {transactionsPagination.hasMore && (
                        <div className="flex justify-center pt-4">
                          <button
                            onClick={loadMoreTransactions}
                            disabled={isLoadingTransactions}
                            className={`
                            px-6 py-2 rounded-lg text-sm font-medium transition-all duration-200
                            ${isLoadingTransactions
                                ? 'bg-gray-800 text-gray-500 cursor-not-allowed'
                                : 'bg-purple-600 hover:bg-purple-700 text-white hover:scale-105'
                              }
                          `}
                          >
                            {isLoadingTransactions ? (
                              <div className="flex items-center space-x-2">
                                <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin"></div>
                                <span>
                                  {intl.formatMessage({
                                    id: 'common.loading',
                                    defaultMessage: 'Loading...'
                                  })}
                                </span>
                              </div>
                            ) : (
                              intl.formatMessage({
                                id: 'common.loadMore',
                                defaultMessage: 'Load More'
                              })
                            )}
                          </button>
                        </div>
                      )}
                    </>
                  ) : (
                    <Empty
                      description={
                        <div className="text-center">
                          <div className="text-gray-400 mb-2">
                            {intl.formatMessage({
                              id: 'page.user.noTransactions',
                              defaultMessage: 'No transactions yet'
                            })}
                          </div>
                          <div className="text-gray-500 text-sm">
                            {intl.formatMessage({
                              id: 'page.user.transactionHint',
                              defaultMessage: 'This user has no trading history'
                            })}
                          </div>
                        </div>
                      }
                      image={Empty.PRESENTED_IMAGE_SIMPLE}
                    />
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </NavBar>
  );
};

export default UserProfilePage; 