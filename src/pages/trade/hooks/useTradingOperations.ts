import { useCallback, useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  useWriteContract,
  useWaitForTransactionReceipt,
  useSwitchChain,
  useConnect
} from 'wagmi';
import { parseEther, maxUint256 } from 'viem';
import { formatEtherValue } from '@/utils/formatUtils';
import dayjs from 'dayjs';

// Stores
import { useTradingUIStore } from '../stores/tradingUiStore';

// Hooks
import {
  useNativeTOKBalance,
  usePoolReserves,
  useTradingContractData,
  useWalletConnection
} from './useContractData';

// ABIs and constants
import buySellAbi from '@/abis/buySellAbi';
import swapAbi from '@/abis/swapAbi';

// Types
import { TradingTypes } from '@/types/trading';
import { calculatePercentageAmount, CalculationInputs, CalculationResults, updateCalculations } from '../utils/tradeCalculations';
import { DEBUG, ENV } from '@/constants/env';
import { TOK_TOKEN_CONTRACT } from '@/constants/chains/tok';

interface TradingOperationsParams {
  tokenData: TradingTypes.TokenData;
  onSuccess?: (result: any) => void;
  onError?: (error: any) => void;
};

/**
 * Main hook for trading operations
 * Combines UI state, calculations, and blockchain operations
 */
export function useTradingOperations({ tokenData, onSuccess, onError }: TradingOperationsParams) {
  const queryClient = useQueryClient();

  // Zustand stores
  const {
    activeTab,
    inputAmount,
    setInputAmount,
    setActiveTab,
    selectedPercentage,
    isTrading,
    setSelectedPercentage,
    setIsTrading,
    setLastError,
    clearError,
    resetTradingForm,
  } = useTradingUIStore();

  // Wagmi hooks
  const { writeContract } = useWriteContract();
  const { switchChain } = useSwitchChain();
  const { address, isConnected, isCorrectNetwork, needsNetworkSwitch } = useWalletConnection();
  const { connect, connectors } = useConnect();
  // Data hooks
  const { data: tokBalance, refetch: refetchTokBalance } = useNativeTOKBalance();
  const { data: contractData, refetch: refetchContractData } = useTradingContractData(
    tokenData.videoInfo?.contractAddress || ''
  );

  // Transaction monitoring
  const [currentTxHash, setCurrentTxHash] = useState<`0x${string}` | undefined>();
  const { data: receipt, status } = useWaitForTransactionReceipt({
    hash: currentTxHash,
  });

  const { data: poolReserves = { tokReserve: 0, targetTokenReserve: 0 } } = usePoolReserves(tokenData.videoInfo?.contractAddress || '');
  const { tokReserve, targetTokenReserve } = poolReserves;
  const isOnDex = tokenData.videoInfo?.tradeChannel === 2;

  const [inputs, setInputs] = useState<CalculationInputs>({
    inputAmount: '0',
    contractData: null,
    tokBalance: 0,
    targetTokenBalance: 0,
    isBuy: false,
    isOnDex: false,
    tokReserve: 0,
    targetTokenReserve: 0,
  });

  const [results, setResults] = useState<CalculationResults>({
    outputAmount: '0',
    pricePerToken: '0',
    priceImpact: 0,
    minimumReceived: '0',
    isValid: false,
    validationError: null,
  });

  // Update calculations when data changes
  useEffect(() => {
    const tokBalanceAmount = tokBalance ? parseFloat(formatEtherValue(tokBalance.value)) : 0;
    const targetTokenBalance = contractData?.[3] ?
      parseFloat(formatEtherValue(contractData[3].result as bigint)) : 0;

    const inputs = {
      inputAmount,
      contractData: contractData as any || null,
      tokBalance: tokBalanceAmount,
      targetTokenBalance,
      isBuy: activeTab === 'Buy',
      tokReserve,
      targetTokenReserve,
      isOnDex: isOnDex
    };
    setInputs(inputs);
    const results = updateCalculations(inputs);
    setResults(results);
  }, [
    inputAmount,
    activeTab,
  ]);

  // Handle transaction success
  useEffect(() => {
    if (status === 'success' && receipt) {
      DEBUG && console.log('✅ [TRADE] Transaction successful:', receipt);

      // Refresh data
      refetchTokBalance();
      refetchContractData();

      // Invalidate queries
      queryClient.invalidateQueries({ queryKey: ['market-data'] });
      queryClient.invalidateQueries({ queryKey: ['trading-activity'] });
      queryClient.invalidateQueries({ queryKey: ['chart-data'] });

      // Reset UI state
      setIsTrading(false);
      resetTradingForm();
      clearError();
      setCurrentTxHash(undefined);

      onSuccess?.(receipt);
    }
  }, [status, receipt]);

  // Network switching
  const switchToCorrectNetwork = async () => {
    const expectedChainId = ENV !== 'production' ? 15042 : 9200;

    return new Promise((resolve, reject) => {
      switchChain(
        { chainId: expectedChainId as any },
        {
          onSuccess: () => resolve({ success: true, code: 200 }),
          onError: (error) => reject({ success: false, code: 500, error }),
        }
      );
    });
  };

  // Execute buy operation for direct bonding curve (non-DEX)
  const executeBuyDirect = async (amount: string) => {
    if (!tokenData.videoInfo?.contractAddress || !address) return;

    try {
      setIsTrading(true);
      clearError();

      // Ensure we have a valid signer before proceeding
      if (!isConnected) {
        throw new Error("Wallet not connected. Please connect your wallet first.");
      };

      writeContract(
        {
          abi: buySellAbi[ENV].abi,
          address: tokenData.videoInfo.contractAddress as `0x${string}`,
          functionName: 'buy',
          value: parseEther(amount),
          account: address,
        },
        {
          onSuccess: (txHash) => {
            DEBUG && console.log('🔄 [BUY-DIRECT] Transaction submitted:', txHash);
            setCurrentTxHash(txHash);
          },
          onError: (error) => {
            console.error('❌ [BUY-DIRECT] Transaction failed:', error);
            setIsTrading(false);
            setLastError(error.message);
            onError?.(error);
          },
        }
      );
    } catch (error: any) {
      DEBUG && console.error('❌ [BUY-DIRECT] Buy operation failed:', error);
      setIsTrading(false);
      setLastError(error.message);
      onError?.(error);
    }
  };

  // Execute buy operation for DEX (tradeChannel = 2)
  const executeBuyDex = async (amount: string) => {
    if (!tokenData.videoInfo?.contractAddress || !address) return;

    try {
      setIsTrading(true);
      clearError();

      // Ensure we have a valid signer before proceeding
      if (!isConnected) {
        throw new Error("Wallet not connected. Please connect your wallet first.");
      };

      // Create deadline 10 minutes from now
      const deadline = dayjs().add(10, 'minute').unix();

      writeContract(
        {
          abi: swapAbi[ENV].abi,
          address: swapAbi[ENV].address as `0x${string}`,
          functionName: 'swapExactETHForTokens',
          args: [
            BigInt(0), // Min amount out (0 = accept any slippage, should be improved)
            [
              TOK_TOKEN_CONTRACT as `0x${string}`,
              tokenData.videoInfo.contractAddress as `0x${string}`
            ],
            address as `0x${string}`,
            BigInt(deadline),
          ],
          value: parseEther(amount),
          account: address,
        },
        {
          onSuccess: (txHash) => {
            console.log('🔄 [BUY-DEX] Transaction submitted:', txHash);
            setCurrentTxHash(txHash);
          },
          onError: (error) => {
            DEBUG && console.error('❌ [BUY-DEX] Transaction failed:', error);
            setIsTrading(false);
            setLastError(error.message);
            onError?.(error);
          },
        }
      );
    } catch (error: any) {
      DEBUG && console.error('❌ [BUY-DEX] Buy operation failed:', error);
      setIsTrading(false);
      setLastError(error.message);
      onError?.(error);
    };
  };

  // Execute sell operation for direct bonding curve (non-DEX)
  const executeSellDirect = async (amount: string) => {
    if (!tokenData.videoInfo?.contractAddress || !address || !contractData) return;

    try {
      setIsTrading(true);
      clearError();

      const contractAddress = tokenData.videoInfo.contractAddress as `0x${string}`;

      const sellContract = () => {
        writeContract(
          {
            abi: buySellAbi[ENV].abi,
            address: contractAddress,
            functionName: 'sell',
            args: [parseEther(amount)],
            account: address,
          },
          {
            onSuccess: (txHash) => {
              DEBUG && console.log('🔄 [SELL-DIRECT] Transaction submitted:', txHash);
              setCurrentTxHash(txHash);
            },
            onError: (error) => {
              DEBUG && console.error('❌ [SELL-DIRECT] Transaction failed:', error);
              setIsTrading(false);
              setLastError(error.message);
              onError?.(error);
            },
          }
        );
      };

      // Check allowance
      const approveAmount = (contractData[2]?.result as bigint) || BigInt(0);
      const valueWei = parseEther(amount);

      if (approveAmount >= valueWei) {
        sellContract();
      } else {
        // Need to approve first
        writeContract(
          {
            abi: buySellAbi[ENV].abi,
            address: contractAddress,
            functionName: 'approve',
            args: [contractAddress, maxUint256],
            account: address,
          },
          {
            onSuccess: () => {
              DEBUG && console.log('✅ [APPROVE-DIRECT] Approval successful, executing sell...');
              sellContract();
            },
            onError: (error) => {
              DEBUG && console.error('❌ [APPROVE-DIRECT] Approval failed:', error);
              setIsTrading(false);
              setLastError(error.message);
              onError?.(error);
            },
          }
        );
      };
    } catch (error: any) {
      DEBUG && console.error('❌ [SELL-DIRECT] Sell operation failed:', error);
      setIsTrading(false);
      setLastError(error.message);
      onError?.(error);
    }
  };

  // Execute sell operation for DEX (tradeChannel = 2)
  const executeSellDex = async (amount: string) => {
    if (!tokenData.videoInfo?.contractAddress || !address || !contractData) return;

    try {
      setIsTrading(true);
      clearError();

      const contractAddress = tokenData.videoInfo.contractAddress as `0x${string}`;

      // Create deadline 10 minutes from now
      const deadline = dayjs().add(10, 'minute').unix();

      const sellContract = () => {
        writeContract(
          {
            abi: swapAbi[ENV].abi,
            address: swapAbi[ENV].address as `0x${string}`,
            functionName: 'swapExactTokensForETH',
            args: [
              parseEther(amount),
              BigInt(0), // Min amount out (0 = accept any slippage, should be improved)
              [
                contractAddress,
                TOK_TOKEN_CONTRACT as `0x${string}`
              ],
              address as `0x${string}`,
              BigInt(deadline),
            ],
            account: address,
          },
          {
            onSuccess: (txHash) => {
              DEBUG && console.log('🔄 [SELL-DEX] Transaction submitted:', txHash);
              setCurrentTxHash(txHash);
            },
            onError: (error) => {
              DEBUG && console.error('❌ [SELL-DEX] Transaction failed:', error);
              setIsTrading(false);
              setLastError(error.message);
              onError?.(error);
            },
          }
        )
      }

      // Check allowance for DEX swap
      const approveAmount = (contractData[4]?.result as bigint) || BigInt(0);
      const valueWei = parseEther(amount);

      if (approveAmount >= valueWei) {
        sellContract();
      } else {
        // Need to approve first
        writeContract(
          {
            abi: buySellAbi[ENV].abi,
            address: contractAddress,
            functionName: 'approve',
            args: [swapAbi[ENV].address as `0x${string}`, maxUint256],
            account: address,
          },
          {
            onSuccess: () => {
              DEBUG && console.log('✅ [APPROVE-DEX] Approval successful, executing sell...');
              sellContract();
            },
            onError: (error) => {
              DEBUG && console.error('❌ [APPROVE-DEX] Approval failed:', error);
              setIsTrading(false);
              setLastError(error.message);
              onError?.(error);
            },
          }
        );
      };
    } catch (error: any) {
      DEBUG && console.error('❌ [SELL-DEX] Sell operation failed:', error);
      setIsTrading(false);
      setLastError(error.message);
      onError?.(error);
    }
  };

  // Execute buy operation (router function)
  const executeBuy = async (amount: string) => {
    if (!tokenData.videoInfo?.contractAddress || !address) return;

    try {
      if (needsNetworkSwitch) {
        await switchToCorrectNetwork();
      };

      DEBUG && console.log(`🔄 [BUY] Executing ${isOnDex ? 'DEX' : 'direct'} buy for token:`, tokenData.videoInfo.contractAddress);

      if (isOnDex) {
        await executeBuyDex(amount);
      } else {
        await executeBuyDirect(amount);
      };
    } catch (error: any) {
      DEBUG && console.error('❌ [BUY] Buy operation failed:', error);
      setIsTrading(false);
      setLastError(error.message);
      onError?.(error);
    }
  };

  // Execute sell operation (router function)
  const executeSell = async (amount: string) => {
    if (!tokenData.videoInfo?.contractAddress || !address || !contractData) return;

    try {
      if (needsNetworkSwitch) {
        await switchToCorrectNetwork();
      };

      DEBUG && console.log(`🔄 [SELL] Executing ${isOnDex ? 'DEX' : 'direct'} sell for token:`, tokenData.videoInfo.contractAddress);

      if (isOnDex) {
        await executeSellDex(amount);
      } else {
        await executeSellDirect(amount);
      }
    } catch (error: any) {
      DEBUG && console.error('❌ [SELL] Sell operation failed:', error);
      setIsTrading(false);
      setLastError(error.message);
      onError?.(error);
    }
  };

  // Main trade execution function
  const executeTrade = () => {
    if (!results.isValid || !inputAmount) {
      DEBUG && console.warn('❌ [TRADE] Invalid trade parameters');
      return;
    };

    const isBuy = activeTab === 'Buy';

    DEBUG && console.log(`🔄 [TRADE] Executing ${isBuy ? 'buy' : 'sell'} operation for ${isOnDex ? 'DEX' : 'direct'} token`);

    if (isBuy) {
      executeBuy(inputAmount);
    } else {
      executeSell(inputAmount);
    };
  };

  // Handle percentage selection
  const handlePercentageSelect = (percentage: number) => {
    const amount = calculatePercentageAmount(percentage, inputs);
    setInputAmount(amount);
    setSelectedPercentage(percentage);
  };

  return {
    // UI state
    activeTab,
    selectedPercentage,
    isTrading,

    // Calculation results
    inputs,
    results,

    // Wallet state
    isConnected,
    isCorrectNetwork,
    needsNetworkSwitch,

    // Actions
    setInputAmount,
    setActiveTab,
    setSelectedPercentage,
    handlePercentageSelect,
    executeTrade,
    switchToCorrectNetwork,
  }
}
