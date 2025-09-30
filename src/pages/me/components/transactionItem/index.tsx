import React from 'react';
import classNames from 'classnames';
import { useIntl } from '@umijs/max';
import { TradingTypes } from '@/types/trading';
import { formatNumber } from '@/utils/formatUtils';

export interface TransactionItemProps {
  transaction: TradingTypes.UserTransaction;
  onClick?: (id: string) => void;
}

const TransactionItem: React.FC<TransactionItemProps> = ({
  transaction,
  onClick
}) => {
  const intl = useIntl();

  // 获取交易图标
  const getTransactionIcon = (bsFlag: 'B' | 'S') => {
    return bsFlag === 'B' ? '💰' : '🔄'; // B = Buy (购买), S = Sell (出售)
  };

  // 获取交易标题
  const getTransactionTitle = (bsFlag: 'B' | 'S') => {
    return bsFlag === 'B' 
      ? intl.formatMessage({ id: 'page.me.transaction.buy', defaultMessage: 'Token Purchase' })
      : intl.formatMessage({ id: 'page.me.transaction.sell', defaultMessage: 'Token Sale' });
  };

  // 获取交易类型
  const getTransactionType = (bsFlag: 'B' | 'S'): 'purchase' | 'sale' => {
    return bsFlag === 'B' ? 'purchase' : 'sale';
  };

  // 格式化金额
  const formatAmount = (amount: number, bsFlag: 'B' | 'S') => {
    const formattedAmount = formatNumber(amount);
    const prefix = bsFlag === 'B' ? '+' : '-';
    const color: 'text-red-500' | 'text-green-500' = bsFlag === 'B' ? 'text-green-500' : 'text-red-500';
    return {
      amount: `${prefix}${formattedAmount}`,
      color
    };
  };

  // 获取类型颜色
  const getTypeColor = (type: 'purchase' | 'sale') => {
    switch (type) {
      case 'purchase':
        return 'bg-green-900/30 border-green-700/50';
      case 'sale':
        return 'bg-red-900/30 border-red-700/50';
      default:
        return 'bg-gray-900/30 border-gray-700/50';
    }
  };

  // 计算显示数据
  const icon = getTransactionIcon(transaction.bsFlag);
  const title = getTransactionTitle(transaction.bsFlag);
  const subtitle = `${transaction.coinName} (${transaction.symbol}) • ${new Date(transaction.createTime).toLocaleString()}`;
  const type = getTransactionType(transaction.bsFlag);
  const { amount, color: amountColor } = formatAmount(transaction.baseAmount, transaction.bsFlag);

  return (
    <div
      className={classNames(
        "flex items-center space-x-4 p-4 rounded-xl transition-all duration-200 cursor-pointer",
        "hover:bg-gray-800/50 active:bg-gray-700/50",
        "border border-transparent hover:border-gray-600/50",
        getTypeColor(type)
      )}
      onClick={() => onClick?.(transaction.id.toString())}
    >
      {/* 圖標 */}
      <div className={classNames(
        "w-12 h-12 rounded-xl flex items-center justify-center transition-transform duration-200 hover:scale-110",
        "bg-gray-800/70 border border-gray-700/50"
      )}>
        <span className="text-xl">{icon}</span>
      </div>

      {/* 內容 */}
      <div className="flex-1 min-w-0"> {/* min-w-0 防止文字溢出 */}
        <div className="font-medium text-white truncate">{title}</div>
        <div className="text-sm text-gray-400 truncate">{subtitle}</div>
      </div>

      {/* 金額 */}
      <div className={classNames(
        "font-semibold text-right flex-shrink-0",
        amountColor
      )}>
        {amount}
      </div>
    </div>
  );
};

export default TransactionItem;