import { useCallback } from 'react';
import { message } from 'antd';
import { useIntl, history } from '@umijs/max';
import { VIDEO_RECORDED_SIZE, VIDEO_RECORDED_TYPE, VIDEO_RECORDED_URL } from '@/constants/stroage';

export interface UseFileUploadOptions {
  maxFileSize?: number; // MB
  allowedTypes?: string[];
  maxDuration?: number; // seconds
}

export const useFileUpload = (options: UseFileUploadOptions = {}) => {
  const intl = useIntl();
  const {
    maxFileSize = 100, // 100MB
    allowedTypes = ['video/mp4', 'video/mov', 'video/avi', 'video/webm'],
    maxDuration = 300 // 5 minutes
  } = options;

  // 驗證文件
  const validateFile = useCallback((file: File): Promise<boolean> => {
    return new Promise((resolve) => {
      // 檢查文件類型
      if (!allowedTypes.includes(file.type)) {
        message.error(intl.formatMessage({
          id: 'create.error.invalidFileType',
          defaultMessage: '不支持的文件格式'
        }));
        resolve(false);
        return;
      }

      // 檢查文件大小
      const fileSizeMB = file.size / (1024 * 1024);
      if (fileSizeMB > maxFileSize) {
        message.error(intl.formatMessage({
          id: 'create.error.fileTooLarge',
          defaultMessage: `文件大小不能超過 ${maxFileSize}MB`
        }));
        resolve(false);
        return;
      }

      // 檢查視頻時長
      if (file.type.startsWith('video/')) {
        const video = document.createElement('video');
        const objectURL = URL.createObjectURL(file);

        video.onloadedmetadata = () => {
          URL.revokeObjectURL(objectURL);

          if (video.duration > maxDuration) {
            message.error(intl.formatMessage({
              id: 'create.error.videoDurationTooLong',
              defaultMessage: `視頻時長不能超過 ${Math.floor(maxDuration / 60)} 分鐘`
            }));
            resolve(false);
          } else {
            resolve(true);
          }
        };

        video.onerror = () => {
          URL.revokeObjectURL(objectURL);
          message.error(intl.formatMessage({
            id: 'create.error.videoLoadFailed',
            defaultMessage: '視頻文件加載失敗'
          }));
          resolve(false);
        };

        video.src = objectURL;
      } else {
        resolve(true);
      }
    });
  }, [allowedTypes, maxFileSize, maxDuration, intl]);

  // 處理文件上傳
  const handleFileUpload = useCallback(async (file: File) => {
    const isValid = await validateFile(file);
    if (!isValid) return;

    try {
      // 創建 blob URL
      const url = URL.createObjectURL(file);

      // 存儲到 sessionStorage
      sessionStorage.setItem(VIDEO_RECORDED_URL, url);
      sessionStorage.setItem(VIDEO_RECORDED_SIZE, file.size.toString());
      sessionStorage.setItem(VIDEO_RECORDED_TYPE, file.type);

      message.success(intl.formatMessage({
        id: 'create.success.fileUploaded',
        defaultMessage: '文件上傳成功'
      }));

      // 跳轉到發布頁面
      history.push('/create/info?source=upload');

    } catch (error) {
      console.error('文件處理失敗:', error);
      message.error(intl.formatMessage({
        id: 'create.error.fileProcessFailed',
        defaultMessage: '文件處理失敗'
      }));
    }
  }, [validateFile, intl]);

  // 選擇文件
  const selectFile = useCallback(() => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = allowedTypes.join(',');
    input.style.display = 'none';

    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        handleFileUpload(file);
      }
      document.body.removeChild(input);
    };

    input.oncancel = () => {
      document.body.removeChild(input);
    };

    document.body.appendChild(input);
    input.click();
  }, [allowedTypes, handleFileUpload]);

  return {
    selectFile,
    handleFileUpload,
    validateFile,
  };
};
