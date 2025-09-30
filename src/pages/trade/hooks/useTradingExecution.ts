import { useState, useCallback, useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  useWriteContract,
  useWaitForTransactionReceipt,
  useSwitchChain,
} from 'wagmi';
import { parseEther, maxUint256 } from 'viem';
import dayjs from 'dayjs';

import { TradingTypes } from '@/types/trading';
import { useWalletConnection } from './useContractData';
import { toViemAddress, isValidAddress } from '@/utils/formatUtils';
import buySellAbi from '@/abis/buySellAbi';
import swapAbi from '@/abis/swapAbi';
import { DEBUG, ENV } from '@/constants/env';
import { TOK_TOKEN_CONTRACT } from '@/constants/chains/tok';
import { VideoTypes } from '@/types/video';

interface UseTradingExecutionProps {
  videoInfo: VideoTypes.Video;
  onSuccess?: (result: any) => void;
  onError?: (error: any) => void;
}

interface ExecutionState {
  isTrading: boolean;
  currentTxHash: `0x${string}` | undefined;
  lastError: string | null;
}

export interface UseTradingExecutionReturn {
  // State
  isTrading: boolean;
  lastError: string | null;
  currentTxHash: `0x${string}` | undefined;
  
  // Wallet state
  isConnected: boolean;
  needsNetworkSwitch: boolean;
  
  // Actions
  executeBuy: (amount: string, contractData?: any) => Promise<void>;
  executeSell: (amount: string, contractData: any) => Promise<void>;
  switchToCorrectNetwork: () => Promise<any>;
  clearError: () => void;
  
  // Transaction status
  isTransactionPending: boolean;
  transactionReceipt: any;
}

/**
 * Hook for managing trading execution
 * Handles blockchain operations, transactions, and wallet interactions
 */
export function useTradingExecution({
  videoInfo,
  onSuccess,
  onError,
}: UseTradingExecutionProps): UseTradingExecutionReturn {

  const queryClient = useQueryClient();
  
  // Local state
  const [executionState, setExecutionState] = useState<ExecutionState>({
    isTrading: false,
    currentTxHash: undefined,
    lastError: null,
  });

  // Wagmi hooks
  const { writeContract } = useWriteContract();
  const { switchChain } = useSwitchChain();
  const { address, isConnected, needsNetworkSwitch } = useWalletConnection();

  // Transaction monitoring
  const { data: receipt, status } = useWaitForTransactionReceipt({
    hash: executionState.currentTxHash,
  });

  // Handle transaction success
  useEffect(() => {
    if (status === 'success' && receipt) {
      DEBUG && console.log('✅ [TRADE] Transaction successful:', receipt);

      // Invalidate queries to refresh data
      queryClient.invalidateQueries({ queryKey: ['market-data'] });
      queryClient.invalidateQueries({ queryKey: ['trading-activity'] });
      queryClient.invalidateQueries({ queryKey: ['chart-data'] });
      queryClient.invalidateQueries({ queryKey: ['tok-balance'] });
      queryClient.invalidateQueries({ queryKey: ['trading-contract'] });

      // Reset state
      setExecutionState({
        isTrading: false,
        currentTxHash: undefined,
        lastError: null,
      });

      onSuccess?.(receipt);
    }
  }, [status, receipt, queryClient, onSuccess]);

  // Network switching
  const switchToCorrectNetwork = useCallback(async () => {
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
  }, [switchChain]);

  // Helper to set trading state
  const setTradingState = useCallback((isTrading: boolean, error?: string) => {
    setExecutionState(prev => ({
      ...prev,
      isTrading,
      lastError: error || null,
    }));
  }, []);

  // Helper to set transaction hash
  const setCurrentTxHash = useCallback((hash: `0x${string}` | undefined) => {
    setExecutionState(prev => ({
      ...prev,
      currentTxHash: hash,
    }));
  }, []);

  // Execute buy operation for direct bonding curve
  const executeBuyDirect = useCallback(async (amount: string) => {
    if (!videoInfo?.contractAddress || !address) return;

    try {
      setTradingState(true);

      if (!isConnected) {
        throw new Error("Wallet not connected. Please connect your wallet first.");
      }

      // Validate addresses
      if (!isValidAddress(videoInfo.contractAddress)) {
        throw new Error(`Invalid contract address: ${videoInfo.contractAddress}`);
      }

      if (!isValidAddress(address)) {
        throw new Error(`Invalid wallet address: ${address}`);
      }

      const contractAddr = toViemAddress(videoInfo.contractAddress);
      const userAddr = toViemAddress(address);

      writeContract(
        {
          abi: buySellAbi[ENV].abi,
          address: contractAddr,
          functionName: 'buy',
          value: parseEther(amount),
          account: userAddr,
        },
        {
          onSuccess: (txHash) => {
            DEBUG && console.log('🔄 [BUY-DIRECT] Transaction submitted:', txHash);
            setCurrentTxHash(txHash);
          },
          onError: (error) => {
            console.error('❌ [BUY-DIRECT] Transaction failed:', error);
            setTradingState(false, error.message);
            onError?.(error);
          },
        }
      );
    } catch (error: any) {
      DEBUG && console.error('❌ [BUY-DIRECT] Buy operation failed:', error);
      setTradingState(false, error.message);
      onError?.(error);
    }
  }, [videoInfo?.contractAddress, address, isConnected, writeContract, onError]);

  // Execute buy operation for DEX
  const executeBuyDex = useCallback(async (amount: string) => {
    if (!videoInfo?.contractAddress || !address) return;

    try {
      setTradingState(true);

      if (!isConnected) {
        throw new Error("Wallet not connected. Please connect your wallet first.");
      }

      // Validate addresses
      if (!isValidAddress(videoInfo.contractAddress)) {
        throw new Error(`Invalid contract address: ${videoInfo.contractAddress}`);
      }

      if (!isValidAddress(address)) {
        throw new Error(`Invalid wallet address: ${address}`);
      }

      if (!isValidAddress(swapAbi[ENV].address)) {
        throw new Error(`Invalid swap contract address: ${swapAbi[ENV].address}`);
      }

      if (!isValidAddress(TOK_TOKEN_CONTRACT)) {
        throw new Error(`Invalid TOK contract address: ${TOK_TOKEN_CONTRACT}`);
      }

      const contractAddr = toViemAddress(videoInfo.contractAddress);
      const userAddr = toViemAddress(address);
      const swapAddr = toViemAddress(swapAbi[ENV].address);
      const tokAddr = toViemAddress(TOK_TOKEN_CONTRACT);

      const deadline = dayjs().add(10, 'minute').unix();

      writeContract(
        {
          abi: swapAbi[ENV].abi,
          address: swapAddr,
          functionName: 'swapExactETHForTokens',
          args: [
            BigInt(0),
            [tokAddr, contractAddr],
            userAddr,
            BigInt(deadline),
          ],
          value: parseEther(amount),
          account: userAddr,
        },
        {
          onSuccess: (txHash) => {
            DEBUG && console.log('🔄 [BUY-DEX] Transaction submitted:', txHash);
            setCurrentTxHash(txHash);
          },
          onError: (error) => {
            DEBUG && console.error('❌ [BUY-DEX] Transaction failed:', error);
            setTradingState(false, error.message);
            onError?.(error);
          },
        }
      );
    } catch (error: any) {
      DEBUG && console.error('❌ [BUY-DEX] Buy operation failed:', error);
      setTradingState(false, error.message);
      onError?.(error);
    }
  }, [videoInfo?.contractAddress, address, isConnected, writeContract, onError]);

  // Execute sell operation for direct bonding curve
  const executeSellDirect = useCallback(async (amount: string, contractData: any) => {
    if (!videoInfo?.contractAddress || !address || !contractData) return;

    try {
      setTradingState(true);

      // Validate addresses
      if (!isValidAddress(videoInfo.contractAddress)) {
        throw new Error(`Invalid contract address: ${videoInfo.contractAddress}`);
      }

      if (!isValidAddress(address)) {
        throw new Error(`Invalid wallet address: ${address}`);
      }

      const contractAddr = toViemAddress(videoInfo.contractAddress);
      const userAddr = toViemAddress(address);

      const sellContract = () => {
        writeContract(
          {
            abi: buySellAbi[ENV].abi,
            address: contractAddr,
            functionName: 'sell',
            args: [parseEther(amount)],
            account: userAddr,
          },
          {
            onSuccess: (txHash) => {
              DEBUG && console.log('🔄 [SELL-DIRECT] Transaction submitted:', txHash);
              setCurrentTxHash(txHash);
            },
            onError: (error) => {
              DEBUG && console.error('❌ [SELL-DIRECT] Transaction failed:', error);
              setTradingState(false, error.message);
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
            address: contractAddr,
            functionName: 'approve',
            args: [contractAddr, maxUint256],
            account: userAddr,
          },
          {
            onSuccess: () => {
              DEBUG && console.log('✅ [APPROVE-DIRECT] Approval successful, executing sell...');
              sellContract();
            },
            onError: (error) => {
              DEBUG && console.error('❌ [APPROVE-DIRECT] Approval failed:', error);
              setTradingState(false, error.message);
              onError?.(error);
            },
          }
        );
      }
    } catch (error: any) {
      DEBUG && console.error('❌ [SELL-DIRECT] Sell operation failed:', error);
      setTradingState(false, error.message);
      onError?.(error);
    }
  }, [videoInfo?.contractAddress, address, writeContract, onError]);

  // Execute sell operation for DEX
  const executeSellDex = useCallback(async (amount: string, contractData: any) => {
    if (!videoInfo?.contractAddress || !address || !contractData) return;

    try {
      setTradingState(true);

      // Validate addresses
      if (!isValidAddress(videoInfo.contractAddress)) {
        throw new Error(`Invalid contract address: ${videoInfo.contractAddress}`);
      }

      if (!isValidAddress(address)) {
        throw new Error(`Invalid wallet address: ${address}`);
      }

      if (!isValidAddress(swapAbi[ENV].address)) {
        throw new Error(`Invalid swap contract address: ${swapAbi[ENV].address}`);
      }

      if (!isValidAddress(TOK_TOKEN_CONTRACT)) {
        throw new Error(`Invalid TOK contract address: ${TOK_TOKEN_CONTRACT}`);
      }

      const contractAddr = toViemAddress(videoInfo.contractAddress);
      const userAddr = toViemAddress(address);
      const swapAddr = toViemAddress(swapAbi[ENV].address);
      const tokAddr = toViemAddress(TOK_TOKEN_CONTRACT);

      const deadline = dayjs().add(10, 'minute').unix();

      const sellContract = () => {
        writeContract(
          {
            abi: swapAbi[ENV].abi,
            address: swapAddr,
            functionName: 'swapExactTokensForETH',
            args: [
              parseEther(amount),
              BigInt(0),
              [contractAddr, tokAddr],
              userAddr,
              BigInt(deadline),
            ],
            account: userAddr,
          },
          {
            onSuccess: (txHash) => {
              DEBUG && console.log('🔄 [SELL-DEX] Transaction submitted:', txHash);
              setCurrentTxHash(txHash);
            },
            onError: (error) => {
              DEBUG && console.error('❌ [SELL-DEX] Transaction failed:', error);
              setTradingState(false, error.message);
              onError?.(error);
            },
          }
        );
      };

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
            address: contractAddr,
            functionName: 'approve',
            args: [swapAddr, maxUint256],
            account: userAddr,
          },
          {
            onSuccess: () => {
              DEBUG && console.log('✅ [APPROVE-DEX] Approval successful, executing sell...');
              sellContract();
            },
            onError: (error) => {
              DEBUG && console.error('❌ [APPROVE-DEX] Approval failed:', error);
              setTradingState(false, error.message);
              onError?.(error);
            },
          }
        );
      }
    } catch (error: any) {
      DEBUG && console.error('❌ [SELL-DEX] Sell operation failed:', error);
      setTradingState(false, error.message);
      onError?.(error);
    }
  }, [videoInfo?.contractAddress, address, writeContract, onError]);

  // Main buy function (router)
  const executeBuy = useCallback(async (amount: string) => {
    if (!videoInfo?.contractAddress || !address) return;

    try {
      if (needsNetworkSwitch) {
        await switchToCorrectNetwork();
      }

      const isOnDex = (videoInfo?.tradeChannel ?? 1) === 2;
      DEBUG && console.log(`🔄 [BUY] Executing ${isOnDex ? 'DEX' : 'direct'} buy for token:`, videoInfo.contractAddress);

      if (isOnDex) {
        await executeBuyDex(amount);
      } else {
        await executeBuyDirect(amount);
      }
    } catch (error: any) {
      DEBUG && console.error('❌ [BUY] Buy operation failed:', error);
      setTradingState(false, error.message);
      onError?.(error);
    }
  }, [videoInfo?.contractAddress, videoInfo?.tradeChannel, address, needsNetworkSwitch, switchToCorrectNetwork, executeBuyDex, executeBuyDirect, onError]);

  // Main sell function (router)
  const executeSell = useCallback(async (amount: string, contractData: any) => {
    if (!videoInfo?.contractAddress || !address || !contractData) return;

    try {
      if (needsNetworkSwitch) {
        await switchToCorrectNetwork();
      }

      const isOnDex = (videoInfo?.tradeChannel ?? 1) === 2;
      DEBUG && console.log(`🔄 [SELL] Executing ${isOnDex ? 'DEX' : 'direct'} sell for token:`, videoInfo.contractAddress);

      if (isOnDex) {
        await executeSellDex(amount, contractData);
      } else {
        await executeSellDirect(amount, contractData);
      }
    } catch (error: any) {
      DEBUG && console.error('❌ [SELL] Sell operation failed:', error);
      setTradingState(false, error.message);
      onError?.(error);
    }
  }, [videoInfo?.contractAddress, videoInfo?.tradeChannel, address, needsNetworkSwitch, switchToCorrectNetwork, executeSellDex, executeSellDirect, onError]);

  // Clear error
  const clearError = useCallback(() => {
    setExecutionState(prev => ({
      ...prev,
      lastError: null,
    }));
  }, []);

  return {
    // State
    isTrading: executionState.isTrading,
    lastError: executionState.lastError,
    currentTxHash: executionState.currentTxHash,
    
    // Wallet state
    isConnected,
    needsNetworkSwitch,
    
    // Actions
    executeBuy,
    executeSell,
    switchToCorrectNetwork,
    clearError,
    
    // Transaction status
    isTransactionPending: status === 'pending',
    transactionReceipt: receipt,
  };
}