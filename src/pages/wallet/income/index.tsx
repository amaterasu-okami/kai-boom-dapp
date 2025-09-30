import React from 'react';
import { useIntl, history } from '@umijs/max';
import { NavBar } from '@/layouts/navbar';
import PageHeader from '@/components/pageHeader';
import {
  IoArrowBackOutline,
  IoSearchOutline,
  IoShareOutline,
  IoCopyOutline,
  IoSwapHorizontalOutline,
  IoArrowUpOutline,
  IoArrowDownOutline,
  IoPersonOutline,
  IoWalletOutline,
} from 'react-icons/io5';
import { message } from 'antd';
import classNames from 'classnames';

// 模擬數據
const incomeData = {
  revenue: {
    amount: '3982.2',
    currency: 'USD',
    volume: {
      percentage: '+473%',
      isPositive: true
    },
    marketCap: {
      percentage: '+2.6%',
      isPositive: true
    }
  },
  friends: 251,
  inviteCode: '4A9HU',
  exchange: {
    inviteCode: '4A9HU'
  }
};

const IncomePage: React.FC = () => {
  const intl = useIntl();

  // 處理錢包按鈕點擊
  const handleWalletClick = () => {
    history.push('/wallet');
  };

  // 處理複製邀請碼
  const handleCopyInviteCode = async () => {
    try {
      await navigator.clipboard.writeText(incomeData.inviteCode);
      message.success(intl.formatMessage({
        id: 'page.income.copySuccess',
        defaultMessage: 'Invite code copied to clipboard'
      }));
    } catch (error) {
      message.error(intl.formatMessage({
        id: 'page.income.copyFailed',
        defaultMessage: 'Failed to copy'
      }));
    }
  };

  // 處理分享
  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: intl.formatMessage({
          id: 'page.income.inviteCode',
          defaultMessage: 'Invite Code'
        }),
        text: `${intl.formatMessage({
          id: 'page.income.inviteCode',
          defaultMessage: 'My invite code'
        })}: ${incomeData.inviteCode}`,
      });
    } else {
      handleCopyInviteCode();
    }
  };

  // 處理兌換
  const handleExchange = () => {
    console.log('Exchange clicked');
  };

  return (
    <NavBar>
      <div className="flex flex-col h-full bg-black text-white">
        {/* Header */}
        <PageHeader
          title={{
            title: '',
            leftIcon: {
              asset: IoSearchOutline,
              onClick: () => console.log('Search clicked'),
            },
          }}
          action={{
            items: [
              {
                icon: IoWalletOutline,
                onClick: handleWalletClick,
              },
            ],
          }}
        />

        <div className="flex-1 overflow-y-auto px-4 py-6 space-y-6">
          {/* 收益卡片 */}
          <div className="bg-gradient-to-r from-teal-500 via-purple-500 to-purple-600 rounded-3xl p-6 text-white">
            <div className="mb-2 text-sm opacity-90">
              {intl.formatMessage({
                id: 'page.income.revenue',
                defaultMessage: 'Revenue'
              })}
            </div>
            <div className="text-4xl font-bold mb-6">
              $ {incomeData.revenue.amount}
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full border border-white/30 flex items-center justify-center">
                  <IoArrowUpOutline className="w-3 h-3 text-white" />
                </div>
                <div>
                  <div className="text-xs opacity-75">
                    {intl.formatMessage({
                      id: 'page.income.volume',
                      defaultMessage: 'volume'
                    })}
                  </div>
                  <div className={classNames("text-sm font-medium", {
                    "text-green-300": incomeData.revenue.volume.isPositive,
                    "text-red-300": !incomeData.revenue.volume.isPositive
                  })}>
                    {incomeData.revenue.volume.percentage}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full border border-white/30 flex items-center justify-center">
                  <IoArrowDownOutline className="w-3 h-3 text-white" />
                </div>
                <div>
                  <div className="text-xs opacity-75">
                    {intl.formatMessage({
                      id: 'page.income.marketCap',
                      defaultMessage: 'MarketC'
                    })}
                  </div>
                  <div className={classNames("text-sm font-medium", {
                    "text-green-300": incomeData.revenue.marketCap.isPositive,
                    "text-red-300": !incomeData.revenue.marketCap.isPositive
                  })}>
                    {incomeData.revenue.marketCap.percentage}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 好友卡片 */}
          <div className="bg-gradient-to-r from-pink-500 via-purple-500 to-blue-600 rounded-3xl p-6 text-white flex items-center justify-between">
            <div className="flex items-center gap-3">
              <IoPersonOutline className="w-6 h-6" />
              <span className="text-lg font-medium">
                {intl.formatMessage({
                  id: 'page.income.friends',
                  defaultMessage: 'Friends'
                })}
              </span>
            </div>
            <div className="text-2xl font-bold">
              {incomeData.friends}
            </div>
          </div>

          {/* 邀請碼和分享 */}
          <div className="grid grid-cols-3 gap-3">
            {/* 邀請碼 */}
            <div className="col-span-2 bg-gray-800 rounded-2xl p-4">
              <div className="text-gray-400 text-sm mb-2">
                {intl.formatMessage({
                  id: 'page.income.inviteCode',
                  defaultMessage: 'Invite Code'
                })}
              </div>
              <div className="flex items-center justify-between">
                <div className="text-white text-lg font-mono">
                  {incomeData.inviteCode}
                </div>
                <button
                  onClick={handleCopyInviteCode}
                  className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
                >
                  <IoCopyOutline className="w-4 h-4 text-gray-400" />
                </button>
              </div>
            </div>

            {/* 分享按鈕 */}
            <button
              onClick={handleShare}
              className="bg-green-600 rounded-2xl p-4 flex items-center justify-center hover:bg-green-700 transition-colors"
            >
              <IoShareOutline className="w-6 h-6 text-white" />
            </button>
          </div>

          {/* 填寫邀請碼和兌換 */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-gray-800 rounded-2xl p-4">
              <div className="text-gray-400 text-sm mb-2">
                {intl.formatMessage({
                  id: 'page.income.fillInviteCode',
                  defaultMessage: 'Fill invite code'
                })}
              </div>
              <div className="text-white font-mono">
                {incomeData.exchange.inviteCode}
              </div>
            </div>

            <button
              onClick={handleExchange}
              className="bg-gradient-to-r from-cyan-500 to-blue-600 rounded-2xl p-4 flex items-center justify-center hover:from-cyan-600 hover:to-blue-700 transition-all duration-200"
            >
              <IoSwapHorizontalOutline className="w-6 h-6 text-white mr-2" />
              <span className="text-white font-medium">
                {intl.formatMessage({
                  id: 'page.income.exchange',
                  defaultMessage: 'Exchange'
                })}
              </span>
            </button>
          </div>

          {/* 從網絡中賺錢 */}
          <div className="bg-gray-900 rounded-2xl p-6">
            <div className="flex items-center mb-4">
              <img
                src={require('@/assets/wallet/income_bottom.png')}
                alt="Earn from your network"
                className="w-26 h-auto mr-4 flex-shrink-0"
              />
              <div className="flex-1">
                <h3 className="text-white text-lg font-semibold mb-2">
                  {intl.formatMessage({
                    id: 'page.income.earnFromNetwork',
                    defaultMessage: 'Earn from your network'
                  })}
                </h3>
                <p className="text-gray-400 text-sm leading-relaxed">
                  {intl.formatMessage({
                    id: 'page.income.earnDescription',
                    defaultMessage: 'Every time your friends trade, you can earn 50% of the trading fee. Yes, forever.'
                  })}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </NavBar>
  );
};

export default IncomePage;