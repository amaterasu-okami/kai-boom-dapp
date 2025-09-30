import { getAPIClient } from '@/services/core/apiClient';
import { CoreTypes } from '@/types/core';

const depositClient = getAPIClient('deposit'); // 使用专门的 deposit client，具有更长的超时时间

export interface DepositBalanceParams {
  networkId: number;
  usedSymbol: string;
  usedAmount: string;
}

export interface DepositPreParams {
  networkId: number;
  usedSymbol: string;
  usedAmount: string;
}

export interface DepositCompleteParams {
  hash: string;
  tradeNo: string;
}

export interface NetworkConfig {
  chainId: number;
  name: string;
  logo: string;
  tokens: TokenConfig[];
  tokChangeContractAddress: string;
}

export interface TokenConfig {
  symbol: string;
  tokenName: string;
  logo: string;
  contractAddress: string;
  decimals: number;
}

export interface DepositBalanceResponse {
  purchaseAmount: string | number;
}

export interface DepositPreResponse {
  id: string;
}

/**
 * Deposit API service
 * 处理所有充值相关的 API 调用
 */
export const depositService = {
  /**
   * 获取充值余额信息
   */
  async getBalance(params: DepositBalanceParams): Promise<DepositBalanceResponse> {
    const response = await depositClient.get<CoreTypes.APIResponse<DepositBalanceResponse>>(
      'bot-service/pay/deposit-fund',
      { params }
    );
    return response.data.data;
  },

  /**
   * 获取可用网络配置
   */
  async getNetworkConfig(): Promise<NetworkConfig[]> {
    const response = await depositClient.get<CoreTypes.APIResponse<NetworkConfig[]>>(
      'bot-service/pay/config/network-type'
    );
    return response.data.data || [];
  },

  /**
   * 预处理充值
   */
  async preDeposit(params: DepositPreParams): Promise<DepositPreResponse> {
    const response = await depositClient.post<CoreTypes.APIResponse<DepositPreResponse>>(
      'bot-service/pay/deposit-fund/pre',
      params,
      {
        timeout: 30000, // 30秒超时，预处理操作相对快一些
      }
    );
    return response.data.data;
  },

  /**
   * 完成充值
   */
  async completeDeposit(params: DepositCompleteParams): Promise<boolean> {
    const response = await depositClient.post<CoreTypes.APIResponse<{ success: boolean }>>(
      'bot-service/pay/deposit-fund/complete',
      params,
      {
        timeout: 60000, // 60秒超时，因为这个操作需要等待区块链确认
      }
    );
    return response.data.data?.success || false;
  },
}; 