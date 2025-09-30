import React, { useState, useEffect } from 'react';
import classNames from 'classnames';
import { Upload, message, Input, Modal, Spin, Empty } from 'antd';
import { MdEdit } from 'react-icons/md';
import PageHeader from '@/components/pageHeader';
import WalletProvider from '@/contexts/walletProvider';
import { NavBar } from '@/layouts/navbar';
import VideoItem, { VideoItemProps } from './components/videoItem';
import TransactionItem, { TransactionItemProps } from './components/transactionItem';
import ImgCrop from 'antd-img-crop';
import type { RcFile, UploadFile, UploadProps } from 'antd/es/upload/interface';

import { MdOutlineAccountBalanceWallet, MdSettings } from 'react-icons/md';
import { PiUserBold, PiRepeatBold } from 'react-icons/pi';
import { history, useIntl, useModel } from '@umijs/max';
import LoadImage from '@/components/loadImage';
import { useUserProfile } from './hooks/useUserProfile';
import { UserTypes } from '@/types/user';
import { VideoTypes } from '@/types/video';
import { TradingTypes } from '@/types/trading';
import { formatNumber } from '@/utils/dataFormatter';


const MePage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'videos' | 'transactions'>('videos');
  const {
    userInfo,
    isLoadingUserInfo,
    userMarketCap,
    updateProfile,
    uploadAvatar,
    isUploadingAvatar,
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
  } = useUserProfile();
  const [avatarHovered, setAvatarHovered] = useState<boolean>(false);

  // 用戶名編輯相關狀態
  const [isEditingUsername, setIsEditingUsername] = useState<boolean>(false);
  const [tempUsername, setTempUsername] = useState<string>('');

  // 頭像上傳進度
  const [uploadProgress, setUploadProgress] = useState<number>(0);

  const intl = useIntl();



  // Note: formatVideoForUI function removed since VideoItem now accepts full video object

  const handleVideoClick = (videoId: string) => {
    console.log('點擊視頻:', videoId);
    // 跳转到视频详情页
    history.push(`/video/${videoId}`);
  };

  const handleTransactionClick = (transactionId: string) => {
    console.log('點擊交易記錄:', transactionId);
    // 處理交易記錄點擊邏輯，例如跳轉到交易詳情頁
  };

  // 注意：现在使用 react-query 自动管理数据获取，不需要手动在 useEffect 中调用

  // 處理頭像上傳
  const handleAvatarUpload: UploadProps['customRequest'] = async (options) => {
    const { file, onSuccess, onError } = options;

    try {
      setUploadProgress(0);

      const avatarUrl = await uploadAvatar({
        file: file as File,
        onProgress: (progress) => {
          setUploadProgress(progress);
        }
      });

      message.success(intl.formatMessage({
        id: 'success.avatar.uploadSuccess',
        defaultMessage: 'Avatar updated successfully'
      }));

      setUploadProgress(0);
      onSuccess?.(avatarUrl);
    } catch (error) {
      console.error('頭像上傳失敗:', error);

      // 检查是否是认证错误
      const errorMessage = (error as Error)?.message;
      if (errorMessage?.includes('用户未登录') || errorMessage?.includes('未登录')) {
        message.error(intl.formatMessage({
          id: 'error.avatar.notLoggedIn',
          defaultMessage: 'Please connect your wallet and sign the message to upload avatar'
        }));
      } else {
        message.error(intl.formatMessage({
          id: 'error.avatar.uploadFailed',
          defaultMessage: 'Avatar upload failed'
        }));
      }

      setUploadProgress(0);
      onError?.(error as Error);
    }
  };

  // 上傳前驗證
  const beforeUpload = (file: RcFile) => {
    const isJpgOrPng = file.type === 'image/jpeg' || file.type === 'image/png' || file.type === 'image/webp';
    if (!isJpgOrPng) {
      message.error(intl.formatMessage({
        id: 'error.avatar.invalidFormat',
        defaultMessage: 'You can only upload JPG/PNG/WEBP files!'
      }));
      return false;
    }

    const isLt5M = file.size / 1024 / 1024 < 5;
    if (!isLt5M) {
      message.error(intl.formatMessage({
        id: 'error.avatar.tooLarge',
        defaultMessage: 'Image must smaller than 5MB!'
      }));
      return false;
    }

    return true;
  };

  // 處理用戶名編輯
  const handleUsernameEdit = () => {
    setTempUsername(userInfo?.nickname || '');
    setIsEditingUsername(true);
  };

  const handleUsernameConfirm = async () => {
    if (!tempUsername.trim()) {
      message.error(intl.formatMessage({
        id: 'error.username.required',
        defaultMessage: 'Username cannot be empty'
      }));
      return;
    }

    try {
      await updateProfile({
        nickname: tempUsername.trim(),
      });

      setIsEditingUsername(false);

      message.success(intl.formatMessage({
        id: 'success.username.updated',
        defaultMessage: 'Username updated successfully'
      }));
    } catch (error) {
      console.error('用戶名更新失敗:', error);
      message.error(intl.formatMessage({
        id: 'error.username.updateFailed',
        defaultMessage: 'Failed to update username'
      }));
    }
  };

  const handleUsernameCancel = () => {
    setTempUsername('');
    setIsEditingUsername(false);
  };

  return (
    <NavBar>
      <div className="h-full bg-black text-white flex flex-col">
        {/* 固定的页面头部 */}
        <div className="flex-shrink-0">
          <PageHeader
            title={{
              title: intl.formatMessage({
                id: 'page.me.profile',
                defaultMessage: 'Profile'
              }),
              rightIcon: {
                asset: MdSettings,
                onClick: () => {
                  history.push('/me/setting');
                },
              }
            }}
          />
        </div>

        {/* 可滚动的内容区域 */}
        <div className="flex-1 overflow-y-auto">
          <div className="pb-4">
            {/* 用戶資訊區域 */}
            <div className="flex flex-col items-center px-6 pt-4 pb-6">
              {/* 頭像 */}
              <div
                className="relative mb-4"
                onMouseEnter={() => setAvatarHovered(true)}
                onMouseLeave={() => setAvatarHovered(false)}
              >
                <div
                  className="w-32 h-32 rounded-full p-1"
                  style={{
                    background: 'linear-gradient(180deg, #8B00FF 0%, #FE2B54 45.67%, #00F2EA 100%)'
                  }}
                >
                  <div className="w-full h-full rounded-full bg-gray-600 flex items-center justify-center overflow-hidden relative">
                    <LoadImage
                      image={userInfo?.headImg}
                      className="w-full h-full object-cover rounded-full"
                    />

                    {/* 上傳進度覆蓋層 */}
                    {isUploadingAvatar && (
                      <div className="absolute inset-0 flex items-center justify-center rounded-full bg-black/70 z-20">
                        <div className="text-center">
                          <div className="w-16 h-16 border-4 border-gray-300 border-t-purple-500 rounded-full animate-spin mb-2"></div>
                          <div className="text-white text-sm font-medium">{uploadProgress}%</div>
                        </div>
                      </div>
                    )}

                    {/* 懸停時顯示編輯按鈕 - 添加平滑動畫 */}
                    <div className={`
                    absolute inset-0 flex items-center justify-center rounded-full z-10
                    transition-all duration-300 ease-in-out
                    ${avatarHovered && !isUploadingAvatar
                        ? 'bg-black/60 opacity-100 scale-100'
                        : 'bg-black/0 opacity-0 scale-95 pointer-events-none'
                      }
                  `}>
                      <ImgCrop
                        rotationSlider
                        aspectSlider
                        showGrid
                        quality={0.8}
                        aspect={1}
                        modalTitle={intl.formatMessage({
                          id: 'page.me.editAvatar',
                          defaultMessage: 'Edit Avatar'
                        })}
                        modalOk={intl.formatMessage({
                          id: 'common.confirm',
                          defaultMessage: 'Confirm'
                        })}
                        modalCancel={intl.formatMessage({
                          id: 'common.cancel',
                          defaultMessage: 'Cancel'
                        })}
                      >
                        <Upload
                          customRequest={handleAvatarUpload}
                          beforeUpload={beforeUpload}
                          showUploadList={false}
                          accept="image/*"
                          disabled={isUploadingAvatar}
                        >
                          <div className={`
                          w-12 h-12 bg-white/20 rounded-full flex items-center justify-center 
                          transition-all duration-200 ease-in-out
                          ${isUploadingAvatar
                              ? 'cursor-not-allowed opacity-50'
                              : 'cursor-pointer hover:bg-white/30 hover:scale-110'
                            }
                          ${avatarHovered ? 'animate-fade-in-up' : ''}
                        `}>
                            <MdEdit className={`text-white text-xl transition-transform duration-200 ${!isUploadingAvatar ? 'hover:scale-110' : ''}`} />
                          </div>
                        </Upload>
                      </ImgCrop>
                    </div>
                  </div>
                </div>
              </div>

              {/* 用戶名 - 可編輯 */}
              <div
                className="flex items-center group cursor-pointer mb-6"
                onClick={handleUsernameEdit}
              >
                <div className="text-xl font-semibold group-hover:text-purple-400 transition-colors duration-200">
                  {userVideosRawData?.pages[0]?.userInfo.did || userVideosRawData?.pages[0]?.userInfo.nickname || userInfo?.did || userInfo?.nickname}
                </div>
              </div>

              {/* 統計數據 */}
              <div className="flex items-center justify-center space-x-8 mb-6">
                <div
                  className="text-center cursor-pointer hover:text-purple-400 transition-colors duration-200"
                  onClick={() => {
                    history.push(`/me/following?visitUid=${userInfo?.uid}`);
                  }}
                >
                  <div className="text-lg font-bold">{userInfo?.followingCount || 0}</div>
                  <div className="text-sm text-gray-400">
                    {intl.formatMessage({
                      id: 'page.me.following',
                      defaultMessage: 'Following'
                    })}
                  </div>
                </div>
                <div className="w-px h-8 bg-gray-600" />
                <div
                  className="text-center cursor-pointer hover:text-purple-400 transition-colors duration-200"
                  onClick={() => {
                    history.push(`/me/followers?visitUid=${userInfo?.uid}`);
                  }}
                >
                  <div className="text-lg font-bold">{userInfo?.followerCount || 0}</div>
                  <div className="text-sm text-gray-400">
                    {intl.formatMessage({
                      id: 'page.me.followers',
                      defaultMessage: 'Followers'
                    })}
                  </div>
                </div>
                <div className="w-px h-8 bg-gray-600" />
                <div
                  className="text-center cursor-pointer hover:text-purple-400 transition-colors duration-200"
                >
                  <div className="text-lg font-bold">{formatNumber(userMarketCap || 0)}</div>
                  <div className="text-sm text-gray-400">
                    {intl.formatMessage({
                      id: 'page.me.marketCap',
                      defaultMessage: 'Market Cap'
                    })}
                  </div>
                </div>

                {/* 連接錢包按鈕 */}
                <div className="w-full max-w-sm">
                  <WalletProvider
                    buttonType='primary'
                    connectButton={{
                      text: intl.formatMessage({
                        id: 'page.me.connectWallet',
                        defaultMessage: 'Connect Wallet',
                      }),
                      icon: MdOutlineAccountBalanceWallet,
                    }}
                    switchButton={{
                      text: intl.formatMessage({
                        id: 'context.walletProvider.switchChain',
                        defaultMessage: 'Switch Network',
                      }),
                      icon: MdOutlineAccountBalanceWallet,
                    }}
                    manageButton={{
                      icon: MdOutlineAccountBalanceWallet,
                    }}
                    className="w-full"
                  >
                    <></>
                    {/* 只有在完成认证后才显示这个内容 */}
                    {/* <div className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-4 px-6 rounded-2xl transition-colors duration-200 flex items-center justify-center space-x-3">
                    <MdOutlineAccountBalanceWallet className="text-xl" />
                    <span>
                      {intl.formatMessage({
                        id: 'page.me.walletConnected',
                        defaultMessage: 'Wallet Connected',
                      })}
                    </span>
                  </div> */}
                  </WalletProvider>
                </div>
              </div>
            </div>

            {/* 可滚动的内容区域 */}
            <div className="flex-1 overflow-y-auto">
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
                      id: 'page.me.myVideos',
                      defaultMessage: 'My Videos'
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
                      id: 'page.me.transactions',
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
                      // Video Grid Skeleton for grid-cols-3
                      <div className="grid grid-cols-3 gap-3">
                        {Array.from({ length: 6 }).map((_, index) => (
                          <div key={index} className="relative aspect-[3/4] rounded-lg overflow-hidden bg-gray-800 animate-pulse">
                            {/* Thumbnail skeleton */}
                            <div className="w-full h-full bg-gray-700"></div>

                            {/* Overlay gradient skeleton */}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />

                            {/* Market performance badge skeleton - top right */}
                            <div className="absolute top-2 right-2 z-20">
                              <div className="bg-gray-600 rounded-full px-2 py-1 flex items-center gap-1">
                                <div className="w-3 h-3 bg-gray-500 rounded-full"></div>
                                <div className="w-8 h-3 bg-gray-500 rounded"></div>
                              </div>
                            </div>

                            {/* Market cap badge skeleton - top left */}
                            <div className="absolute top-2 left-2 z-20">
                              <div className="bg-gray-700 rounded-full px-2 py-1 flex items-center gap-1">
                                <div className="w-3 h-3 bg-gray-600 rounded-full"></div>
                                <div className="w-6 h-3 bg-gray-600 rounded"></div>
                              </div>
                            </div>

                            {/* Bottom info skeleton */}
                            <div className="absolute bottom-0 left-0 right-0 p-3 z-10">
                              <div className="flex items-center justify-between">
                                {/* Creator info skeleton */}
                                <div className="flex items-center gap-2 flex-1">
                                  <div className="w-5 h-5 bg-gray-600 rounded-full"></div>
                                  <div className="w-12 h-3 bg-gray-600 rounded"></div>
                                </div>
                                {/* Token info skeleton */}
                                <div className="w-8 h-3 bg-gray-600 rounded"></div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : userVideos.length > 0 ? (
                      <>
                        <div className="grid grid-cols-3 gap-3">
                          {userVideos.map((video) => (
                            <VideoItem
                              key={video.id}
                              video={video}
                              onClick={handleVideoClick}
                            />
                          ))}
                        </div>

                        {/* 加载更多按钮 */}
                        {userVideosPagination.hasMore && (
                          <>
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
                        )}
                      </>
                    ) : (
                      <Empty
                        description={
                          <div className="text-center">
                            <div className="text-gray-400 mb-2">
                              {intl.formatMessage({
                                id: 'page.me.noVideos',
                                defaultMessage: 'No videos yet'
                              })}
                            </div>
                            <div className="text-gray-500 text-sm">
                              {intl.formatMessage({
                                id: 'page.me.videoHint',
                                defaultMessage: 'Your uploaded videos will appear here. {link} to get started.'
                              }, {
                                link: (
                                  <button
                                    onClick={() => history.push('/create')}
                                    className="!text-purple-400 hover:text-purple-300 hover:underline transition-colors duration-200 cursor-pointer"
                                  >
                                    {intl.formatMessage({
                                      id: 'page.me.createVideo',
                                      defaultMessage: 'Create Video'
                                    })}
                                  </button>
                                )
                              })}
                            </div>
                          </div>
                        }
                        image={Empty.PRESENTED_IMAGE_SIMPLE}
                      />
                    )}
                  </div>
                )}

                {(activeTab as 'videos' | 'transactions') === 'transactions' && (
                  <div className="space-y-3">
                    {isLoadingTransactions ? (
                      <div className="flex justify-center py-8">
                        <Spin size="large" />
                      </div>
                    ) : transactions.length > 0 ? (
                      <>
                        {transactions.map((transaction) => {
                          return (
                            <TransactionItem
                              key={transaction.id}
                              onClick={handleTransactionClick}
                              transaction={transaction}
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
                                id: 'page.me.noTransactions',
                                defaultMessage: 'No transactions yet'
                              })}
                            </div>
                            <div className="text-gray-500 text-sm">
                              {intl.formatMessage({
                                id: 'page.me.transactionHint',
                                defaultMessage: 'Your trading history will appear here. {link} to start trading.'
                              }, {
                                link: (
                                  <button
                                    onClick={() => history.push('/trade')}
                                    className="!text-purple-400 hover:text-purple-300 hover:underline transition-colors duration-200 cursor-pointer"
                                  >
                                    {intl.formatMessage({
                                      id: 'page.me.startTrading',
                                      defaultMessage: 'Start Trading'
                                    })}
                                  </button>
                                )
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

          {/* 用戶名編輯對話框 */}
          <Modal
            centered
            title={intl.formatMessage({
              id: 'page.me.editUsername',
              defaultMessage: 'Edit Username'
            })}
            open={isEditingUsername}
            onOk={handleUsernameConfirm}
            onCancel={handleUsernameCancel}
            okText={intl.formatMessage({
              id: 'common.confirm',
              defaultMessage: 'Confirm'
            })}
            cancelText={intl.formatMessage({
              id: 'common.cancel',
              defaultMessage: 'Cancel'
            })}
            styles={{
              mask: { backgroundColor: 'rgba(0, 0, 0, 0.6)' }
            }}
            className="dark-modal"
          >
            <div className="py-4">
              <div className="mb-3 text-sm text-gray-400">
                {intl.formatMessage({
                  id: 'page.me.usernameHint',
                  defaultMessage: 'Username can only contain letters, numbers and underscores'
                })}
              </div>
              <Input
                value={tempUsername}
                onChange={(e) => setTempUsername(e.target.value)}
                placeholder={intl.formatMessage({
                  id: 'page.me.usernamePlaceholder',
                  defaultMessage: 'Enter your username'
                })}
                maxLength={30}
                showCount
                className="bg-gray-800 border-gray-700 text-white"
                autoFocus
                onPressEnter={handleUsernameConfirm}
              />
            </div>
          </Modal>
        </div>
      </div>
    </NavBar >
  );
};

export default MePage;
