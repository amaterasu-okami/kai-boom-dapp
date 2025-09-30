import { useState, useEffect, useCallback, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  useAccount,
  useBalance,
  useReadContract,
  useSwitchChain,
  useWaitForTransactionReceipt,
  useWriteContract,
  useConfig,
} from 'wagmi';

import { depositService, NetworkConfig, TokenConfig } from '@/services/http/vn/deposit.service';
import { etherToWei, etherToUint112, uint112ToEther, weiToEther, delEndZero, formatNumber } from '@/utils/formatUtils';
import { abi as erc20Abi } from '@/abis/erc20';
import buyAbi from '@/abis/buyAbi';
import { ENV } from '@/constants/env';

interface UseDepositProps {
  onSuccess?: () => void;
  onError?: (error: string) => void;
}

export const useDeposit = ({ onSuccess, onError }: UseDepositProps = {}) => {
  // 状态管理
  const [selectedNetwork, setSelectedNetwork] = useState<NetworkConfig | null>(null);
  const [selectedToken, setSelectedToken] = useState<TokenConfig | null>(null);
  const [depositAmount, setDepositAmount] = useState<string>('');
  const [transactionHash, setTransactionHash] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [isCompleted, setIsCompleted] = useState<boolean>(false); // 防止重复完成

  // Wagmi hooks
  const { chainId, address } = useAccount();
  const { switchChain, isPending: isSwitchingChain } = useSwitchChain();
  const { writeContract } = useWriteContract();
  const config = useConfig();
  const queryClient = useQueryClient();

  // 防抖金额输入
  const [debouncedValue, setDebouncedValue] = useState(Number(depositAmount));
  
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(Number(depositAmount));
    }, 500);
    
    return () => clearTimeout(timer);
  }, [depositAmount]);

  // 获取网络配置
  const {
    data: networkConfigs = [],
    isLoading: isLoadingNetworks,
    error: networkError,
  } = useQuery({
    queryKey: ['deposit', 'networks'],
    queryFn: () => depositService.getNetworkConfig(),
    staleTime: 5 * 60 * 1000, // 5分钟
  });

  // 获取原生代币余额
  const { data: nativeBalance, refetch: refetchNativeBalance } = useBalance({
    address,
    chainId: selectedNetwork?.chainId,
  });

  // 获取ERC20代币余额
  const { data: tokenBalance, refetch: refetchTokenBalance } = useReadContract({
    abi: erc20Abi,
    address: selectedToken?.contractAddress as `0x${string}`,
    functionName: 'balanceOf',
    args: [address as `0x${string}`],
    query: {
      enabled: !!selectedToken?.contractAddress && !selectedToken?.contractAddress?.startsWith('0x0000'),
    },
  });

  // 计算实际余额
  const actualBalance = selectedToken?.contractAddress?.startsWith('0x0000')
    ? delEndZero(formatNumber(weiToEther(nativeBalance?.value || BigInt(0)), 8)) || '0'
    : delEndZero(formatNumber(uint112ToEther(tokenBalance as bigint, selectedToken?.decimals || 18), 8)) || '0';

  // 获取充值预览信息
  const {
    data: balanceData,
    isLoading: isLoadingBalance,
    error: balanceError,
  } = useQuery({
    queryKey: ['deposit', 'balance', selectedNetwork?.chainId, selectedToken?.symbol, debouncedValue],
    queryFn: () => depositService.getBalance({
      networkId: selectedNetwork!.chainId,
      usedSymbol: selectedToken!.symbol,
      usedAmount: depositAmount,
    }),
    enabled: !!selectedNetwork && !!selectedToken && !!debouncedValue && !error,
    staleTime: 30 * 1000, // 30秒
  });

  // 监听交易状态
  const { status: transactionStatus } = useWaitForTransactionReceipt({
    hash: transactionHash as `0x${string}`,
  });

  // 完成充值的 mutation
  const completeMutation = useMutation({
    mutationFn: (params: { hash: string; tradeNo: string }) => 
      depositService.completeDeposit(params),
    retry: (failureCount, error) => {
      // 对于超时错误，最多重试 2 次
      if (error?.message?.includes('timeout') && failureCount < 2) {
        return true;
      }
      return false;
    },
    retryDelay: attemptIndex => Math.min(1000 * 2 ** attemptIndex, 10000), // 指数退避，最多10秒
    onSuccess: () => {
      setTransactionHash('');
      setIsCompleted(true); // 标记为已完成
      refetchNativeBalance();
      refetchTokenBalance();
      onSuccess?.(); // 只调用外部传入的成功回调，避免重复通知
    },
    onError: (error) => {
      console.error('Complete deposit error:', error);
      
      // 特殊处理超时错误
      if (error?.message?.includes('timeout')) {
        onError?.('充值确认超时，但交易可能仍在处理中。请稍后检查交易状态或联系客服');
      } else {
        onError?.('完成充值失败');
      }
    },
  });

  // 预处理充值的 mutation
  const preMutation = useMutation({
    mutationFn: (params: { networkId: number; usedSymbol: string; usedAmount: string }) =>
      depositService.preDeposit(params),
    onError: (error) => {
      console.error('Pre deposit error:', error);
      
      // 特殊处理超时错误
      if (error?.message?.includes('timeout')) {
        onError?.('充值预处理超时，请检查网络连接并重试');
      } else {
        onError?.('预处理充值失败');
      }
    },
  });

  // 处理网络选择（不自动切换）
  const handleNetworkChange = useCallback((network: NetworkConfig) => {
    setSelectedNetwork(network);
    setSelectedToken(network.tokens[0] || null);
    setDepositAmount('');
    setError('');
  }, []);

  // 处理网络切换
  const handleSwitchToSelectedNetwork = useCallback(() => {
    if (!selectedNetwork || chainId === selectedNetwork.chainId) {
      return;
    }

    // 检查这个网络是否在wagmi配置中
    const supportedChain = config.chains.find(chain => chain.id === selectedNetwork.chainId);
    if (!supportedChain) {
      onError?.(`网络 ${selectedNetwork.name} 暂不支持自动切换，请手动切换到该网络`);
      return;
    }

    try {
      switchChain({ chainId: selectedNetwork.chainId });
    } catch (error) {
      console.error('Network switch error:', error);
      onError?.('网络切换失败，请手动切换到正确的网络');
    }
  }, [selectedNetwork, chainId, switchChain, onError, config.chains]);

  // 处理代币选择
  const handleTokenChange = useCallback((token: TokenConfig) => {
    setSelectedToken(token);
    setError('');
  }, []);

  // 处理金额输入
  const handleAmountChange = useCallback((value: string) => {
    if (!value) {
      setError('');
      setDepositAmount('');
      return;
    }

    // 验证数字格式
    if (!/^\d*\.?\d*$/.test(value)) {
      return;
    }

    setDepositAmount(value);

    // 检查余额是否足够
    if (Number(value) > Number(actualBalance)) {
      setError('余额不足');
    } else {
      setError('');
    }
  }, [actualBalance]);

  // 处理充值逻辑
  const handleDeposit = useCallback(async () => {
    if (!selectedNetwork || !selectedToken || !depositAmount || error) {
      return;
    }

    if (!address) {
      onError?.('请先连接钱包');
      return;
    }

    // 检查网络是否正确，如果不正确则提示用户切换
    if (chainId !== selectedNetwork.chainId) {
      onError?.('请先切换到正确的网络');
      return;
    }

    // 重置完成状态，准备开始新的充值
    setIsCompleted(false);

    try {
      // 预处理充值
      const preResult = await preMutation.mutateAsync({
        networkId: selectedNetwork.chainId,
        usedSymbol: selectedToken.symbol,
        usedAmount: depositAmount,
      });

      // 处理 ETH 充值
      if (selectedToken.contractAddress?.startsWith('0x0000')) {
        writeContract(
          {
            abi: buyAbi.abi,
            address: selectedNetwork.tokChangeContractAddress as `0x${string}`,
            functionName: 'changeETH',
            args: [BigInt(preResult.id), etherToWei(depositAmount)],
            value: etherToWei(depositAmount),
          },
          {
            onSuccess: (data) => {
              setTransactionHash(data);
              setIsCompleted(false); // 重置完成状态
            },
            onError: (error) => {
              console.error('ETH deposit error:', error);
              onError?.('ETH充值失败');
            },
          }
        );
        return;
      }

      // 处理 ERC20 代币充值 (先授权再充值)
      writeContract(
        {
          abi: erc20Abi,
          address: selectedToken.contractAddress as `0x${string}`,
          functionName: 'approve',
          args: [
            selectedNetwork.tokChangeContractAddress as `0x${string}`,
            etherToUint112(depositAmount, selectedToken.decimals),
          ],
        },
        {
          onSuccess: async () => {
            // 授权成功后进行充值
            const preResult = await preMutation.mutateAsync({
              networkId: selectedNetwork.chainId,
              usedSymbol: selectedToken.symbol,
              usedAmount: depositAmount,
            });

            writeContract(
              {
                abi: buyAbi.abi,
                address: selectedNetwork.tokChangeContractAddress as `0x${string}`,
                functionName: 'change',
                args: [
                  BigInt(preResult.id),
                  selectedToken.contractAddress as `0x${string}`,
                  etherToUint112(depositAmount, selectedToken.decimals),
                ],
              },
              {
                onSuccess: (data) => {
                  setTransactionHash(data);
                  setIsCompleted(false); // 重置完成状态
                },
                onError: (error) => {
                  console.error('Token deposit error:', error);
                  onError?.('代币充值失败');
                },
              }
            );
          },
          onError: (error) => {
            console.error('Token approve error:', error);
            onError?.('代币授权失败');
          },
        }
      );
    } catch (error) {
      console.error('Deposit error:', error);
      onError?.('充值失败');
    }
  }, [
    selectedNetwork,
    selectedToken,
    depositAmount,
    error,
    address,
    chainId,
    preMutation,
    writeContract,
    onError,
  ]);

  // 监听交易状态变化
  useEffect(() => {
    if (transactionStatus === 'success' && transactionHash && preMutation.data?.id && !isCompleted) {
      // 添加状态检查，避免重复调用
      if (!completeMutation.isPending && !completeMutation.isSuccess) {
        completeMutation.mutate({
          hash: transactionHash,
          tradeNo: preMutation.data.id,
        });
      }
    }
  }, [transactionStatus, transactionHash, preMutation.data?.id, isCompleted]);

  // 初始化选择第一个网络
  useEffect(() => {
    if (networkConfigs.length > 0 && !selectedNetwork) {
      setSelectedNetwork(networkConfigs[0]);
      setSelectedToken(networkConfigs[0].tokens[0] || null);
      setDepositAmount('');
      setError('');
    }
  }, [networkConfigs, selectedNetwork]);

  // 只在用户实际切换网络后更新选择的网络（不会干扰手动选择）
  useEffect(() => {
    if (chainId && networkConfigs.length > 0) {
      const matchedNetwork = networkConfigs.find(network => network.chainId === chainId);
      // 只有当用户的钱包网络匹配API中的网络，且当前没有选中任何网络时，才自动选择
      if (matchedNetwork && !selectedNetwork) {
        setSelectedNetwork(matchedNetwork);
        setSelectedToken(matchedNetwork.tokens[0] || null);
        setDepositAmount('');
        setError('');
      }
    }
  }, [chainId, networkConfigs, selectedNetwork]);

  // 清除错误
  const clearError = useCallback(() => {
    setError('');
  }, []);

  return {
    // 状态
    selectedNetwork,
    selectedToken,
    depositAmount,
    error,
    actualBalance,
    balanceData,
    networkConfigs,
    chainId,
    
    // 加载状态
    isLoadingNetworks,
    isLoadingBalance,
    isProcessing: preMutation.isPending || completeMutation.isPending,
    isSwitchingChain,
    
    // 操作方法
    handleNetworkChange,
    handleTokenChange,
    handleAmountChange,
    handleDeposit,
    handleSwitchToSelectedNetwork,
    clearError,
    
    // 工具方法
    formatBalance: (balance: string | number) => delEndZero(formatNumber(balance, 8)),
    
    // 网络状态检查
    isCorrectNetwork: selectedNetwork ? chainId === selectedNetwork.chainId : false,
    isSupportedNetwork: selectedNetwork ? config.chains.some(chain => chain.id === selectedNetwork.chainId) : false,
  };
}; 