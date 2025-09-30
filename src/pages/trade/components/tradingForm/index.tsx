import { useMemo } from 'react';
import { DEBUG } from '@/constants/env';
import { TradingTypes } from '@/types/trading'
import { useNativeTOKBalance, usePoolReserves, useTradingContractData, useWalletConnection } from '../../hooks/useContractData';
import { useTradingForm, ActionTab } from '../../hooks/useTradingForm';
import { useTradingCalculations } from '../../hooks/useTradingCalculations';
import { useTradingExecution } from '../../hooks/useTradingExecution';
import {
  formatAddress,
  formatNumber,
  formatEtherValue,
  formatBalanceDisplay,
  formatPrice,
  formatMarketCapDisplay,
  formatTimeAgo
} from '@/utils/dataFormatter';
import { debugContractData, debugBalance, formatMarketCap } from '@/utils/formatUtils';
import PercentageSelector from '../percentageSelector';
import { FormattedDate, useIntl } from '@umijs/max';
import { VideoTypes } from '@/types/video';
import { useReadContract, useTransaction, useBlock } from 'wagmi';
import { message } from 'antd';
import { FaRegCopy } from 'react-icons/fa6';

interface TradingActionsProps {
  videoInfo: VideoTypes.Video;
  marketData?: TradingTypes.MarketData;
};

const TradingForm: React.FC<TradingActionsProps> = ({ videoInfo, marketData }) => {
  const intl = useIntl();

  // Data hooks
  const { address } = useWalletConnection();
  const { data: tokBalanceData } = useNativeTOKBalance();
  const { data: contractData } = useTradingContractData(videoInfo.contractAddress || '');
  const { data: liquidityPool } = usePoolReserves(videoInfo.contractAddress || '');

  const { data: poolCreationTxInfo, isLoading: isPoolCreationTxInfoLoading } = useTransaction({
    hash: liquidityPool?.pairOverview?.moreInfo?.contractInfo?.creatorTxnHash as `0x${string}`,
    query: {
      enabled: videoInfo.tradeChannel === 2 && !!liquidityPool?.pairOverview?.moreInfo?.contractInfo?.creatorTxnHash,
    },
  });

  // 使用交易hash获取区块号
  const { data: poolCreationBlock, isLoading: isPoolCreationBlockLoading } = useBlock({
    blockNumber: poolCreationTxInfo?.blockNumber,
    query: {
      enabled: !!poolCreationTxInfo?.blockNumber,
    },
  });

  // 获取最终时间戳
  const actualCreationTime =
    poolCreationBlock?.timestamp ? new Date(Number(poolCreationBlock.timestamp) * 1000).toLocaleTimeString() : "--";

  // Calculate balances
  const tokBalance = useMemo(() => {
    return tokBalanceData?.value ? parseFloat(formatEtherValue(tokBalanceData.value)) : 0;
  }, [tokBalanceData]);

  const targetTokenBalance = useMemo(() => {
    // Debug contract data when it changes
    if (DEBUG && contractData && Array.isArray(contractData)) {
      debugContractData(contractData as any[], 'TARGET_BALANCE');
    }

    if (!contractData?.[3]) return 0;

    const balanceResult = contractData[3];

    // Debug specific balance result
    if (DEBUG) {
      debugBalance(balanceResult, 'TARGET_TOKEN_BALANCE_RESULT');
    }

    // Check if the call was successful
    if (balanceResult.status !== 'success' || !balanceResult.result) {
      if (DEBUG) {
        console.warn('❌ [BALANCE] Failed to fetch target token balance:', {
          status: balanceResult.status,
          error: balanceResult.error,
          contractAddress: videoInfo.contractAddress,
          userAddress: address,
        });

        // Check if this is a contract existence issue
        if (balanceResult.error?.message?.includes('returned no data') ||
          balanceResult.error?.message?.includes('not a contract')) {
          console.warn('🔍 [BALANCE] Contract may not exist or not be an ERC20 token:', videoInfo.contractAddress);
        }
      }
      return 0;
    }

    try {
      // Ensure result is a bigint before formatting
      const balance = balanceResult.result;

      if (DEBUG) {
        debugBalance(balance, 'TARGET_TOKEN_RAW_BALANCE', 'bigint');
      }

      if (typeof balance === 'bigint') {
        const formatted = parseFloat(formatEtherValue(balance));
        if (DEBUG) {
          console.log('✅ [BALANCE] Target token balance calculated:', formatted);
        }
        return formatted;
      } else {
        if (DEBUG) {
          console.warn('❌ [BALANCE] Unexpected balance type:', typeof balance, balance);
        }
        return 0;
      }
    } catch (error) {
      if (DEBUG) {
        console.error('❌ [BALANCE] Error parsing balance:', error);
      }
      return 0;
    }
  }, [contractData]);



  // Form state management
  const {
    activeTab,
    inputAmount,
    selectedPercentage,
    isBuyMode,
    hasInputAmount,
    setActiveTab,
    setInputAmount,
    handlePercentageSelect,
  } = useTradingForm({
    initialTab: 'Buy'
  });

  // Calculations
  const {
    results,
    balanceError,
    hasValidInput,
  } = useTradingCalculations({
    videoInfo,
    inputAmount,
    isBuyMode,
    tokBalance,
    targetTokenBalance,
  });

  // Execution
  const {
    isTrading,
    lastError,
    isConnected,
    needsNetworkSwitch,
    executeBuy,
    executeSell,
  } = useTradingExecution({
    videoInfo,
    onSuccess: () => {
      DEBUG && console.log('✅ [TRADE] Trade completed successfully');
    },
    onError: (error: any) => {
      DEBUG && console.error('❌ [TRADE] Trade failed:', error);
    },
  });

  // Handle input change
  const handleInputChange = (value: string) => {
    setInputAmount(value);
  };

  // Handle percentage change
  const handlePercentageChange = (percentage: number) => {
    const availableBalance = isBuyMode ? tokBalance : targetTokenBalance;
    handlePercentageSelect(percentage, availableBalance);
  };

  // Handle tab change
  const handleTabChange = (tab: ActionTab) => {
    setActiveTab(tab);
  };

  // Handle trade execution
  const handleTrade = async () => {
    if (!hasValidInput || !results.canTrade || isTrading) return;

    const tradingDisabled = isTradingDisabled();
    if (tradingDisabled.disabled) {
      DEBUG && console.warn('Trading disabled:', tradingDisabled.reason);
      return;
    }

    try {
      if (isBuyMode) {
        await executeBuy(inputAmount);
      } else {
        await executeSell(inputAmount, contractData);
      }
    } catch (error: any) {
      DEBUG && console.error('❌ [TRADE] Trade execution failed:', error);
    }
  };

  // Check if trading is disabled
  const isTradingDisabled = () => {
    if (!isConnected) {
      return {
        disabled: true, reason: intl.formatMessage({
          id: 'page.trade.form.connectWallet',
          defaultMessage: 'Connect Wallet'
        })
      };
    }
    if (needsNetworkSwitch) {
      return {
        disabled: true, reason: intl.formatMessage({
          id: 'page.trade.form.switchNetwork',
          defaultMessage: 'Switch Network'
        })
      };
    }
    return { disabled: false, reason: '' };
  }

  // Get the error to display
  const displayError = balanceError || lastError || results.validationError;

  return (
    <div className="bg-black text-white rounded-2xl px-4">
      {DEBUG && (
        <div className="text-xs text-gray-500 mb-2 p-2 bg-gray-800 rounded">
          Debug: Connected: {isConnected ? 'Yes' : 'No'} |
          Network Switch: {needsNetworkSwitch ? 'Yes' : 'No'} |
          Disabled: {isTradingDisabled().disabled ? isTradingDisabled().reason : 'No'} |
          TOK Balance: {formatBalanceDisplay(tokBalance, 4)} |
          Target Balance: {formatBalanceDisplay(targetTokenBalance, 8)} |
          Contract Data: {contractData ? 'Loaded' : 'Loading'}
        </div>
      )}

      {/* Tab buttons */}
      <div className="flex items-center bg-[#D9D9D933] rounded-2xl mb-2">
        {(['Buy', 'Sell', 'Info'] as ActionTab[]).map((tab) => (
          <button
            key={tab}
            onClick={() => handleTabChange(tab)}
            className="flex-1 text-center font-medium"
          >
            <div className={`py-[10px] px-8 rounded-2xl ${activeTab === tab && "bg-[#8B00FF]"}`}>
              {tab === 'Buy' && intl.formatMessage({
                id: 'page.trade.buttons.buy',
                defaultMessage: 'Buy'
              })}
              {tab === 'Sell' && intl.formatMessage({
                id: 'page.trade.buttons.sell',
                defaultMessage: 'Sell'
              })}
              {tab === 'Info' && intl.formatMessage({
                id: 'page.trade.form.tabs.info',
                defaultMessage: 'Info'
              })}
            </div>

          </button>
        ))}
      </div>

      {/* Tab content */}

      {/* Buy Tab Content */}
      {activeTab === 'Buy' && (
        <div className="space-y-2">
          {/* Price display */}
          {inputAmount && results.outputAmount && results.hasOutput && (
            <div className="pt-2 text-[#616E85] text-sm">
              1 TOK ≈ {formatPrice(1 / parseFloat(results.pricePerToken))} {videoInfo.tokenSymbol}
            </div>
          )}

          {/* Input Token Amount */}
          <div className="bg-[#2A2A2A] rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-lg font-semibold">TOK</span>
              <input
                type="number"
                value={inputAmount}
                onChange={(e) => handleInputChange(e.target.value)}
                placeholder="0.00"
                className="text-2xl font-bold bg-transparent text-right outline-none"
              />
            </div>
            <div className="text-sm text-gray-400">
              {intl.formatMessage({
                id: 'page.trade.form.balance',
                defaultMessage: 'Balance: '
              })}{formatBalanceDisplay(tokBalance, 4)}{intl.formatMessage({
                id: 'page.trade.form.tok',
                defaultMessage: ' TOK'
              })}
            </div>
          </div>

          <PercentageSelector selectedPercentage={selectedPercentage} onPercentageChange={handlePercentageChange} onSwap={() => handleTabChange("Sell")} />

          {/* Output Token Amount */}
          <div className="bg-[#2A2A2A] rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-lg font-semibold">{videoInfo.tokenSymbol || intl.formatMessage({
                id: 'page.trade.form.tokenFallback',
                defaultMessage: 'TOKEN'
              })}</span>
              <span className="text-2xl font-bold">{formatBalanceDisplay(results.outputAmount, 8)}</span>
            </div>
          </div>

          {/* Error Message */}
          {displayError && (
            <div className="text-red-500 text-sm">{displayError}</div>
          )}

          <div className='flex justify-center'>
            {/* Buy Button */}
            <button
              onClick={handleTrade}
              disabled={isTrading || !results.canTrade || !hasInputAmount || isTradingDisabled().disabled}
              className={`w-full max-w-[265px] bg-[#8B00FF] ${isTrading || !results.canTrade || !hasInputAmount || isTradingDisabled().disabled ? 'opacity-50' : 'opacity-95 hover:opacity-100'
                } rounded-2xl text-white font-semibold py-4 transition-all duration-200 transform active:scale-95`}
            >
              {isTrading ? (
                <div className="flex items-center justify-center gap-2">
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>{intl.formatMessage({
                    id: 'page.trade.buttons.processing',
                    defaultMessage: 'Processing...'
                  })}</span>
                </div>
              ) : isTradingDisabled().disabled ? (
                isTradingDisabled().reason
              ) : (
                intl.formatMessage({
                  id: 'page.trade.buttons.buy',
                  defaultMessage: 'Buy'
                })
              )}
            </button>
          </div>
        </div>
      )}

      {/* Sell Tab Content */}
      {activeTab === 'Sell' && (
        <div className="space-y-2">
          {/* Price display */}
          {inputAmount && results.outputAmount && results.hasOutput && (
            <div className="pt-2 text-[#616E85] text-sm">
              1 {videoInfo.tokenSymbol} ≈ {formatPrice(1 / parseFloat(results.pricePerToken))} TOK
            </div>
          )}

          {/* Input Token Amount */}
          <div className="bg-[#2A2A2A] rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-lg font-semibold">{videoInfo.tokenSymbol || intl.formatMessage({
                id: 'page.trade.form.tokenFallback',
                defaultMessage: 'TOKEN'
              })}</span>
              <input
                type="number"
                value={inputAmount}
                onChange={(e) => handleInputChange(e.target.value)}
                placeholder="0.00"
                className="text-2xl font-bold bg-transparent text-right outline-none"
              />
            </div>
            <div className="text-sm text-gray-400">
              {intl.formatMessage({
                id: 'page.trade.form.balance',
                defaultMessage: 'Balance: '
              })}{formatBalanceDisplay(targetTokenBalance, 4)} {videoInfo.tokenSymbol}
            </div>
          </div>

          <PercentageSelector selectedPercentage={selectedPercentage} onPercentageChange={handlePercentageChange} onSwap={() => handleTabChange("Buy")} />

          {/* Output Token Amount */}
          <div className="bg-[#2A2A2A] rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-lg font-semibold">TOK</span>
              <span className="text-2xl font-bold">{formatBalanceDisplay(results.outputAmount, 4)}</span>
            </div>
          </div>

          {/* Error Message */}
          {displayError && (
            <div className="text-red-500 text-sm">{displayError}</div>
          )}

          {/* Sell Button */}
          <div className='flex justify-center'>
            <button
              onClick={handleTrade}
              disabled={isTrading || !results.canTrade || !hasInputAmount || isTradingDisabled().disabled}
              className={`w-full max-w-[265px] bg-[#8B00FF] ${isTrading || !results.canTrade || !hasInputAmount || isTradingDisabled().disabled ? 'opacity-50' : 'opacity-95 hover:opacity-100'
                } rounded-2xl text-white font-semibold py-4 transition-all duration-200 transform active:scale-95`}
            >
              {isTrading ? (
                <div className="flex items-center justify-center gap-2">
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>{intl.formatMessage({
                    id: 'page.trade.buttons.processing',
                    defaultMessage: 'Processing...'
                  })}</span>
                </div>
              ) : isTradingDisabled().disabled ? (
                isTradingDisabled().reason
              ) : (
                intl.formatMessage({
                  id: 'page.trade.buttons.sell',
                  defaultMessage: 'Sell'
                })
              )}
            </button>
          </div>
        </div>
      )}

      {activeTab === 'Info' && (
        <div className="w-full flex flex-col justify-start items-start gap-2.5 mt-[34px] mb-[17px]">
          {/* Total Liquidity */}
          <div className="self-stretch flex justify-between items-center">
            <div className="text-[#bfbfbf] text-[10px] font-medium uppercase leading-3">{intl.formatMessage({
              id: 'page.trade.form.info.totalLiquidity',
              defaultMessage: 'Total Liquidity'
            })}</div>
            <div className="text-right text-white text-sm font-normal leading-none">{formatEtherValue(liquidityPool?.pairOverview?.overview?.tokenHoldings?.['ERC20-Tokens'][1]?.value || 0, 2)} TOK</div>
          </div>

          {/* Market Cap */}
          <div className="self-stretch flex justify-between items-center">
            <div className="text-[#bfbfbf] text-[10px] font-medium uppercase leading-3">{intl.formatMessage({
              id: 'page.trade.form.info.marketCap',
              defaultMessage: 'Market cap'
            })}</div>
            <div className="text-right text-white text-sm font-normal leading-none">{formatMarketCap(marketData?.marketCap || 0)}</div>
          </div>

          {/* Holders */}
          <div className="self-stretch flex justify-between items-center">
            <span className="text-[#bfbfbf] text-[10px] font-medium uppercase leading-3">{intl.formatMessage({
              id: 'page.trade.form.info.holders',
              defaultMessage: 'Holders'
            })}</span>
            <div className="text-right text-white text-sm font-normal leading-none">{marketData?.holders}</div>
          </div>

          {/* Total Transfers */}
          <div className="self-stretch flex justify-between items-center">
            <span className="text-[#bfbfbf] text-[10px] font-medium uppercase leading-3">{intl.formatMessage({
              id: 'page.trade.form.info.totalTransfers',
              defaultMessage: 'TOTAL TRANSFERS'
            })}</span>
            <div className="text-right text-white text-sm font-normal leading-none">{marketData?.totalTransfers}</div>
          </div>

          {/* You Boom */}
          <div className="self-stretch flex justify-between items-center">
            <span className="text-[#bfbfbf] text-[10px] font-medium uppercase leading-3">{intl.formatMessage({
              id: 'page.trade.form.info.youBoom',
              defaultMessage: 'YOU boom'
            })}</span>
            <div className="text-right text-white text-sm font-normal leading-none">{formatBalanceDisplay(targetTokenBalance, 4)}</div>
          </div>

          {/* Pair */}
          <div className="self-stretch flex justify-between items-center">
            <div className="text-[#bfbfbf] text-[10px] font-medium  uppercase leading-3">{intl.formatMessage({
              id: 'page.trade.form.info.pair',
              defaultMessage: 'Pair'
            })}</div>
            <div className="flex items-center gap-2">
              <div className="text-right text-white text-sm font-normal leading-none">{formatAddress(liquidityPool?.pairObj.pair)}</div>
              <button
                onClick={() => {
                  if (liquidityPool?.pairObj.pair) {
                    navigator.clipboard.writeText(liquidityPool.pairObj.pair);
                    // You could add a toast notification here
                    DEBUG && console.log('Pair address copied:', liquidityPool.pairObj.pair);
                    message.success(intl.formatMessage({
                      id: 'page.trade.form.info.pairCopied',
                      defaultMessage: 'Pair address copied'
                    }));
                  }
                }}
                className="hover:bg-gray-700 rounded transition-colors"
                title={intl.formatMessage({
                  id: 'page.trade.form.info.copyPairAddress',
                  defaultMessage: 'Copy pair address'
                })}
              >
                <FaRegCopy className="h-3 w-3 text-gray-400 hover:text-white" />
              </button>
            </div>
          </div>

          {/* Token Creator */}
          <div className="self-stretch flex justify-between items-center">
            <div className="text-[#bfbfbf] text-[10px] font-medium uppercase leading-3">{intl.formatMessage({
              id: 'page.trade.form.info.tokenCreator',
              defaultMessage: 'Token creater'
            })}</div>
            <div className="text-right text-white text-sm font-normal leading-none">{videoInfo.kolDid || videoInfo.kolName}</div>
          </div>

          {/* Pool Created */}
          <div className="self-stretch flex justify-between items-center">
            <div className="text-[#bfbfbf] text-[10px] font-medium  uppercase leading-3">{intl.formatMessage({
              id: 'page.trade.form.info.poolCreated',
              defaultMessage: 'pool created'
            })}</div>
            <div className="text-right text-white text-sm font-normal  leading-none">{actualCreationTime}</div>
          </div>
        </div>
      )}
    </div>
  )
};

export default TradingForm;