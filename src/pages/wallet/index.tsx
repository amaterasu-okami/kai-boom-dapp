import React from 'react';
import { useIntl, history } from '@umijs/max';
import { NavBar } from '@/layouts/navbar';
import PageHeader from '@/components/pageHeader';
import {
  IoArrowBackOutline,
  IoSettingsOutline,
  IoAddOutline,
  IoBookOutline,
  IoWalletOutline,
} from 'react-icons/io5';
import LoadImage from '@/components/loadImage';
import { MdArrowBackIos } from 'react-icons/md';
import { DEBUG } from '@/constants/env';
import { message } from 'antd';
import { FaCoins } from 'react-icons/fa6';
import DepositPage from './deposit';

// 模擬數據
const walletData = {
  balance: {
    amount: '0.0000',
    currency: 'SOL',
    usdValue: '$0.0000',
    address: '5TXBH...XFKL'
  },
  holdings: {
    amount: '$0.000',
    tokens: '0.000 SOL'
  },
  inviteRewards: {
    amount: '$0',
    tokens: '0 FRENS'
  },
  gameRewards: {
    title: 'Pump Volume Wars II',
    amount: '5 SOL',
    subtitle: 'prize_pool'  // 使用 key 而不是硬編碼文本
  },
  friends_list: [
    { id: 1, name: 'Add', avatar: null, isAdd: true },
    { id: 2, name: 'leoo', avatar: 'https://picsum.photos/60/60?random=1' },
    { id: 3, name: 'lucy', avatar: 'https://picsum.photos/60/60?random=2' },
    { id: 4, name: 'candy', avatar: 'https://picsum.photos/60/60?random=3' },
    { id: 5, name: 'rey', avatar: 'https://picsum.photos/60/60?random=4' },
  ]
};

const WalletPage: React.FC = () => {
  const intl = useIntl();

  // 處理返回按鈕
  const handleBack = () => {
    history.back();
  };

  // 處理設置按鈕
  const handleSettings = () => {
    DEBUG && console.log('Settings clicked');
  };

  // 處理充值
  const handleDeposit = () => {
    history.push('/wallet/deposit');
    DEBUG && console.log('Deposit clicked');
  };

  // 處理提現
  const handleWithdraw = () => {
    message.info(intl.formatMessage({
      id: 'common.comingSoon',
      defaultMessage: 'Coming Soon'
    }));
    DEBUG && console.log('Withdraw clicked');
  };

  return <DepositPage />

  return (
    <NavBar>
      <div className="flex flex-col h-full bg-black text-white relative">
        {/* Header */}
        <PageHeader
          title={{
            title: intl.formatMessage({
              id: 'page.wallet.title',
              defaultMessage: 'Wallet'
            }),
            leftIcon: {
              asset: MdArrowBackIos,
              onClick: handleBack,
            },
            rightIcon: {
              asset: IoSettingsOutline,
              onClick: handleSettings,
            }
          }}
          fixed
          showSafeArea
          showOverlay
          backgroundColor='transparent'
        />

        <div className="flex-1 overflow-y-auto">
          {/* 錢包餘額區域 */}
          <div className="bg-gradient-to-br from-blue-600 via-purple-600 to-purple-700 px-6 py-8 text-white pt-25">
            {/* 餘額標題和地址 */}
            <div className="flex justify-between items-start mb-6">
              <div className="text-sm opacity-90">
                {intl.formatMessage({
                  id: 'page.wallet.balance',
                  defaultMessage: 'Balance'
                })}
              </div>
              <div className="text-sm opacity-75">
                {walletData.balance.address}
              </div>
            </div>

            {/* 主要餘額 */}
            <div className="mb-2">
              <span className="text-5xl font-light mr-3">
                {walletData.balance.amount}
              </span>
              <span className="text-2xl font-normal">
                {walletData.balance.currency}
              </span>
            </div>

            {/* USD 價值 */}
            <div className="text-lg opacity-75">
              {walletData.balance.usdValue}
            </div>
          </div>

          {/* 持倉價值卡片 */}
          <div className="bg-white mx-4 my-6 rounded-2xl p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-gray-600 text-sm mb-1">
                  {intl.formatMessage({
                    id: 'page.wallet.holdings',
                    defaultMessage: 'Holdings'
                  })}
                </div>
                <div className="text-2xl font-semibold text-gray-900 mb-1">
                  {walletData.holdings.amount}
                </div>
                <div className="text-gray-600 text-sm">
                  {walletData.holdings.tokens}
                </div>
              </div>
              <IoArrowBackOutline className="w-6 h-6 text-gray-400 rotate-180" />
            </div>
          </div>

          {/* 功能按鈕 */}
          <div className="px-4 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={handleDeposit}
                className="bg-gray-800 text-white py-4 rounded-2xl font-medium hover:bg-gray-700 transition-colors"
              >
                {intl.formatMessage({
                  id: 'page.wallet.deposit',
                  defaultMessage: 'Deposit'
                })}
              </button>
              <button
                onClick={handleWithdraw}
                className="bg-gray-800 text-white py-4 rounded-2xl font-medium hover:bg-gray-700 transition-colors"
              >
                {intl.formatMessage({
                  id: 'page.wallet.withdraw',
                  defaultMessage: 'Withdraw'
                })}
              </button>
            </div>

            {/* 邀請收益卡片 */}
            <div
              className="bg-gray-800 rounded-2xl p-4 flex items-center justify-between hover:bg-gray-700 transition-colors cursor-pointer"
              onClick={() => {
                history.push('/wallet/income');
              }}
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-yellow-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-lg">
                    <FaCoins />
                  </span>
                </div>
                <span className="text-white font-medium">
                  {intl.formatMessage({
                    id: 'page.wallet.inviteRewards',
                    defaultMessage: 'Invite Rewards'
                  })}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <div className="text-white font-semibold">{walletData.inviteRewards.amount}</div>
                  <div className="text-gray-400 text-sm">{walletData.inviteRewards.tokens}</div>
                </div>
                <IoArrowBackOutline className="w-5 h-5 text-gray-400 rotate-180" />
              </div>
            </div>

            {/* 好友列表 */}
            <div className="flex gap-3 overflow-x-auto py-2">
              {walletData.friends_list.map((friend) => (
                <div key={friend.id} className="flex-shrink-0 text-center">
                  <div className="w-16 h-16 rounded-full mb-2 flex items-center justify-center">
                    {friend.isAdd ? (
                      <div
                        className="w-full h-full bg-gradient-to-br from-purple-500 to-blue-500 rounded-full flex items-center justify-center border-2 border-dashed border-purple-400"
                        onClick={() => {
                          history.push('/wallet/add');
                          DEBUG && console.log('Add friend clicked');
                        }}
                      >
                        <IoAddOutline className="w-8 h-8 text-white" />
                      </div>
                    ) : (
                      <LoadImage
                        image={friend.avatar || undefined}
                        className="w-full h-full !rounded-full object-cover overflow-hidden"
                      />
                    )}
                  </div>
                  <div className="text-white text-sm font-medium">{friend.name}</div>
                </div>
              ))}
            </div>

            {/* 遊戲獎勵卡片 */}
            <div
              className="bg-gray-800 rounded-2xl p-4 flex items-center justify-between hover:bg-gray-700 transition-colors cursor-pointer"
              onClick={() => {
                history.push('/wallet/war');
              }}
            >
              <div className="flex-1">
                <div className="text-white font-medium mb-1">{walletData.gameRewards.title}</div>
                <div className="text-gray-400 text-sm">
                  {intl.formatMessage({
                    id: 'page.wallet.prizePool',
                    defaultMessage: 'Prize Pool'
                  })}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <div className="text-white font-semibold">{walletData.gameRewards.amount}</div>
                </div>
                <IoArrowBackOutline className="w-5 h-5 text-gray-400 rotate-180" />
              </div>
            </div>

            {/* 功能列表 */}
            <div className="flex flex-col gap-3 space-y-3 pb-6">
              <button
                className="w-full bg-gray-800 rounded-2xl p-4 flex items-center justify-between hover:bg-gray-700 transition-colors"
                onClick={() => history.push('/wallet/transaction')}
              >
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 text-gray-400 flex items-center justify-center">
                    <IoBookOutline />
                  </div>
                  <span className="text-white font-medium">
                    {intl.formatMessage({
                      id: 'page.wallet.transactionHistory',
                      defaultMessage: 'Transaction History'
                    })}
                  </span>
                </div>
                <IoArrowBackOutline className="w-5 h-5 text-gray-400 rotate-180" />
              </button>

              <button
                className="w-full bg-gray-800 rounded-2xl p-4 flex items-center justify-between hover:bg-gray-700 transition-colors"
                onClick={() => history.push('/wallet/external')}
              >
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 text-gray-400 flex items-center justify-center">
                    <IoWalletOutline />
                  </div>
                  <span className="text-white font-medium">
                    {intl.formatMessage({
                      id: 'page.wallet.externalWallet',
                      defaultMessage: 'External Wallet'
                    })}
                  </span>
                </div>
                <IoArrowBackOutline className="w-5 h-5 text-gray-400 rotate-180" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </NavBar>
  );
};

export default WalletPage;