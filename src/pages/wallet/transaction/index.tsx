import React, { useState, useMemo } from 'react';
import { useIntl, history } from '@umijs/max';
import { NavBar } from '@/layouts/navbar';
import PageHeader from '@/components/pageHeader';
import TransactionItem, { TransactionItemProps } from '@/pages/me/components/transactionItem';
import {
  IoAddOutline,
  IoSearchOutline,
} from 'react-icons/io5';
import { Input } from 'antd';
import { MdArrowBackIos } from 'react-icons/md';

// 生成 mock 交易数据
const generateMockTransactions = (): TransactionItemProps[] => {
  const transactions: TransactionItemProps[] = [
    {
      id: '1',
      type: 'purchase',
      icon: '💳',
      title: 'TOK 代币购买',
      subtitle: '2024-01-15 14:32 • Binance Smart Chain',
      amount: '+1,250.00 TOK',
      amountColor: 'text-green-500',
    },
    {
      id: '2',
      type: 'transfer',
      icon: '📤',
      title: '转出至 Crypto Wallet',
      subtitle: '2024-01-14 09:15 • 0x8f4...9a2b',
      amount: '-500.50 USDT',
      amountColor: 'text-red-500',
    },
    {
      id: '3',
      type: 'reward',
      icon: '🎁',
      title: '推荐奖励',
      subtitle: '2024-01-13 16:45 • 邀请好友奖励',
      amount: '+125.00 TOK',
      amountColor: 'text-blue-500',
    },
    {
      id: '4',
      type: 'token',
      title: 'USDT → TOK 交换',
      icon: '🔄',
      subtitle: '2024-01-12 11:22 • 去中心化交易所',
      amount: '+2,300.75 TOK',
      amountColor: 'text-blue-500',
    },
    {
      id: '5',
      type: 'sale',
      icon: '💰',
      title: 'TOK 代币出售',
      subtitle: '2024-01-11 13:08 • 已确认',
      amount: '-750.25 TOK',
      amountColor: 'text-red-500',
    },
    {
      id: '6',
      type: 'transfer',
      icon: '📥',
      title: '从 Trust Wallet 转入',
      subtitle: '2024-01-10 19:30 • 0x3c7...8d5f',
      amount: '+1,000.00 USDT',
      amountColor: 'text-green-500',
    },
    {
      id: '7',
      type: 'purchase',
      icon: '💳',
      title: 'Google Pay 充值',
      subtitle: '2024-01-09 10:45 • 已完成',
      amount: '+50.00 USD',
      amountColor: 'text-green-500',
    },
    {
      id: '8',
      type: 'reward',
      icon: '⭐',
      title: '每日签到奖励',
      subtitle: '2024-01-08 08:00 • 连续签到第7天',
      amount: '+10.00 TOK',
      amountColor: 'text-yellow-500',
    },
    {
      id: '9',
      type: 'transfer',
      icon: '📤',
      title: '转出至 MetaMask',
      subtitle: '2024-01-07 15:20 • Ethereum主网',
      amount: '-0.2 ETH',
      amountColor: 'text-red-500',
    },
    {
      id: '10',
      type: 'token',
      icon: '🔄',
      title: 'ETH → TOK 交换',
      subtitle: '2024-01-06 12:18 • Uniswap V3',
      amount: '+5,000.00 TOK',
      amountColor: 'text-blue-500',
    },
    {
      id: '11',
      type: 'purchase',
      icon: '🏦',
      title: '银行卡充值',
      subtitle: '2024-01-05 14:25 • 建设银行 ****1234',
      amount: '+100.00 USD',
      amountColor: 'text-green-500',
    },
    {
      id: '12',
      type: 'reward',
      icon: '🏆',
      title: '交易挖矿奖励',
      subtitle: '2024-01-04 20:15 • 累计交易达成',
      amount: '+50.00 TOK',
      amountColor: 'text-yellow-500',
    },
  ];

  return transactions;
};

const TransactionPage: React.FC = () => {
  const intl = useIntl();
  const [searchValue, setSearchValue] = useState<string>('');

  // 使用 mock 数据
  const allTransactions = generateMockTransactions();

  // 根据搜索值过滤交易 - 使用 useMemo 优化性能
  const filteredTransactions = useMemo(() => {
    if (!searchValue.trim()) {
      return allTransactions;
    }

    return allTransactions.filter(transaction =>
      transaction.title.toLowerCase().includes(searchValue.toLowerCase()) ||
      transaction.subtitle.toLowerCase().includes(searchValue.toLowerCase())
    );
  }, [allTransactions, searchValue]);

  // 处理返回按钮
  const handleBack = () => {
    history.back();
  };

  // 处理搜索输入变化
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchValue(e.target.value);
  };

  // 处理交易项点击
  const handleTransactionClick = (id: string) => {
    console.log('Transaction clicked:', id);
    // 这里可以跳转到交易详情页面
    // history.push(`/wallet/transaction/${id}`);
  };

  // 清除搜索
  const handleClearSearch = () => {
    setSearchValue('');
  };

  // 空状态组件
  const EmptyState = () => (
    <div className="flex-1 flex flex-col items-center justify-center px-6 py-12">
      {/* 空状态图标 */}
      <div className="mb-8 relative">
        {/* 装饰性星星和加号 */}
        <div className="absolute -top-8 -left-12 text-gray-600 text-sm transform rotate-45">+</div>
        <div className="absolute -top-10 left-16 text-gray-600 text-xs">✦</div>
        <div className="absolute -bottom-4 -right-8 text-gray-600 text-xs">✦</div>
        <div className="absolute top-12 -left-16 text-gray-600 text-sm transform rotate-45">+</div>
        <div className="absolute -top-2 right-20 text-gray-600 text-xs">+</div>

        {/* 3D 盒子图标 */}
        <div className="relative w-32 h-32 flex items-center justify-center">
          <svg
            width="120"
            height="120"
            viewBox="0 0 120 120"
            className="text-gray-600"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* 盒子底面 */}
            <path
              d="M20 70 L60 90 L100 70 L60 50 Z"
              fill="currentColor"
              opacity="0.3"
            />
            {/* 盒子左侧面 */}
            <path
              d="M20 70 L60 90 L60 110 L20 90 Z"
              fill="currentColor"
              opacity="0.5"
            />
            {/* 盒子右侧面 */}
            <path
              d="M60 90 L100 70 L100 90 L60 110 Z"
              fill="currentColor"
              opacity="0.7"
            />
            {/* 盒子顶面 */}
            <path
              d="M20 50 L60 70 L100 50 L60 30 Z"
              fill="currentColor"
              opacity="0.8"
            />
            {/* 盒子左上侧面 */}
            <path
              d="M20 50 L60 70 L60 90 L20 70 Z"
              fill="currentColor"
              opacity="0.6"
            />
            {/* 盒子右上侧面 */}
            <path
              d="M60 70 L100 50 L100 70 L60 90 Z"
              fill="currentColor"
              opacity="0.9"
            />
            {/* 盒子顶部开口线条 */}
            <path
              d="M20 50 L100 50"
              stroke="currentColor"
              strokeWidth="1"
              opacity="0.4"
            />
            <path
              d="M60 30 L60 70"
              stroke="currentColor"
              strokeWidth="1"
              opacity="0.4"
            />
          </svg>
        </div>
      </div>

      {/* 空状态文字 */}
      <div className="text-center">
        <h3 className="text-gray-400 text-lg font-medium mb-2">
          {searchValue ?
            intl.formatMessage({
              id: 'page.transaction.empty.title',
              defaultMessage: '未找到结果'
            }) :
            intl.formatMessage({
              id: 'page.transaction.empty.description',
              defaultMessage: '暂无交易记录'
            })
          }
        </h3>
        <p className="text-gray-500 text-sm">
          {searchValue ?
            intl.formatMessage({
              id: 'page.transaction.empty.description',
              defaultMessage: '暂无符合条件的交易记录'
            }) :
            '您的交易历史记录将在这里显示'
          }
        </p>
        {searchValue && (
          <button
            onClick={handleClearSearch}
            className="mt-4 text-purple-500 text-sm hover:text-purple-400 transition-colors"
          >
            清除搜索条件
          </button>
        )}
      </div>
    </div>
  );

  return (
    <NavBar>
      <div className="flex flex-col h-full bg-black text-white">
        {/* Header */}
        <PageHeader
          title={{
            title: intl.formatMessage({
              id: 'page.transaction.title',
              defaultMessage: '交易历史'
            }),
            leftIcon: {
              asset: MdArrowBackIos,
              onClick: handleBack,
            }
          }}
        />

        <div className="flex-1 flex flex-col overflow-hidden">
          {/* 搜索框 */}
          <div className="px-4 py-4">
            <div className="relative">
              <div className="absolute left-4 top-1/2 transform -translate-y-1/2 z-10">
                <IoSearchOutline className="w-5 h-5 text-gray-400" />
              </div>
              <Input
                value={searchValue}
                onChange={handleSearchChange}
                placeholder={intl.formatMessage({
                  id: 'page.transaction.searchPlaceholder',
                  defaultMessage: 'Search transactions...'
                })}
                className="search-input"
                allowClear
                style={{
                  backgroundColor: '#374151',
                  borderColor: '#4B5563',
                  color: 'white',
                  borderRadius: '16px',
                  paddingLeft: '48px',
                  paddingRight: '16px',
                  height: '48px'
                }}
              />
            </div>
          </div>

          {/* 交易数量统计 */}
          {filteredTransactions.length > 0 && (
            <div className="px-4 pb-2">
              <p className="text-sm text-gray-400">
                {intl.formatMessage({
                  id: 'page.transaction.count',
                  defaultMessage: 'Total transactions: {count}'
                }, { count: filteredTransactions.length })}
                {searchValue && allTransactions.length !== filteredTransactions.length && (
                  <span className="ml-2">
                    ({intl.formatMessage({
                      id: 'page.transaction.filteredCount',
                      defaultMessage: 'Filtered transactions: {count}'
                    }, { count: allTransactions.length - filteredTransactions.length })})
                  </span>
                )}
              </p>
            </div>
          )}

          {/* 交易列表或空状态 */}
          {filteredTransactions.length === 0 ? (
            <EmptyState />
          ) : (
            <div className="flex-1 overflow-y-auto px-4 pb-4 transaction-list">
              <div className="space-y-3">
                {filteredTransactions.map((transaction) => (
                  <TransactionItem
                    key={transaction.id}
                    {...transaction}
                    onClick={handleTransactionClick}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </NavBar>
  );
};

export default TransactionPage;