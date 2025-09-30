/**
 * 文件上传相关的 React Query hooks
 * 为不同类型的文件上传提供专门的 mutation，使用不同的缓存键
 */

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { message } from 'antd';
import { useIntl } from '@umijs/max';
import { fileService } from '@/services/http/vn/file.service';
import { validateFile, FileType } from '@/utils/fileValidation';

/**
 * 文件上传参数接口
 */
export interface FileUploadMutationParams {
  file: File;
  onProgress?: (progress: number) => void;
}

/**
 * 通用文件上传 hook
 * @param fileType 文件类型，用于验证和缓存键
 * @param options 额外选项
 */
export const useFileUpload = (
  fileType: FileType,
  options?: {
    onSuccess?: (url: string) => void;
    onError?: (error: Error) => void;
    customCacheKey?: string[];
  }
) => {
  const intl = useIntl();
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: [`upload${fileType}`, ...(options?.customCacheKey || [])],
    mutationFn: async ({ file, onProgress }: FileUploadMutationParams) => {
      // 文件验证
      const validation = validateFile(file, fileType);
      if (!validation.isValid) {
        throw new Error(validation.error || intl.formatMessage({
          id: 'error.file.validationFailed',
          defaultMessage: 'File validation failed'
        }));
      }

      // 执行上传 - 现在统一返回URL字符串
      const resultUrl = await fileService.uploadFile({
        file,
        onProgress
      });

      if (!resultUrl) {
        throw new Error(intl.formatMessage({
          id: 'error.file.noFileUrl',
          defaultMessage: 'Upload failed, no file URL received'
        }));
      }

      return resultUrl;
    },
    onSuccess: (url) => {
      // 成功消息
      const successMessages = {
        avatar: 'success.avatar.uploadSuccess',
        cover: 'success.create.coverUploadSuccess', 
        video: 'success.create.videoUploadSuccess'
      };

      message.success(intl.formatMessage({
        id: successMessages[fileType],
        defaultMessage: `${fileType} uploaded successfully`
      }));

      // 执行自定义成功回调
      options?.onSuccess?.(url);

      // 清理相关缓存
      queryClient.invalidateQueries({ 
        queryKey: [`upload${fileType}`] 
      });
    },
    onError: (error) => {
      // 错误消息
      const errorMessages = {
        avatar: 'error.avatar.uploadFailed',
        cover: 'error.create.coverUploadFailed',
        video: 'error.create.videoUploadFailed'
      };

      message.error(intl.formatMessage({
        id: errorMessages[fileType],
        defaultMessage: `${fileType} upload failed: ${error.message}`
      }));

      // 执行自定义错误回调
      options?.onError?.(error as Error);
    }
  });
};

/**
 * 头像上传 hook
 */
export const useAvatarUpload = (onSuccess?: (url: string) => void) => {
  return useFileUpload('avatar', { onSuccess });
};

/**
 * 封面上传 hook
 */
export const useCoverUpload = (onSuccess?: (url: string) => void) => {
  return useFileUpload('cover', { onSuccess });
};

/**
 * 视频上传 hook
 */
export const useVideoUpload = (onSuccess?: (url: string) => void) => {
  return useFileUpload('video', { onSuccess });
}; 