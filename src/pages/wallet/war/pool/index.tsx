import React from 'react';
import { useIntl, history } from '@umijs/max';
import { NavBar } from '@/layouts/navbar';
import PageHeader from '@/components/pageHeader';
import { MdArrowBackIos } from 'react-icons/md';

// 模擬獎池數據
const prizePoolData = {
  totalPrize: '5 SOL',
  prizes: [
    { rank: '1st', amount: '2.5 SOL' },
    { rank: '2nd', amount: '1.5 SOL' },
    { rank: '3rd', amount: '1.0 SOL' },
  ]
};

const PrizePoolPage: React.FC = () => {
  const intl = useIntl();

  // 處理返回按鈕
  const handleBack = () => {
    history.back();
  };

  return (
    <NavBar>
      <div className="flex flex-col h-full bg-black text-white">
        {/* Header */}
        <PageHeader
          title={{
            title: intl.formatMessage({
              id: 'page.war.prizePool',
              defaultMessage: 'Prize Pool'
            }),
            leftIcon: {
              asset: MdArrowBackIos,
              onClick: handleBack,
            },
          }}
          fixed
          showSafeArea
          showOverlay
          backgroundColor='transparent'
        />

        <div className="flex-1 overflow-y-auto pt-24">
          {/* 總獎池金額 */}
          <div className="flex justify-between items-center px-6 py-4">
            <h1 className="text-2xl font-bold text-white">
              {intl.formatMessage({
                id: 'page.war.prizePool',
                defaultMessage: 'Prize Pool'
              })}
            </h1>
            <div className="text-2xl font-bold text-white">
              {prizePoolData.totalPrize}
            </div>
          </div>

          {/* 獎項列表 */}
          <div className="px-6 py-4">
            <div className="space-y-4">
              {prizePoolData.prizes.map((prize, index) => (
                <div 
                  key={index}
                  className="flex justify-between items-center py-4 border-b border-gray-800 last:border-b-0"
                >
                  <div className="text-lg font-medium text-white">
                    {prize.rank}
                  </div>
                  <div className="text-lg font-medium text-white">
                    {prize.amount}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </NavBar>
  );
};

export default PrizePoolPage;