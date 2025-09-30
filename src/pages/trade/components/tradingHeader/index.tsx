import { history } from '@umijs/max';
import { MdArrowBackIos } from 'react-icons/md';
import { FaRegCopy } from 'react-icons/fa6';
import { MdOutlineAccountBalanceWallet } from 'react-icons/md';
import { formatAddress, formatNumber, formatPrice } from '@/utils/dataFormatter';
import { DEBUG } from '@/constants/env';
import { message } from 'antd';
import { useNativeTOKBalance } from '../../hooks/useContractData';
import MarketCapProgress from '../marketCapProgress';
import PageHeader from '@/components/pageHeader';
import React from 'react';

interface TradingHeaderProps {
  tokenName: string;
  tokenSymbol: string;
  marketCap: string;
  currentPrice: string;
  showMarketCap: boolean;
  contractAddress: string;
  videoId: string;
  priceChange: number;
};

export const TradingHeader: React.FC<TradingHeaderProps> = ({
  tokenName,
  tokenSymbol,
  marketCap,
  currentPrice,
  showMarketCap,
  contractAddress,
  videoId,
  priceChange
}) => {
  const handleCopyAddress = () => {
    navigator.clipboard.writeText(contractAddress)
      .then(() => {
        message.success('Address copied to clipboard');
      })
      .catch(err => {
        DEBUG && console.error('Failed to copy address: ', err);
      });
    DEBUG && console.log('Copy address to clipboard');
  };

  const handleGoBack = () => {
    history.back();
    DEBUG && console.log('Go back to previous page');
  };

  const { data: tokBalance } = useNativeTOKBalance();

  return (
    <React.Fragment>
      <PageHeader
        title={{
          title: tokenName,
          leftIcon: {
            asset: MdArrowBackIos,
            onClick: handleGoBack,
            size: 20
          },
        }}
        action={{
          items: [
            {
              label: formatNumber(tokBalance?.value || 0),
              iconSize: 20,
              className: 'text-gray-400 hover:text-white'
            },
            {
              onClick: handleCopyAddress,
              icon: MdOutlineAccountBalanceWallet,
              iconSize: 20,
              className: 'text-gray-400 hover:text-white'
            }
          ]
        }}
        className="border-b border-gray-800/50 !px-4"
      />

      <div className="flex flex-col flex-shrink-0 bg-black text-white px-4 py-3 pt-safe gap-4">
        {/* Token info row */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Token avatar */}
            <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-blue-500 rounded-full flex items-center justify-center">
              <span className="text-sm font-bold text-white">
                {tokenSymbol.charAt(0)}
              </span>
            </div>

            {/* Token symbol and badge */}
            <div className="flex items-center gap-2">
              <span className="text-white font-medium">{tokenSymbol}</span>
              <span className="bg-purple-600 text-white text-xs px-2 rounded-full">
                #{videoId}
              </span>
            </div>
          </div>

          {/* Contract Address */}
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-400">{formatAddress(contractAddress)}</span>
            <button
              onClick={handleCopyAddress}
              className="p-1"
            >
              <FaRegCopy className="w-4 h-4 text-gray-400" />
            </button>
          </div>
        </div>

        {/* Market cap and price change row */}
        <div className="flex items-center gap-4 justify-between">
          <div className='flex items-center gap-4'>
            <div className="text-lg font-bold text-white">{showMarketCap ? marketCap : formatPrice(Number(currentPrice), { decimals: 8, showZeros: true, prefix: '' }) + ' TOK'}</div>
            {Number(marketCap) < 10000 && <MarketCapProgress marketCap={marketCap} targetCap={10000} />}
          </div>

          <div className={`text-sm font-medium ${priceChange >= 0 ? 'text-red-400' : 'text-green-400'}`}>
            {priceChange >= 0 ? '▼' : '▲'} {formatPrice(Math.abs(priceChange), { decimals: 2 })}%
          </div>
        </div>
      </div>
    </React.Fragment>
  );
};