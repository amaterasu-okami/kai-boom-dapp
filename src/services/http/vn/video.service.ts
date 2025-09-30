/**
 * Video API service
 * Handles all video-related API calls
 */

import { getAPIClient } from "@/services/core/apiClient";
import { DEBUG } from '@/constants/env';
import { VideoTypes } from '@/types/video';

const videoClient = getAPIClient('video');

export interface VideoQueryParams {
  query?: string;
  pageNum?: number;
  pageSize?: number;
};

export const videoService = {
  /**
 * Search videos with custom query
 */
  async fetchVideos(params: VideoQueryParams = {}): Promise<VideoTypes.VideosResponse> {
    const {
      query = "",
      pageNum = 1,
      pageSize = 10
    } = params;

    const response = await videoClient.post<VideoTypes.VideosResponse>(
      'search_web/search/video/query/v2',
      {
        query,
        pageNum,
        pageSize
      }
    );

    return response.data;
  },

  /**
   * Fetch video by ID
   */
  async fetchVideoById(videoId: string): Promise<VideoTypes.Video> {
    const response = await videoClient.post<{ data: { list: VideoTypes.Video[] } }>(
      `search_web/search/video/id/v2`, {
      videoId
    });

    return response.data.data.list[0];
  },

  /**
   * Fetch trending videos (for list page)
   */
  async fetchTrendingVideos(params: VideoQueryParams = {}): Promise<VideoTypes.VideosResponse> {
    const {
      pageNum = 1,
      pageSize = 20
    } = params;

    const response = await videoClient.post<VideoTypes.VideosResponse>(
      'search_web/search/video/query/v2',
      {
        query: 'trending',
        pageNum,
        pageSize
      }
    );

    return response.data;
  },

  async fetchKolVideos(): Promise<VideoTypes.KolVideo[]> {

    const response = await videoClient.get<VideoTypes.KolVideo[]>(
      'search_web/search/video/kol'
    );

    return response.data;
  },

  async fetchVideoWithMarketCapRank(params: {}): Promise<VideoTypes.VideoRank> {
    const response = await videoClient.post<{ data: VideoTypes.VideoRank[] }>(
      'search_web/search/video/rank/market-cap', {
      ...params
    });

    return response.data;
  },

  /**
   * Get video ranks based on location near
   */
  async getVideoByLocationRank(): Promise<VideoTypes.VideoFromLocation> {
    // Prepare request headers with location data if available
    const requestHeaders: Record<string, string> = {
      "content-type": "application/json"
    };

    // Add location data if available from browser
    if (typeof navigator !== 'undefined' && 'geolocation' in navigator) {
      try {
        const position = await new Promise<GeolocationPosition>((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, {
            timeout: 5000,
            maximumAge: 60000
          });
        });

        requestHeaders.latitude = position.coords.latitude.toString();
        requestHeaders.longitude = position.coords.longitude.toString();
      } catch (error) {
        DEBUG && console.log('Location access denied or unavailable');
      };
    };

    // For now, this returns similar videos based on the same query logic
    // In the future, this could be enhanced with a dedicated recommendation endpoint
    const response = await videoClient.post<{ data: VideoTypes.VideoFromLocation[] }>(
      'search_web/search/video/rank/views',
      { headers: requestHeaders }
    );
    return response.data;
  },

  /**
   * 根据用户ID查询视频列表
   * @param params 查询参数
   * @returns 用户信息和视频列表
   */
  async fetchVideosByUserId(params: VideoTypes.UserVideoQueryParams): Promise<VideoTypes.UserVideoResponse> {
    const response = await videoClient.post<VideoTypes.UserVideoResponse>(
      'search_web/search/video/user',
      params
    );

    return response.data;
  },

  /**
   * 相关搜索API
   * @param params 搜索参数
   * @returns 相关搜索结果
   */
  async searchRelated(params: {
    query: string;
    dataType?: number; // 0:用户输入、1:历史搜索词、2:x用户名称、3:vn用户名称、4:token数据、5:网站名称等
    pageNum?: number;
    pageSize?: number;
    source?: string;
  }): Promise<{
    pageNum: number;
    pageSize: number;
    total: number;
    pageTotal: number;
    maxPage: number;
    list: Array<{
      related: string;
      dataType: number;
    }>;
  }> {
    const response = await videoClient.post<{
      code: number;
      message: string;
      data: {
        pageNum: number;
        pageSize: number;
        total: number;
        pageTotal: number;
        maxPage: number;
        list: Array<{
          related: string;
          dataType: number;
        }>;
      };
      timeCost: number;
    }>('search_web/search/related/query', {
      query: params.query,
      dataType: params.dataType || 0,
      pageNum: params.pageNum || 1,
      pageSize: params.pageSize || 10,
      source: params.source || '3', // 默认android
    });

    return response.data.data;
  }
};
