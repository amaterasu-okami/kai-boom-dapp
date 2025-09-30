/**
 * File service for handling file uploads
 * 文件上传相关的API服务
 */

import { getAPIClient } from '../../core/apiClient';
import { processError, logError } from '../../core/errorHandler';
import type { CoreTypes } from '@/types/core';

/**
 * 文件上传参数
 */
export interface FileUploadParams {
  file: File | Blob;
  onProgress?: (progress: number) => void;
}

/**
 * 文件上传服务类
 */
class FileService {
  private client = getAPIClient('file');

  /**
   * 图片文件上传方法
   * @param params 文件上传参数
   * @returns 文件上传响应数据
   */
  async uploadImageFile(params: FileUploadParams): Promise<CoreTypes.PresignUrlVO> {
    try {
      const { file, onProgress } = params;
      
      // 调试信息
      const fileName = (file as File).name || '未知文件名';
      console.log(`🖼️ [IMAGE-UPLOAD] 开始上传图片: ${fileName}, 类型: ${file.type}, 大小: ${(file.size / 1024 / 1024).toFixed(2)}MB`);
      
      // 创建FormData
      const formData = new FormData();
      formData.append('file', file);

      // 图片上传使用默认端点
      const uploadEndpoint = '/file/upload';

      // 上传图片文件
      const response = await this.client.post<CoreTypes.FileUploadResponse>(
        uploadEndpoint,
        formData,
        {
          onUploadProgress: (progressEvent) => {
            if (onProgress && progressEvent.total) {
              const progress = Math.round((progressEvent.loaded / progressEvent.total) * 100);
              onProgress(progress);
            }
          },
        }
      );

      if (!response.data?.success || !response.data.data) {
        throw new Error(response.data?.message || 'Image upload failed');
      }

      // 图片上传API返回对象格式，直接返回
      console.log(`📦 [IMAGE-UPLOAD] 上传成功:`, response.data.data);
      return response.data.data;
    } catch (error) {
      const apiError = processError(error as Error);
      logError(apiError, 'Image upload failed');
      throw apiError;
    }
  }

  /**
   * 视频文件上传方法
   * @param params 文件上传参数
   * @returns 视频上传响应数据 (直接返回URL字符串)
   */
  async uploadVideoFile(params: FileUploadParams): Promise<string> {
    try {
      const { file, onProgress } = params;
      
      // 调试信息
      const fileName = (file as File).name || '未知文件名';
      console.log(`📹 [VIDEO-UPLOAD] 开始上传视频: ${fileName}, 类型: ${file.type}, 大小: ${(file.size / 1024 / 1024).toFixed(2)}MB`);
      
      // 创建FormData
      const formData = new FormData();
      formData.append('file', file);

      // 视频上传使用专用端点
      const uploadEndpoint = '/bot-service/shot-video/file/upload';

      // 上传视频文件
      const response = await this.client.post<{
        success: boolean;
        code: number;
        message: string;
        data: string; // 视频上传API直接返回URL字符串
      }>(
        uploadEndpoint,
        formData,
        {
          onUploadProgress: (progressEvent) => {
            if (onProgress && progressEvent.total) {
              const progress = Math.round((progressEvent.loaded / progressEvent.total) * 100);
              onProgress(progress);
            }
          },
        }
      );

      if (!response.data?.success || !response.data.data) {
        throw new Error(response.data?.message || 'Video upload failed');
      }

      // 视频上传API直接返回URL字符串
      console.log(`📦 [VIDEO-UPLOAD] 上传成功:`, response.data.data);
      return response.data.data;
    } catch (error) {
      const apiError = processError(error as Error);
      logError(apiError, 'Video upload failed');
      throw apiError;
    }
  }

  /**
   * 通用文件上传方法（兼容性方法）
   * 根据文件类型自动选择合适的上传方法
   * @param params 文件上传参数
   * @returns 统一的上传响应数据
   */
  async uploadFile(params: FileUploadParams): Promise<string> {
    const { file } = params;
    
    if (file.type.startsWith('video/')) {
      // 视频文件使用专用上传方法
      return this.uploadVideoFile(params);
    } else if (file.type.startsWith('image/')) {
      // 图片文件使用专用上传方法，但需要提取URL
      const imageResult = await this.uploadImageFile(params);
      return imageResult.tmpUrl || imageResult.realUrl || '';
    } else {
      // 其他文件类型默认当作图片处理
      const imageResult = await this.uploadImageFile(params);
      return imageResult.tmpUrl || imageResult.realUrl || '';
    }
  }

  /**
   * 通过预签名URL上传文件
   * @param signedUrl 预签名URL
   * @param file 文件
   * @param onProgress 上传进度回调
   */
  async uploadToSignedUrl(
    signedUrl: string, 
    file: File | Blob, 
    onProgress?: (progress: number) => void
  ): Promise<void> {
    try {
      await this.client.put(signedUrl, file, {
        headers: {
          'Content-Type': file.type || 'application/octet-stream',
        },
        onUploadProgress: (progressEvent) => {
          if (onProgress && progressEvent.total) {
            const progress = Math.round((progressEvent.loaded / progressEvent.total) * 100);
            onProgress(progress);
          }
        },
      });
    } catch (error) {
      const apiError = processError(error as Error);
      logError(apiError, 'Presigned URL upload failed');
      throw apiError;
    }
  }
}

// 导出服务实例
export const fileService = new FileService(); 