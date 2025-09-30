import { CoreTypes } from '@/types/core';
/**
 * Trading API service
 * Handles all trading-related API calls
 */

import { getAPIClient } from '@/services/core/apiClient'
import { TradingTypes } from '@/types/trading'
import { VideoTypes } from '@/types/video';

const tradingClient = getAPIClient('trading');
const pepeswapClient = getAPIClient('pepeswap');

export const tradingService = {
  /**
   * Execute a trading order (buy/sell)
   */
  async executeOrder(order: TradingTypes.TradingOrder): Promise<boolean> {
    const response = await tradingClient.post<CoreTypes.APIResponse<{ success: boolean }>>(
      '/shot-video/token/order',
      order
    );
    return response.data.data?.success || false;
  },

  /**
   * Get market data by contract address
   */
  async getMarketData(contractAddress: string): Promise<TradingTypes.MarketData> {
    const response = await tradingClient.get<CoreTypes.APIResponse<TradingTypes.MarketData>>(
      `bot-service/shot/video/market/${contractAddress}`
    );
    
    // Check if API request was successful
    if (!response.data.success || !response.data.data) {
      throw new Error(`Failed to fetch market data for contract ${contractAddress}: ${response.data.message}`);
    }
    
    return response.data.data;
  },

  /**
   * Get K-line chart data (simple version)
   */
  async getKLineData(videoId?: string): Promise<TradingTypes.ChartData[]> {
    const params = videoId ? { videoId } : {};
    const response = await tradingClient.get<CoreTypes.APIResponse<TradingTypes.ChartData[]>>(
      'bot-service/shot-video/token/getKLine',
      { params }
    );
    return response.data.data || [];
  },

  /**
   * Get K-line chart data with conditional API selection based on market cap
   */
  async getKLineDataByToken(
    token: string,
    timeframe: string,
    marketCap?: number,
    videoId?: string,
    tradeChannel: string = '1'
  ): Promise<TradingTypes.ChartData[]> {
    // If market cap > 10000, use PepeSwap API, otherwise use original API
    if (marketCap && marketCap > 10000) {
      return await tradingService.getKLineDataFromPepeSwap(token, timeframe);
    } else {
      return await tradingService.getKLineDataFromOriginalAPI(token, timeframe, videoId, tradeChannel);
    };
  },

  /**
   * Get K-line data from PepeSwap API (for market cap > 10000)
   */
  async getKLineDataFromPepeSwap(token: string, timeframe: string): Promise<TradingTypes.ChartData[]> {
    // Map our timeframes to PepeSwap API timeframes
    const timeframeMap: { [key: string]: string } = {
      '1h': '1h',
      '4h': '4h',
      '1d': '1d',
      '1w': '1w',
      '1M': '1m', // Note: PepeSwap uses '1m' for monthly
      '1y': '1y'
    };

    const pepeTimeframe = timeframeMap[timeframe] || '1d'
    const response = await pepeswapClient.get<CoreTypes.APIResponse<any[]>>(
      `/Swap/TokenKLineV2`,
      {
        params: {
          token,
          t: pepeTimeframe
        }
      }
    );

    // Transform PepeSwap API response to match our ChartData interface
    if (response.data.code === 0 && response.data.data) {
      return response.data.data.map((item: any) => ({
        timestamp: typeof item.timestamp === 'string' ? parseInt(item.timestamp) : item.timestamp,
        open: typeof item.open === 'string' ? parseFloat(item.open) : item.open,
        close: typeof item.close === 'string' ? parseFloat(item.close) : item.close,
        high: typeof item.high === 'string' ? parseFloat(item.high) : item.high,
        low: typeof item.low === 'string' ? parseFloat(item.low) : item.low,
      }));
    };

    return [];
  },

  /**
   * Get K-line data from original API (for market cap <= 10000)
   */
  async getKLineDataFromOriginalAPI(
    token: string,
    timeframe: string,
    videoId?: string,
    tradeChannel: string = '1'
  ): Promise<TradingTypes.ChartData[]> {
    const response = await tradingClient.post<CoreTypes.APIResponse<TradingTypes.ChartData[]>>(
      'bot-service/shot-video/token/getKLine',
      {
        token,
        t: timeframe,
        videoId,
        tradeChannel,
      }
    );

    // Transform original API response to match our ChartData interface
    if (response.data.success && response.data.data) {
      return response.data.data.map((item: any) => ({
        timestamp: typeof item.timestamp === 'string' ? parseInt(item.timestamp) : item.timestamp,
        open: typeof item.open === 'string' ? parseFloat(item.open) : item.open,
        close: typeof item.close === 'string' ? parseFloat(item.close) : item.close,
        high: typeof item.high === 'string' ? parseFloat(item.high) : item.high,
        low: typeof item.low === 'string' ? parseFloat(item.low) : item.low,
      }));
    };

    return [];
  },

  /**
   * Get trading records
   */
  async getTradingRecords(
    contractAddress: string,
    pageNumber: number = 1,
    pageSize: number = 50
  ): Promise<TradingTypes.TransferRecord[]> {
    const response = await tradingClient.post<CoreTypes.APIResponse<TradingTypes.TransferRecord[]>>(
      'bot-service/shot-video/token/records',
      {
        pageNumber,
        pageSize,
        contractAddress,
      }
    );
    return response.data.data || [];
  },

  /**
   * Get all token prices
   */
  async getAllTokenPrices(): Promise<TradingTypes.TokenPriceInfo[]> {
    const response = await tradingClient.get<CoreTypes.APIResponse<TradingTypes.TokenPriceInfo[]>>(
      'bot-service/shot-video/token/getAllPrice'
    );
    return response.data.data || [];
  },

  async getTopHolderVideos(): Promise<VideoTypes.VideoRank[]> {
    const response = await tradingClient.get<CoreTypes.APIResponse<VideoTypes.VideoRank[]>>(
      'bot-service/shot/video/rank/holder'
    );
    return response.data.data || [];
  },

  async getTopMarketCapVideos(): Promise<VideoTypes.VideoRank[]> {
    const response = await tradingClient.get<CoreTypes.APIResponse<VideoTypes.VideoRank[]>>(
      'bot-service/shot/video/rank/market-cap'
    );
    return response.data.data || [];
  },

  async getTopChangeVideos(type: "30m" | "1h" | "4h" | "24h"): Promise<VideoTypes.VideoRank[]> {
    const response = await tradingClient.get<CoreTypes.APIResponse<VideoTypes.VideoRank[]>>(
      'bot-service/shot/video/rank/change'
    );
    return response.data.data || [];
  },

  async getShareLink(videoId: string): Promise<string> {
    const response = await tradingClient.post<CoreTypes.APIResponse<string>>(
      'bot-service/shot-video/share',
      {
        videoId
      }
    );
    return response.data.data || '';
  },

  async like(videoId: string): Promise<boolean> {
    const response = await tradingClient.post<CoreTypes.APIResponse<boolean>>(
      'bot-service/shot-video/like/',
      {
        videoId: parseInt(videoId)
      }
    );
    return response.data.data || false;
  },

  async comment(params: TradingTypes.CommentParams): Promise<boolean> {
    const response = await tradingClient.post<CoreTypes.APIResponse<boolean>>(
      'bot-service/shot-video/comment',
      params
    );
    return response.data.data || false;
  },

  async getCommentsList(videoId: string, parentId: string, pageNumber: number = 1, pageSize: number = 50): Promise<Comment[]> {
    const response = await tradingClient.post<CoreTypes.APIResponse<Comment[]>>(
      'bot-service/shot-video/comment/list',
      {
        videoId,
        parentId,
        pageNumber,
        pageSize
      }
    );
    return response.data.data || [];
  },

  /**
   * 批量创建标签
   * @param tagNames 标签名称数组
   * @returns 标签ID数组
   */
  async createTags(tagNames: string[]): Promise<number[]> {
    const response = await tradingClient.post<CoreTypes.APIResponse<number[]>>(
      'bot-service/shot-video/tag/create/batch',
      {
        tagNames
      }
    );
    return response.data.data || [];
  },

  /**
   * 创建短视频
   * @param params 视频创建参数
   * @returns 创建结果
   */
  async createVideo(params: {
    id?: number;
    userId?: number;
    title?: string;
    content?: string;
    url?: string;
    tokenName?: string;
    tokenSymbol?: string;
    tokenAmount?: number;
    tokenImageUrl?: string;
    tokenImage?: string;
    contractAddress?: string;
    tradeChannel?: number;
    tagIds?: number[];
  }): Promise<{ 
    id: number; 
    sensitiveInfo?: {
      word?: string;          // 用户输入词
      sensitiveWord?: string; // 敏感词
      suggestions?: string;   // 改进建议
      type?: number;          // 匹配类型 (1: 单词匹配, 2: 包含, 3: 去除特殊字符匹配)
    }
  }> {
    const response = await tradingClient.post<CoreTypes.APIResponse<{ 
      id: number; 
      sensitiveInfo?: {
        word?: string;
        sensitiveWord?: string;
        suggestions?: string;
        type?: number;
      }
    }>>(
      'bot-service/shot-video/create',
      params
    );
    return response.data.data || { id: 0 };
  },

  /**
   * 查询标签
   * @param params 查询参数
   * @returns 标签列表
   */
  async queryTags(params: {
    text?: string;
    pageSize?: number;
  } = {}): Promise<{ id: number; name: string }[]> {
    const response = await tradingClient.post<CoreTypes.APIResponse<{ id: number; name: string }[]>>(
      'bot-service/shot-video/tag/query',
      {
        pageSize: params.pageSize || 10,
        text: params.text || '',
      }
    );
    return response.data.data || [];
  },

    /**
     * 获取用户行情数据
     * @param address 用户钱包地址
     * @returns 用户持有的币种总市值、流通量和涨跌幅信息
     */
    async getUserMarketData(address: string): Promise<TradingTypes.UserMarketData> {
      const response = await tradingClient.get<CoreTypes.APIResponse<TradingTypes.UserMarketData>>(
          `bot-service/shot/video/user/market/${address}`
      );
      return response.data.data;
  },


    /**
     * 获取用户交易记录
     * @param params 查询参数
     * @returns 用户交易记录列表
     */
    async getUserTransactions(params: TradingTypes.UserTransactionQueryParams): Promise<TradingTypes.UserTransactionListResponse> {
      const response = await tradingClient.post<CoreTypes.APIResponse<TradingTypes.UserTransactionListResponse>>(
          'bot-service/shot-video/token/user/records',
          params
      );
      return response.data.data;
  },
};
