import { useQuery } from '@tanstack/react-query';
import { useBalance, useReadContracts, useAccount } from 'wagmi';
import { erc20Abi } from 'viem';
import buySellAbi from '@/abis/buySellAbi';
import swapAbi from '@/abis/swapAbi';
import { apiService } from '@/services/http/vn';
import { DEBUG, ENV } from '@/constants/env';
import { TOK_CHAIN_ID } from '@/constants/chains/tok';
import { isValidAddress, toViemAddress } from '@/utils/formatUtils';
import { TOKChainTypes } from '@/types/tokChain';

/**
 * Hook to fetch user's native TOK balance
 * Uses wagmi's useBalance for real-time blockchain data
 */
export function useNativeTOKBalance() {
  const { address, chainId, isConnected } = useAccount();
  return useBalance({
    address,
    chainId: chainId as any,
    query: {
      enabled: isConnected && !!address,
      refetchInterval: 10000, // Refetch every 10 seconds
      staleTime: 5000, // Consider data stale after 5 seconds
    },
  });
};

/**
 * Hook to fetch user's ERC20 token balance
 * Uses wagmi's useReadContract for specific token contracts
 */
export function useTokenBalance(contractAddress: string) {
  const { address, chainId, isConnected } = useAccount();

  return useReadContracts({
    contracts: isValidAddress(contractAddress) && isValidAddress(address) ? [
      {
        address: toViemAddress(contractAddress),
        abi: erc20Abi,
        functionName: 'balanceOf',
        args: [toViemAddress(address)],
        chainId: chainId as any,
      },
    ] : [],
    query: {
      enabled: isConnected && isValidAddress(address) && isValidAddress(contractAddress),
      refetchInterval: 10000,
      staleTime: 5000,
    },
  });
};

/**
 * Hook to fetch comprehensive contract data for trading
 * Includes token supply, user balances, allowances, etc.
 */
export function useTradingContractData(contractAddress: string) {
  const { address, isConnected } = useAccount();
  
  // Only enable queries if all addresses are valid
  const shouldExecute = isConnected && 
    isValidAddress(address) && 
    isValidAddress(contractAddress) && 
    isValidAddress(swapAbi[ENV].address);
  
  const result = useReadContracts({
    contracts: shouldExecute ? [
      {
        abi: buySellAbi[ENV].abi,
        address: toViemAddress(contractAddress),
        functionName: 'tok',
      },
      {
        abi: buySellAbi[ENV].abi,
        address: toViemAddress(contractAddress),
        functionName: 'totalSupply',
      },
      {
        abi: buySellAbi[ENV].abi,
        address: toViemAddress(contractAddress),
        functionName: 'allowance',
        args: [toViemAddress(address), toViemAddress(contractAddress)],
      },
      {
        abi: buySellAbi[ENV].abi,
        address: toViemAddress(contractAddress),
        functionName: 'balanceOf',
        args: [toViemAddress(address)],
      },
      {
        abi: buySellAbi[ENV].abi,
        address: toViemAddress(contractAddress),
        functionName: 'allowance',
        args: [toViemAddress(address), toViemAddress(swapAbi[ENV].address)],
      },
    ] : [],
    query: {
      enabled: shouldExecute,
      refetchInterval: 15000, // Refetch every 15 seconds
      staleTime: 10000, // Consider data stale after 10 seconds
      retry: (failureCount, error) => {
        // Don't retry if the contract doesn't exist or isn't ERC20
        if (error?.message?.includes('returned no data') || 
            error?.message?.includes('not a contract')) {
          DEBUG && console.warn('🚫 [CONTRACT] Not retrying due to contract issue:', error?.message);
          return false;
        }
        // Retry up to 3 times for other errors
        return failureCount < 3;
      },
    },
  });
  
  // Log contract data issues in development
  if (DEBUG && result.error) {
    console.warn('⚠️ [CONTRACT] Contract data fetch error:', {
      contractAddress,
      userAddress: address,
      error: result.error.message,
      shouldExecute,
    });
  }
  
  return result;
};

/**
 * Hook to fetch pool reserves for DEX calculations
 * Fetches liquidity pool data from external APIs
 */
export function usePoolReserves(contractAddress: string) {
  return useQuery({
    queryKey: ['pool-reserves', contractAddress],
    queryFn: async () => {
      try {

        // Fetch pool pair contract address
        const pairObj = await apiService.tokchain.getPoolOnChain(contractAddress);

        // Fetch pair contract details
        const pairOverview = await apiService.tokchain.getPairOverView(pairObj.pair);

        return { pairObj, pairOverview} ;
      } catch (error) {
        return {} as { pairObj: TOKChainTypes.LiquidityPool, pairOverview: TOKChainTypes.AddressOverviewResponse };
      }
    },
    enabled: !!contractAddress,
    refetchInterval: 30000, // Refetch every 30 seconds
    staleTime: 20000, // Consider data stale after 20 seconds
  });
};

/**
 * Hook to check if user is connected and on correct network
 * Returns connection status and network validation
 */
export function useWalletConnection() {
  const { address, isConnected, chainId } = useAccount();

  const expectedChainId = TOK_CHAIN_ID; // 动态获取当前环境的链ID (生产: 9200, 开发: 15042)
  const isCorrectNetwork = chainId === expectedChainId;

  return {
    address,
    isConnected,
    chainId,
    expectedChainId,
    isCorrectNetwork,
    needsNetworkSwitch: isConnected && !isCorrectNetwork,
  }
};